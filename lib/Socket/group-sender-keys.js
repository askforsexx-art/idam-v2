"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeGroupSenderKeys = void 0;
const { LRUCache } = require("lru-cache");
const WABinary_1 = require("../WABinary");

/**
 * Group sender-key rotation. Ported from upstream Baileys Socket/group-sender-keys.ts.
 * Replaces our sender key in a group when someone who holds it should not read later
 * messages with it, or can't anymore: they left, removed the device, or reinstalled.
 * The next message to the group then creates a new key and distributes it.
 */
const MAX_TRACKED_USERS = 10000;

const isLid = (jid) => {
    if (!jid) return false;
    if (typeof WABinary_1.isLidUser === 'function' && WABinary_1.isLidUser(jid)) return true;
    if (typeof WABinary_1.isHostedLidUser === 'function' && WABinary_1.isHostedLidUser(jid)) return true;
    return String(jid).endsWith('@lid') || String(jid).endsWith('@hosted.lid');
};
const isPn = (jid) => {
    if (!jid) return false;
    if (typeof WABinary_1.isPnUser === 'function' && WABinary_1.isPnUser(jid)) return true;
    if (typeof WABinary_1.isHostedPnUser === 'function' && WABinary_1.isHostedPnUser(jid)) return true;
    return String(jid).endsWith('@s.whatsapp.net') || String(jid).endsWith('@hosted');
};
const isMapped = (users) => [...users].some(isLid) && [...users].some(isPn);
const jidNormalizedUser = WABinary_1.jidNormalizedUser;
const jidDecode = WABinary_1.jidDecode;

// senderKeyId / parseAddress equivalents for the pinned libsignal fork.
// SenderKeyName.serialize() is `${groupId}::${sender.id}::${sender.deviceId}`.
const parseAddress = (addr) => {
    if (typeof addr === 'string') return addr;
    const name = addr?.name ?? addr?.id ?? String(addr);
    const deviceId = addr?.deviceId ?? 0;
    return `${name}.${deviceId}`;
};
const senderKeyId = (groupJid, parsedAddress) => {
    const str = String(parsedAddress);
    const dot = str.lastIndexOf('.');
    if (dot > 0 && /^\d+$/.test(str.slice(dot + 1))) {
        return `${groupJid}::${str.slice(0, dot)}::${str.slice(dot + 1)}`;
    }
    return `${groupJid}::${str}::0`;
};

const noopLogger = { debug: () => { }, info: () => { }, warn: () => { }, error: () => { }, trace: () => { } };
noopLogger.child = () => noopLogger;

const makeGroupSenderKeys = ({ keys, signalRepository, logger = noopLogger, getOwnJids, runForGroup }) => {
    const groupsByUser = new Map();
    const usersByGroup = new Map();
    const changedGroups = new Set();
    let loading;
    const userChanges = new LRUCache({
        max: MAX_TRACKED_USERS,
        dispose: (changes, _key, reason) => {
            if (reason === 'evict') lastDroppedChange = Math.max(lastDroppedChange, ...changes.values());
        }
    });
    let changeCount = 0;
    let lastDroppedChange = 0;
    const unmappedUsers = new LRUCache({
        max: MAX_TRACKED_USERS,
        dispose: (_val, _key, reason) => {
            if (reason === 'evict') lastDroppedChange = ++changeCount;
        }
    });
    const checkedChanges = new Map();
    const unsavedGroups = new Set();
    const communityAnnounceGroups = new Set();
    const unmappedDepartures = new LRUCache({
        max: MAX_TRACKED_USERS,
        dispose: (_val, groupJid, reason) => {
            if (reason === 'evict') unsavedGroups.add(groupJid);
        }
    });

    const setGroup = (groupJid, memory) => {
        for (const user of usersByGroup.get(groupJid) ?? []) {
            const groups = groupsByUser.get(user);
            groups?.delete(groupJid);
            if (!groups?.size) groupsByUser.delete(user);
        }
        usersByGroup.delete(groupJid);
        const users = new Set();
        for (const [deviceJid, hasKey] of Object.entries(memory ?? {})) {
            const user = hasKey && jidNormalizedUser(deviceJid);
            if (!user) continue;
            users.add(user);
            const groups = groupsByUser.get(user);
            if (groups) groups.add(groupJid);
            else groupsByUser.set(user, new Set([groupJid]));
        }
        if (users.size) usersByGroup.set(groupJid, users);
    };

    const onMemoryChanged = (groupJid, memory) => {
        if (!WABinary_1.isJidGroup(groupJid)) return;
        changedGroups.add(groupJid);
        setGroup(groupJid, memory);
    };
    const onMemoryRead = (groupJid, memory) => {
        if (WABinary_1.isJidGroup(groupJid) && !changedGroups.has(groupJid)) setGroup(groupJid, memory);
    };

    const loadAll = async () => {
        if (typeof keys.list === 'function') {
            for await (const [groupJid, memory] of keys.list('sender-key-memory')) onMemoryRead(groupJid, memory);
        } else if (typeof keys.listIds === 'function') {
            for await (const groupJid of keys.listIds('sender-key-memory')) {
                const { [groupJid]: memory } = await keys.get('sender-key-memory', [groupJid]);
                onMemoryRead(groupJid, memory);
            }
        }
    };
    const ensureLoaded = () =>
        (loading ??= loadAll().catch(error => {
            loading = undefined;
            throw error;
        }));

    const resolveUsers = async (jids) => {
        const users = new Set();
        const { lidMapping } = signalRepository;
        for (const jid of jids) {
            const user = jidNormalizedUser(jid);
            if (!user || users.has(user)) continue;
            users.add(user);
            try {
                let alternate = null;
                if (isLid(user)) {
                    alternate = await lidMapping.getPNForLID(user);
                } else if (isPn(user) && typeof lidMapping.getLIDForPN === 'function') {
                    alternate = await lidMapping.getLIDForPN(user, { useUSync: false });
                }
                if (alternate) users.add(jidNormalizedUser(alternate));
            } catch (err) {
                logger.warn({ err, jid: user }, 'failed to map a group member');
            }
        }
        return users;
    };

    const readMemory = async (groupJid) =>
        (await keys.get('sender-key-memory', [groupJid]))[groupJid];

    const rotateNow = async (groupJid, shouldRotate, reason) => {
        const rotated = await keys.transaction(async () => {
            if (!shouldRotate(await readMemory(groupJid))) return false;
            logger.debug({ groupJid, ...reason }, 'replacing our group sender key');
            const ownKeys = {};
            for (const jid of getOwnJids()) {
                ownKeys[senderKeyId(groupJid, parseAddress(signalRepository.jidToSignalProtocolAddress(jid)))] = null;
            }
            await keys.set({ 'sender-key-memory': { [groupJid]: null }, 'sender-key': ownKeys });
            return true;
        }, `sender-key-memory:${groupJid}`);
        if (rotated) {
            unsavedGroups.delete(groupJid);
            unmappedDepartures.delete(groupJid);
            onMemoryChanged(groupJid, null);
        }
        return rotated;
    };

    const rotateIf = (...args) =>
        runForGroup(args[0], async () => {
            try {
                await rotateNow(...args);
            } catch (error) {
                unsavedGroups.add(args[0]);
                throw error;
            }
        });

    const holdsKey = (memory, users, device) =>
        Object.entries(memory ?? {}).some(([jid, hasKey]) =>
            hasKey &&
            users.has(jidNormalizedUser(jid)) &&
            (device === undefined || (jidDecode(jid)?.device ?? 0) === device));

    const forgetNow = async (groupJid, users) => {
        const kept = await keys.transaction(async () => {
            const memory = await readMemory(groupJid);
            if (!holdsKey(memory, users)) return undefined;
            const next = Object.fromEntries(Object.entries(memory).filter(([jid]) => !users.has(jidNormalizedUser(jid))));
            await keys.set({ 'sender-key-memory': { [groupJid]: next } });
            return next;
        }, `sender-key-memory:${groupJid}`);
        if (kept) onMemoryChanged(groupJid, kept);
    };

    const recordChange = (user, devices) => {
        const changes = userChanges.get(user) ?? new Map();
        for (const device of devices) changes.set(device, changeCount);
        userChanges.set(user, changes);
    };

    const resolveUnmappedUsers = async () => {
        if (!unmappedUsers.size) return;
        const users = [...unmappedUsers.keys()];
        const { lidMapping } = signalRepository;
        try {
            const [fromPns, fromLids] = await Promise.all([
                typeof lidMapping.getLIDsForPNs === 'function' ? lidMapping.getLIDsForPNs(users.filter(isPn), { useUSync: false }) : [],
                typeof lidMapping.getPNsForLIDs === 'function' ? lidMapping.getPNsForLIDs(users.filter(isLid)) : []
            ]);
            for (const { pn, lid } of [...(fromPns ?? []), ...(fromLids ?? [])]) {
                const mapped = [jidNormalizedUser(pn), jidNormalizedUser(lid)];
                const devices = mapped.flatMap(user => [...(unmappedUsers.get(user) ?? [])]);
                if (!devices.length) continue;
                changeCount++;
                for (const user of mapped) {
                    recordChange(user, devices);
                    unmappedUsers.delete(user);
                }
            }
        } catch (err) {
            logger.warn({ err }, 'failed to map changed group members, trying again on the next send');
        }
    };

    const resolveUnmappedDepartures = async (groupJid) => {
        const departures = unmappedDepartures.get(groupJid);
        for (const user of [...(departures ?? [])]) {
            const users = await resolveUsers([user]);
            if (!isMapped(users)) continue;
            if (communityAnnounceGroups.has(groupJid)) await forgetNow(groupJid, users);
            else await rotateNow(groupJid, memory => holdsKey(memory, users), { jids: [...users] });
            departures.delete(user);
        }
    };

    const getMemoryForSend = async (groupJid) => {
        await resolveUnmappedUsers();
        await resolveUnmappedDepartures(groupJid);
        const count = changeCount;
        const lastCheck = checkedChanges.get(groupJid) ?? 0;
        if (unsavedGroups.has(groupJid)) {
            await rotateNow(groupJid, () => true, { unsaved: true });
        } else if (count > lastCheck) {
            const hasChanged = (deviceJid) => {
                if (lastDroppedChange > lastCheck) return true;
                const changes = userChanges.get(jidNormalizedUser(deviceJid));
                const device = jidDecode(deviceJid)?.device ?? 0;
                return Math.max(changes?.get(undefined) ?? 0, changes?.get(device) ?? 0) > lastCheck;
            };
            await rotateNow(groupJid, memory => Object.entries(memory ?? {}).some(([jid, hasKey]) => hasKey && hasChanged(jid)), { missed: true });
        }
        const memory = await readMemory(groupJid);
        checkedChanges.set(groupJid, count);
        onMemoryRead(groupJid, memory);
        return { ...memory };
    };

    const replaceBeforeNextSend = (groupJid) => {
        if (WABinary_1.isJidGroup(groupJid)) unsavedGroups.add(groupJid);
    };
    const setCommunityAnnounce = (groupJid, isCommunityAnnounce) => {
        if (isCommunityAnnounce) communityAnnounceGroups.add(groupJid);
    };

    const rotateForUser = async (jids, device) => {
        const users = await resolveUsers(jids);
        const change = ++changeCount;
        for (const user of users) recordChange(user, [device]);
        if (!isMapped(users)) {
            for (const user of users) unmappedUsers.set(user, (unmappedUsers.get(user) ?? new Set()).add(device));
        }
        try {
            await ensureLoaded();
        } catch (err) {
            logger.warn({ err }, 'failed to list the groups that have our sender key, checking them on the next send');
        }
        const groups = new Set([...users].flatMap(user => [...(groupsByUser.get(user) ?? [])]));
        for (const groupJid of groups) {
            try {
                const isPending = () => (checkedChanges.get(groupJid) ?? 0) < change;
                await rotateIf(groupJid, memory => isPending() && holdsKey(memory, users, device), { jids, device });
            } catch (err) {
                logger.warn({ err, groupJid }, 'failed to replace our group sender key');
            }
        }
    };

    const rotateForParticipants = async (groupJid, jids) => {
        const members = await Promise.all(jids.map(jid => resolveUsers([jid])));
        const users = new Set(members.flatMap(member => [...member]));
        const isMe = getOwnJids().some(jid => users.has(jidNormalizedUser(jid)));
        for (const member of isMe ? [] : members) {
            if (isMapped(member)) continue;
            const departures = unmappedDepartures.get(groupJid) ?? new Set();
            for (const user of member) departures.add(user);
            unmappedDepartures.set(groupJid, departures);
        }
        if (communityAnnounceGroups.has(groupJid) && !isMe) {
            await runForGroup(groupJid, () => forgetNow(groupJid, users));
            return;
        }
        await rotateIf(groupJid, memory => isMe || holdsKey(memory, users), { jids });
    };

    const hasCurrentKey = async (groupJid, deviceJid) =>
        holdsKey(await readMemory(groupJid), await resolveUsers([deviceJid]), jidDecode(deviceJid)?.device ?? 0);

    const rotateGroup = (groupJid) => rotateIf(groupJid, () => true, {});

    return {
        resolveUsers,
        getMemoryForSend,
        hasCurrentKey,
        replaceBeforeNextSend,
        setCommunityAnnounce,
        rotateForUser,
        rotateForParticipants,
        rotateGroup,
        onMemoryChanged
    };
};
exports.makeGroupSenderKeys = makeGroupSenderKeys;
