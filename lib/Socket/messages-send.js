"use strict"; 
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
}; 
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeMessagesSocket = void 0;
const boom_1 = require("@hapi/boom");
const node_cache_1 = __importDefault(require("node-cache"));
const WAProto_1 = require("../../WAProto");
const Defaults_1 = require("../Defaults");
const Types_1 = require("../Types");
const Utils_1 = require("../Utils");
const link_preview_1 = require("../Utils/link-preview");
const WABinary_1 = require("../WABinary");
const { makeGroupSenderKeys } = require("./group-sender-keys");
const newsletter_1 = require("./newsletter");
const WAUSync_1 = require("../WAUSync");
const ClutchHandler = require('./clutch-handler');
const { groupDistributionHash } = require('./group-distribution');
const crypto = require('crypto');

const { Button, ButtonV2, Carousel, AIRich } = require("../Utils/MessageBuilder");
const rich_menu_1 = require("../Utils/rich-menu");
const a2ui_1 = require("../Utils/a2ui");
const makeMessagesSocket = (config) => {
    const {
        logger,
        linkPreviewImageThumbnailWidth, 
        generateHighQualityLinkPreview,
        options: axiosOptions,
        patchMessageBeforeSending,
        maxMsgRetryCount,
        enableRecentMessageCache,
        albumMessageItemDelayMs = 0
    } = config;
    const sock = (0, newsletter_1.makeNewsletterSocket)(config);
    const antiBannedConfig = config.antiBanned;
    const numberWarmUp = antiBannedConfig?.enabled ? new Utils_1.NumberWarmUp(antiBannedConfig, antiBannedConfig.state) : null;
    const antiBannedAction = antiBannedConfig?.action === 'block' ? 'block' : 'delay';
    const {
        ev, 
        authState, 
        processingMutex, 
        signalRepository, 
        upsertMessage,
        query,
        fetchPrivacySettings,
        sendNode, 
        groupMetadata,
        groupToggleEphemeral,
        executeUSyncQuery,
        messageSecretStore
    } = sock;
    

    const requestAppStateSyncKey = async (keyIds) => {
        if (!keyIds?.length) {
            throw new boom_1.Boom('At least one app state sync key ID is required', { statusCode: 400 });
        }
        if (!authState.creds.me?.id) {
            throw new boom_1.Boom('Not authenticated', { statusCode: 401 });
        }
        const meJid = WABinary_1.jidNormalizedUser(authState.creds.me.id);
        const msgId = await relayMessage(meJid, {
            protocolMessage: {
                type: WAProto_1.proto.Message.ProtocolMessage.Type.APP_STATE_SYNC_KEY_REQUEST,
                appStateSyncKeyRequest: {
                    keyIds: keyIds.map(keyId => ({ keyId: Buffer.from(keyId, 'base64') }))
                }
            }
        }, { additionalAttributes: { category: 'peer', push_priority: 'high_force' } });
        logger.info({ keyIds, msgId }, 'requested app state sync keys from phone');
        return msgId;
    };
    const messageRetryManager = enableRecentMessageCache ? new Utils_1.MessageRetryManager(logger, maxMsgRetryCount, { phoneRequestDelayMs: config.messageRetryPhoneDelayMs }) : null;
    const groupRelayMutex = require("../Utils/make-mutex").makeKeyedMutex();
    const groupSenderKeys = makeGroupSenderKeys({
        keys: authState.keys,
        signalRepository,
        logger,
        getOwnJids: () => [authState.creds.me?.id, authState.creds.me?.lid].filter(jid => !!jid),
        runForGroup: (groupJid, work) => groupRelayMutex.mutex(groupJid, work)
    });
    const resetGroupSenderKeyMemory = (jid) => groupRelayMutex.mutex(jid, async () => {
        if (typeof authState.keys.transaction === 'function') {
            await authState.keys.transaction(async () => authState.keys.set({ 'sender-key-memory': { [jid]: null } }), `sender-key-memory:${jid}`);
        }
        else {
            await authState.keys.set({ 'sender-key-memory': { [jid]: null } });
        }
        groupSenderKeys.onMemoryChanged(jid, null);
    });
    const userDevicesCache = config.userDevicesCache || new node_cache_1.default({
        stdTTL: Defaults_1.DEFAULT_CACHE_TTLS.USER_DEVICES,
        useClones: false
    });
    const pendingDistribution = new Map();
    const groupRefreshStale = new Map();
    const checkDistributionAck = (jid, id, ackAttrs) => {
        const pendingKey = `${jid}:${id}`;
        const expected = pendingDistribution.get(pendingKey);
        pendingDistribution.delete(pendingKey);
        return !!expected && !!(ackAttrs === null || ackAttrs === void 0 ? void 0 : ackAttrs.phash) && /^2:[A-Za-z0-9+/]{8}$/.test(ackAttrs.phash) && ackAttrs.phash !== expected && !ackAttrs.error && !ackAttrs.edit && !ackAttrs.participant;
    };
    const markDistributionMismatch = (jid) => {
        var _a;
        groupRefreshStale.set(jid, { stale: true, notBefore: ((_a = groupRefreshStale.get(jid)) === null || _a === void 0 ? void 0 : _a.notBefore) ?? 0 });
    };
    const scheduledMessageCache = config.scheduledMessageCache || new node_cache_1.default({
        stdTTL: Utils_1.SCHEDULED_MESSAGE_RETENTION_SECONDS,
        useClones: false
    });
    if (typeof scheduledMessageCache.delete !== 'function' && typeof scheduledMessageCache.del === 'function') scheduledMessageCache.delete = (k) => scheduledMessageCache.del(k);
    const toScheduledSeconds = (value) => {
        const seconds = value instanceof Date ? Math.floor(value.getTime() / 1000) : Math.floor(Number(value));
        return Number.isSafeInteger(seconds) && seconds > 0 ? seconds : 0;
    };
    const rememberScheduledMessage = async (key, scheduled, scheduledTimestamp) => {
        const pending = {
            key: { remoteJid: key.remoteJid, fromMe: true, id: key.id, participant: key.participant },
            encIv: Buffer.from(scheduled.encIv).toString('base64'),
            encPayload: Buffer.from(scheduled.encPayload).toString('base64'),
            outerMessageSecret: Buffer.from(scheduled.messageSecret).toString('base64'),
            revealKey: Buffer.from(scheduled.revealKey).toString('base64'),
            scheduledTimestamp
        };
        try {
            await scheduledMessageCache.set(Utils_1.pendingScheduledMessageCacheKey(scheduled.revealKeyId), pending);
            await scheduledMessageCache.set(Utils_1.sentScheduledMessageCacheKey(key.remoteJid, key.id), scheduled.revealKeyId);
        }
        catch (error) {
            logger.warn({ error, key }, 'scheduled message could not be stored');
        }
    };
    const forgetScheduledMessage = async (key, revealKeyId) => {
        await scheduledMessageCache.del(Utils_1.pendingScheduledMessageCacheKey(revealKeyId));
        await scheduledMessageCache.del(Utils_1.sentScheduledMessageCacheKey(key.remoteJid, key.id));
    };
    const unscheduleMessage = async (jid, key) => {
        if (!key.id) {
            throw new boom_1.Boom('The scheduled message key needs an id', { statusCode: 400 });
        }
        const revealKeyId = await scheduledMessageCache.get(Utils_1.sentScheduledMessageCacheKey(jid, key.id));
        if (!revealKeyId) {
            throw new boom_1.Boom('No scheduled message from this socket has this key', { statusCode: 404 });
        }
        if (!(await scheduledMessageCache.get(Utils_1.pendingScheduledMessageCacheKey(revealKeyId)))) {
            await scheduledMessageCache.del(Utils_1.sentScheduledMessageCacheKey(jid, key.id));
            throw new boom_1.Boom('This scheduled message was already posted or unscheduled', { statusCode: 404 });
        }
        const target = {
            remoteJid: jid,
            fromMe: true,
            id: key.id,
            ...(key.participant ? { participant: key.participant } : {})
        };
        await relayMessage(jid, { protocolMessage: { key: target, type: WAProto_1.proto.Message.ProtocolMessage.Type.MESSAGE_UNSCHEDULE } }, {
            messageId: Utils_1.generateMessageIDV2(authState.creds.me?.id),
            additionalAttributes: { edit: '7' },
            additionalNodes: [Utils_1.buildScheduledMsgMetaNode({ kind: 'unschedule', revealKeyId })]
        });
        await forgetScheduledMessage(target, revealKeyId);
        ev.emit('messages.update', [
            { key: target, update: { message: null, messageStubType: WAProto_1.proto.WebMessageInfo.StubType.REVOKE } }
        ]);
    };
    if (typeof userDevicesCache.delete !== 'function' && typeof userDevicesCache.del === 'function') userDevicesCache.delete = (k) => userDevicesCache.del(k);
    let mediaConn;
    const refreshMediaConn = async (forceGet = false) => {
        const media = await mediaConn;
        if (!media || forceGet || (new Date().getTime() - media.fetchDate.getTime()) > media.ttl * 1000) {
            mediaConn = (async () => {
                const result = await query({
                    tag: 'iq',
                    attrs: {
                        type: 'set',
                        xmlns: 'w:m',
                        to: WABinary_1.S_WHATSAPP_NET,
                    },
                    content: [{ tag: 'media_conn', attrs: {} }]
                });
                const mediaConnNode = WABinary_1.getBinaryNodeChild(result, 'media_conn');
                const node = {
                    hosts: WABinary_1.getBinaryNodeChildren(mediaConnNode, 'host').map(({ attrs }) => ({
                        hostname: attrs.hostname,
                        maxContentLengthBytes: +attrs.maxContentLengthBytes,
                    })),
                    auth: mediaConnNode.attrs.auth,
                    ttl: +mediaConnNode.attrs.ttl,
                    fetchDate: new Date()
                };
                logger.debug('fetched media conn');
                return node;
            })();
        }
        return mediaConn;
    };
    const sendReceipt = async (jid, participant, messageIds, type) => {
        const node = {
            tag: 'receipt',
            attrs: {
                id: messageIds[0],
            },
        };
        const isReadReceipt = type === 'read' || type === 'read-self';
        if (isReadReceipt) {
            node.attrs.t = (0, Utils_1.unixTimestampSeconds)().toString();
        }
        if (type === 'sender' && WABinary_1.isJidUser(jid)) {
            node.attrs.recipient = jid;
            node.attrs.to = participant;
        }
        else {
            node.attrs.to = jid;
            if (participant) {
                node.attrs.participant = participant;
            }
        }
        if (type) {
            node.attrs.type = WABinary_1.isJidNewsLetter(jid) ? 'read-self' : type;
        }
        const remainingMessageIds = messageIds.slice(1);
        if (remainingMessageIds.length) {
            node.content = [
                {
                    tag: 'list',
                    attrs: {},
                    content: remainingMessageIds.map(id => ({
                        tag: 'item',
                        attrs: { id }
                    }))
                }
            ];
        }
        logger.debug({ attrs: node.attrs, messageIds }, 'sending receipt for messages');
        await sendNode(node);
    };
    const sendReceipts = async (keys, type, perChat = false) => {
        const recps = (0, Utils_1.aggregateMessageKeysNotFromMe)(keys);
        for (const { jid, participant, messageIds } of recps) {
            let effectiveType = type;
            if (perChat) {
                if ((0, WABinary_1.isJidNewsLetter)(jid) || (0, WABinary_1.jidDecode)(jid)?.user === '0') {
                    effectiveType = 'read-self';
                }
                else if ((0, WABinary_1.isJidGroup)(jid)) {
                    effectiveType = 'read';
                }
            }
            await sendReceipt(jid, participant, messageIds, effectiveType);
        }
    };
    const readMessages = async (keys, options) => {
        const privacySettings = await fetchPrivacySettings();
        const readType = privacySettings.readreceipts === 'all' ? 'read' : 'read-self';
        await sendReceipts(keys, readType, options?.perChat);
    };
    const markPlayed = async ({ remoteJid, id, participant, fromMe }) => {
        if (fromMe || !remoteJid || !id)
            return;
        const share = (0, WABinary_1.isJidGroup)(remoteJid) || (!(0, WABinary_1.isJidNewsLetter)(remoteJid) && (await fetchPrivacySettings()).readreceipts === 'all');
        const attrs = {
            to: remoteJid,
            id,
            type: share ? 'played' : 'played-self',
            t: String(Date.now())
        };
        if (participant && ((0, WABinary_1.isJidGroup)(remoteJid) || (0, WABinary_1.isJidBroadcast)(remoteJid) || (0, WABinary_1.isJidNewsLetter)(remoteJid))) {
            attrs.participant = participant;
        }
        await sendNode({ tag: 'receipt', attrs });
    };
    const getUSyncDevices = async (jids, useCache, ignoreZeroDevices) => {
        const deviceResults = []
        if (!useCache) {
            logger.debug('not using cache for devices')
        }
        const toFetch = []
        jids = Array.from(new Set(jids))
        for (let jid of jids) {
            const user = WABinary_1.jidDecode(jid)?.user
            jid = WABinary_1.jidNormalizedUser(jid)
            if (useCache) {
                const devices = userDevicesCache.get(require('./device-cache').deviceCacheKey(WABinary_1.jidDecode(jid)))
                if (devices) {
                    deviceResults.push(...devices)
                    logger.trace({ user }, 'using cache for devices')
                }
                else {
                    toFetch.push(jid)
                }
            }
            else {
                toFetch.push(jid)
            }
        }
        if (!toFetch.length) {
            return deviceResults
        }
        const query = new WAUSync_1.USyncQuery()
            .withContext('message')
            .withDeviceProtocol()
        for (const jid of toFetch) {
            query.withUser(new WAUSync_1.USyncUser().withId(jid))
        }
        const result = await executeUSyncQuery(query)
        if (result) {
            const extracted = Utils_1.extractDeviceJids(result?.list, authState.creds.me.id, ignoreZeroDevices)
            const deviceMap = {}
            for (const item of extracted) {
                deviceMap[item.user] = deviceMap[item.user] || []
                deviceMap[item.user].push(item)
                deviceResults.push(item)
            }
            const deviceCacheKeys = {};
            for (const userResult of (result?.list || [])) {
                const decoded = WABinary_1.jidDecode(userResult.id);
                if (decoded) deviceCacheKeys[decoded.user] = require('./device-cache').deviceCacheKey(decoded);
            }
            for (const key in deviceMap) {
                userDevicesCache.set(deviceCacheKeys[key] || key, deviceMap[key])
            }
        }
        return deviceResults
    }
    const assertSessions = async (jids, force) => {
        let didFetchNewSession = false;
        let jidsRequiringFetch = [];
        if (force) {
            jidsRequiringFetch = jids;
        }
        else {
            const addrs = await Promise.all(jids.map(jid => signalRepository.resolveSessionAddress
                ? signalRepository.resolveSessionAddress(jid)
                : signalRepository.jidToSignalProtocolAddress(jid)));
            const sessions = await authState.keys.get('session', addrs);
            for (let i = 0; i < jids.length; i++) {
                if (!sessions[addrs[i]]) {
                    jidsRequiringFetch.push(jids[i]);
                }
            }
        }
        if (jidsRequiringFetch.length) {
            logger.debug({ jidsRequiringFetch }, 'fetching sessions');
            const fetchSessionBatch = async (batch) => {
                const result = await query({
                    tag: 'iq',
                    attrs: {
                        xmlns: 'encrypt',
                        type: 'get',
                        to: WABinary_1.S_WHATSAPP_NET,
                    },
                    content: [
                        {
                            tag: 'key',
                            attrs: {},
                            content: batch.map(jid => ({
                                tag: 'user',
                                attrs: { jid },
                            }))
                        }
                    ]
                });
                await (0, Utils_1.parseAndInjectE2ESessions)(result, signalRepository);
            };
            const refusedJids = await (0, Utils_1.assertSessionsSkippingRefused)(fetchSessionBatch, jidsRequiringFetch, logger);
            didFetchNewSession = refusedJids.length < jidsRequiringFetch.length;
        }
        return didFetchNewSession;
    };
    const sendPeerDataOperationMessage = async (pdoMessage) => {
        if (!authState.creds.me?.id) {
            throw new boom_1.Boom('Not authenticated')
        }
        const protocolMessage = {
            protocolMessage: {
                peerDataOperationRequestMessage: pdoMessage,
                type: WAProto_1.proto.Message.ProtocolMessage.Type.PEER_DATA_OPERATION_REQUEST_MESSAGE
            }
        };
        const meJid = WABinary_1.jidNormalizedUser(authState.creds.me.id);
        const msgId = await relayMessage(meJid, protocolMessage, {
            additionalAttributes: {
                category: 'peer',
                push_priority: 'high_force',
            },
        });
        return msgId;
    };
    const createParticipantNodes = async (jids, message, extraAttrs, encodedProtoCache) => {
        const patched = await patchMessageBeforeSending(message, jids);
        const cache = encodedProtoCache ?? new Map();
        const encodeCached = (msg) => {
            let encoded = cache.get(msg);
            if (!encoded) {
                encoded = WAProto_1.proto.Message.encode(msg).finish();
                cache.set(msg, encoded);
            }
            return (0, Utils_1.writeRandomPadMax16)(encoded);
        };
        const bytes = encodeCached(patched);
        let shouldIncludeDeviceIdentity = false;
        const nodes = await Utils_1.mapYielding(jids, async (jid) => {
                const patchedForDevice = (0, Utils_1.patchInteractiveMessageForDevice)(patched, jid);
                const patchedForDeviceBytes = patchedForDevice === patched ? bytes : encodeCached(patchedForDevice);
            const { type, ciphertext } = await signalRepository
                .encryptMessage({ jid, data: patchedForDeviceBytes });
            if (type === 'pkmsg') {
                shouldIncludeDeviceIdentity = true;
            }
            const node = {
                tag: 'to',
                attrs: { jid },
                content: [{
                        tag: 'enc',
                        attrs: {
                            v: '2',
                            type,
                            ...extraAttrs || {}
                        },
                        content: ciphertext
                    }]
            };
            return node;
        });
        return { nodes, shouldIncludeDeviceIdentity };
    };
    const relayMessage = async (jid, message, { messageId: msgId, participant, additionalAttributes, additionalNodes, useUserDevicesCache, cachedGroupMetadata, useCachedGroupMetadata, statusJidList, AI = true, isSecret, protected: protectedSend, me: meOnly, onTarget = false, mentionAll = false, noSelfSync = false, encMediaType, newsletterSubscriberOnly } = {}) => {
        const meId = authState.creds.me.id;
        let shouldIncludeDeviceIdentity = false;
        let didPushAdditional = false
        const { user, server } = WABinary_1.jidDecode(jid);
        const statusJid = 'status@broadcast';
        const isGroup = server === 'g.us';
        const isStatus = jid === statusJid;
        const isLid = server === 'lid';
        const isPrivate = server === 's.whatsapp.net'
        const isNewsletter = server === 'newsletter';
        msgId = msgId || (0, Utils_1.generateMessageID)();
        useUserDevicesCache = useUserDevicesCache !== false;
        useCachedGroupMetadata = useCachedGroupMetadata !== false && !isStatus
        const participants = [];
        const destinationJid = (!isStatus) ? WABinary_1.jidEncode(user, isLid ? 'lid' : isGroup ? 'g.us' : isNewsletter ? 'newsletter' : 's.whatsapp.net') : statusJid;
        const binaryNodeContent = [];
        const devices = [];
        const encodedProtoCache = new Map();
        const meMsg = {
            deviceSentMessage: {
                destinationJid,
                message
            }
        };
        const extraAttrs = {}
        const messages = Utils_1.normalizeMessageContent(message);
        const buttonType = getButtonType(messages);
        

        

        {
            const content = unwrapStanzaMessage(messages) || messages || {};
            const nodes = Array.isArray(additionalNodes) ? additionalNodes : [];
            const hasPollMeta = nodes.some(node => node?.tag === 'meta' && node.attrs?.polltype);
            const hasEventMeta = nodes.some(node => node?.tag === 'meta' && node.attrs?.event_type);
            const isPollCreation = !!(content.pollCreationMessage || content.pollCreationMessageV2 ||
                content.pollCreationMessageV3 || content.pollCreationMessageV5);
            if (isPollCreation && !hasPollMeta) {
                additionalNodes = [...nodes, { tag: 'meta', attrs: { polltype: 'creation' } }];
            }
            else if (content.eventMessage && !hasEventMeta && !hasPollMeta) {
                additionalNodes = [...nodes, { tag: 'meta', attrs: { event_type: 'creation' } }];
            }
            const addonMetaAttrs = Utils_1.getPollAddOptionMetaNode(messages)?.attrs ?? Utils_1.getAddonMetaAttrs(messages);
            if (addonMetaAttrs) {
                const currentNodes = Array.isArray(additionalNodes) ? additionalNodes : [];
                const meta = currentNodes.find(node => node?.tag === 'meta');
                if (meta) {
                    Object.assign(meta.attrs, addonMetaAttrs);
                }
                else {
                    additionalNodes = [...currentNodes, { tag: 'meta', attrs: addonMetaAttrs }];
                }
            }
        }
        

        

        const recipientFilter = (isSecret || protectedSend || meOnly) ? ({ jid: deviceJid, isMe }) => {
            const hasDevice = deviceJid.includes(':');
            if (isSecret && !(!isMe && !hasDevice))
                return false;
            if (protectedSend && !isMe && hasDevice)
                return false;
            if (meOnly && !isMe)
                return false;
            return true;
        } : null;
        if (recipientFilter && !isGroup && !isStatus) {
            additionalAttributes = { ...additionalAttributes, 'device_fanout': 'false' };
        }
        if (participant) {
            if (!isGroup && !isStatus) {
                additionalAttributes = { ...additionalAttributes, 'device_fanout': 'false' };
            }
            const { user, device } = WABinary_1.jidDecode(participant.jid);
            devices.push({ user, device });
        }
        if (mentionAll && isGroup) {
            try {
                const groupDataMA = await groupMetadata(jid);
                const participantJids = (groupDataMA?.participants || []).map(p => p.id).filter(Boolean);
                Utils_1.applyMentionAllToMessage(message, participantJids);
            } catch (err) {
                logger.warn({ err, jid }, 'mentionAll: failed to resolve group participants');
            }
        }
        await authState.keys.transaction(async () => {
            const mediaType = encMediaType || getEncMediaType(messages);
            if (mediaType) {
                extraAttrs['mediatype'] = mediaType
            }
            if (shouldHideDecryptFail(messages)) {
                extraAttrs['decrypt-fail'] = 'hide'
            }
            if (messages.interactiveResponseMessage?.nativeFlowResponseMessage) {
                extraAttrs['native_flow_name'] = messages.interactiveResponseMessage?.nativeFlowResponseMessage.name
            }
            if (isGroup || isStatus) {
                let refreshingGroup;
                if (isGroup && !participant) {
                    const staleEntry = groupRefreshStale.get(jid);
                    if ((staleEntry === null || staleEntry === void 0 ? void 0 : staleEntry.stale) && Date.now() >= staleEntry.notBefore) {
                        staleEntry.notBefore = Date.now() + 60000;
                        refreshingGroup = staleEntry;
                        useCachedGroupMetadata = false;
                        useUserDevicesCache = false;
                    }
                }
                const [groupData, senderKeyMap] = await Promise.all([
                    (async () => {
                        let groupData = useCachedGroupMetadata && cachedGroupMetadata ? await cachedGroupMetadata(jid) : undefined
                        if (groupData) {
                            logger.trace({ jid, participants: groupData.participants.length }, 'using cached group metadata');
                        }
                        else if (!isStatus) {
                            groupData = await groupMetadata(jid)
                        }
                        return groupData;
                    })(),
                    (async () => {
                        if (!participant && !isStatus) {
                            return groupSenderKeys.getMemoryForSend(jid)
                        }
                        return {}
                    })()
                ]);
                if (groupData && isGroup) groupSenderKeys.setCommunityAnnounce(jid, !!groupData.isCommunityAnnounce)
                if (!participant) {
                    const participantsList = (groupData && !isStatus) ? groupData.participants.map(p => p.id) : []
                    if (isStatus && statusJidList) {
                        participantsList.push(...statusJidList)
                    }
                    const additionalDevices = await getUSyncDevices(participantsList, !!useUserDevicesCache, false)
                    if (refreshingGroup)
                        refreshingGroup.stale = false;
                    devices.push(...additionalDevices)
                    if (config.detectGroupDistributionMismatch && isGroup && (authState.creds.me === null || authState.creds.me === void 0 ? void 0 : authState.creds.me.lid) && !(additionalAttributes === null || additionalAttributes === void 0 ? void 0 : additionalAttributes.phash) && !(statusJidList === null || statusJidList === void 0 ? void 0 : statusJidList.length)) {
                        try {
                            const meLid = WABinary_1.jidNormalizedUser(authState.creds.me.lid);
                            const deviceJids = devices.map(d => ({ jid: WABinary_1.jidEncode(d.user, (groupData === null || groupData === void 0 ? void 0 : groupData.addressingMode) === 'lid' ? 'lid' : 's.whatsapp.net', d.device) }));
                            const distributionHash = groupDistributionHash(deviceJids, meLid);
                            additionalAttributes = { ...(additionalAttributes || {}), phash: distributionHash };
                            const pendingKey = `${destinationJid}:${msgId}`;
                            pendingDistribution.set(pendingKey, distributionHash);
                            while (pendingDistribution.size > 1024)
                                pendingDistribution.delete(pendingDistribution.keys().next().value);
                        }
                        catch (err) {
                            logger.debug({ err }, 'failed to compute group distribution hash');
                        }
                    }
                }
                const patched = await patchMessageBeforeSending(message, devices.map(d => WABinary_1.jidEncode(d.user, isLid ? 'lid' : 's.whatsapp.net', d.device)));
                const encodedProto = WAProto_1.proto.Message.encode(patched).finish();
                encodedProtoCache.set(patched, encodedProto);
                const bytes = (0, Utils_1.writeRandomPadMax16)(encodedProto);
                const { ciphertext, senderKeyDistributionMessage } = await signalRepository.encryptGroupMessage({
                    group: destinationJid,
                    data: bytes,
                    meId,
                });
                const senderKeyJids = [];
                for (const { user, device } of devices) {
                    const jid = WABinary_1.jidEncode(user, (groupData === null || groupData === void 0 ? void 0 : groupData.addressingMode) === 'lid' ? 'lid' : 's.whatsapp.net', device);
                    if (!senderKeyMap[jid] || !!participant) {
                        senderKeyJids.push(jid);
                        senderKeyMap[jid] = true;
                    }
                }
                if (senderKeyJids.length) {
                    logger.debug({ senderKeyJids }, 'sending new sender key');
                    const senderKeyMsg = {
                        senderKeyDistributionMessage: {
                            axolotlSenderKeyDistributionMessage: senderKeyDistributionMessage,
                            groupId: destinationJid
                        }
                    };
                    await assertSessions(senderKeyJids, false);
                    const result = await createParticipantNodes(senderKeyJids, senderKeyMsg, extraAttrs, encodedProtoCache)
                    shouldIncludeDeviceIdentity = shouldIncludeDeviceIdentity || result.shouldIncludeDeviceIdentity;
                    participants.push(...result.nodes);
                }
                binaryNodeContent.push({
                    tag: 'enc',
                    attrs: { v: '2', type: 'skmsg', ...extraAttrs },
                    content: ciphertext
                });
                try {
                    await authState.keys.set({ 'sender-key-memory': { [jid]: senderKeyMap } });
                    groupSenderKeys.onMemoryChanged(jid, senderKeyMap);
                }
                catch (err) {
                    groupSenderKeys.replaceBeforeNextSend(jid);
                    logger.warn({ err }, 'sender-key delivery markers could not be saved; will rotate before next send');
                    throw err;
                }
            }
            else if (isNewsletter) {
                if (message.protocolMessage?.editedMessage) {
                    msgId = message.protocolMessage.key?.id
                    message = message.protocolMessage.editedMessage
                }
                if (message.protocolMessage?.type === WAProto_1.proto.Message.ProtocolMessage.Type.REVOKE) {
                    msgId = message.protocolMessage.key?.id
                    message = {}
                }
                const patched = await patchMessageBeforeSending(message, [])
                const bytes = Utils_1.encodeNewsletterMessage(patched)
                if (newsletterSubscriberOnly === true) {
                    const stanzaType = getTypeMessage(message);
                    const pollCreation = message.pollCreationMessage || message.pollCreationMessageV2 || message.pollCreationMessageV3 || message.pollCreationMessageV5 || message.pollCreationMessageV6;
                    if (stanzaType === 'text' || stanzaType === 'media' || pollCreation || message.pollUpdateMessage) {
                        binaryNodeContent.push({ tag: 'meta', attrs: { is_wamo_sub: 'true' } });
                    }
                }
                binaryNodeContent.push({
                    tag: 'plaintext',
                    attrs: extraAttrs ? extraAttrs : {},
                    content: bytes
                })
            }
            else {
                const { user: meUser } = WABinary_1.jidDecode(meId);
                

                

                const skipOwnDeviceSync = onTarget && isPrivate;
                const meLidUser = authState.creds?.me?.lid ? WABinary_1.jidDecode(authState.creds.me.lid).user : undefined;
                const isSelfChatDestination = user === meUser || (meLidUser !== undefined && user === meLidUser);
                if (!participant) {
                    devices.push({ user })
                    if (user !== meUser && !skipOwnDeviceSync) {
                        devices.push({ user: meUser })
                    }
                    if (additionalAttributes?.['category'] !== 'peer') {
                        const additionalDevices = await getUSyncDevices(skipOwnDeviceSync ? [jid] : [meId, jid], !!useUserDevicesCache, true)
                        devices.push(...additionalDevices)
                    }
                }
                const allJids = [];
                const meJids = [];
                const otherJids = [];
                for (const { user, device } of devices) {
                    const isMe = user === meUser
                    const jid = WABinary_1.jidEncode(isMe && isLid ? authState.creds?.me?.lid?.split(':')[0] || user : user, isLid ? 'lid' : 's.whatsapp.net', device)
                    if (recipientFilter && !recipientFilter({ jid, isMe })) {
                        continue
                    }
                    if (isMe) {
                        // noSelfSync: skip syncing to our own other devices (private chats only; self-chat keeps them)
                        if (noSelfSync && !isSelfChatDestination && !isGroup && !isStatus) {
                            continue
                        }
                        meJids.push(jid)
                    }
                    else {
                        otherJids.push(jid)
                    }
                    allJids.push(jid)
                }
                // Fail loudly instead of a silent no-op when device resolution found nobody to deliver to.
                if (!participant && !isSelfChatDestination && additionalAttributes?.['category'] !== 'peer' && otherJids.length === 0) {
                    logger.warn({ jid, deviceCount: devices.length, noSelfSync }, 'relayMessage: no recipient devices resolved for the other party; aborting to avoid a silent no-op send')
                    throw new boom_1.Boom('No devices resolved for recipient — message was not delivered to the other party', { statusCode: 421, data: { jid } })
                }
                await assertSessions(allJids, false);
                const [{ nodes: meNodes, shouldIncludeDeviceIdentity: s1 }, { nodes: otherNodes, shouldIncludeDeviceIdentity: s2 }] = await Promise.all([
                    createParticipantNodes(meJids, meMsg, extraAttrs, encodedProtoCache),
                    createParticipantNodes(otherJids, message, extraAttrs, encodedProtoCache)
                ])
                participants.push(...meNodes);
                participants.push(...otherNodes);
                shouldIncludeDeviceIdentity = shouldIncludeDeviceIdentity || s1 || s2;
            }
            if (participants.length) {
                if (additionalAttributes?.['category'] === 'peer') {
                    const peerNode = participants[0]?.content?.[0]
                    if (peerNode) {
                        binaryNodeContent.push(peerNode)
                    }
                }
                else {
                    binaryNodeContent.push({
                        tag: 'participants',
                        attrs: {},
                        content: participants
                    })
                }
            }
            const stanza = {
                tag: 'message',
                attrs: {
                    id: msgId,
                    type: getTypeMessage(messages),
                    ...(additionalAttributes || {})
                },
                content: binaryNodeContent
            }
            if (participant) {
                if (WABinary_1.isJidGroup(destinationJid)) {
                    stanza.attrs.to = destinationJid;
                    stanza.attrs.participant = participant.jid;
                }
                else if (WABinary_1.areJidsSameUser(participant.jid, meId)) {
                    stanza.attrs.to = participant.jid;
                    stanza.attrs.recipient = destinationJid;
                }
                else {
                    stanza.attrs.to = participant.jid;
                }
            }
            else {
                stanza.attrs.to = destinationJid;
            }
            if (shouldIncludeDeviceIdentity) {
                stanza.content.push({
                    tag: 'device-identity',
                    attrs: {},
                    content: (0, Utils_1.encodeSignedDeviceIdentity)(authState.creds.account, true)
                });
                logger.debug({ jid }, 'adding device identity');
            }
            if (!isNewsletter && !isStatus && !participant && authState.creds.nctSalt?.length) {
                const csToken = await Utils_1.generateCsToken({
                    jid: destinationJid,
                    nctSalt: authState.creds.nctSalt,
                    getLIDForPN: (pn) => signalRepository.lidMapping.getLIDForPN(pn)
                });
                if (csToken?.length) {
                    stanza.content.push({
                        tag: 'cstoken',
                        attrs: {},
                        content: csToken
                    });
                }
            }
            if (AI && isPrivate) {
                const botNode = {
                    tag: 'bot',
                    attrs: {
                        biz_bot: '1'
                    }
                }
                const filteredBizBot = WABinary_1.getBinaryNodeFilter(additionalNodes ? additionalNodes : [])
                if (filteredBizBot) {
                    stanza.content.push(...additionalNodes)
                    didPushAdditional = true
                }
                else {
                    stanza.content.push(botNode)
                }
            }
            if (!isNewsletter && buttonType && !isStatus) {
                const content = WABinary_1.getAdditionalNode(buttonType)
                const filteredNode = WABinary_1.getBinaryNodeFilter(additionalNodes)
                if (filteredNode) {
                    didPushAdditional = true
                    stanza.content.push(...additionalNodes)
                }
                else {
                    stanza.content.push(...content)
                }
                logger.debug({ jid }, 'adding business node')
            }
            if (!didPushAdditional && additionalNodes && additionalNodes.length > 0) {
                stanza.content.push(...additionalNodes);
            }
            logger.debug({ msgId }, `sending message to ${participants.length} devices`);
            await sendNode(stanza);
            

            if (messageRetryManager && !participant) {
                messageRetryManager.addRecentMessage(destinationJid, msgId, message);
            }
        }, (authState.creds.me && authState.creds.me.id) || 'relay-message');
        message = Types_1.WAProto.Message.fromObject(message)
        const messageJSON = {
            key: {
                remoteJid: jid,
                fromMe: true,
                id: msgId
            },
            message: message,
            messageTimestamp: Utils_1.unixTimestampSeconds(new Date()),
            messageStubParameters: [],
            participant: WABinary_1.isJidGroup(jid) || WABinary_1.isJidStatusBroadcast(jid) ? meId : undefined,
            status: Types_1.WAMessageStatus.PENDING
        }
        return Types_1.WAProto.WebMessageInfo.fromObject(messageJSON);
    };
    

    

    const STANZA_WRAPPER_FIELDS = [
        'ephemeralMessage',
        'viewOnceMessage',
        'viewOnceMessageV2',
        'viewOnceMessageV2Extension',
        'documentWithCaptionMessage',
        'editedMessage',
        'associatedChildMessage',
        'groupStatusMessage',
        'groupStatusMessageV2',
        'groupMentionedMessage',
        'botInvokeMessage',
        'botForwardedMessage',
        'deviceSentMessage'
    ];
    const unwrapStanzaMessage = (message) => {
        let msg = message;
        for (let i = 0; i < 10 && msg; i++) {
            let inner;
            for (const field of STANZA_WRAPPER_FIELDS) {
                if (msg[field]?.message) {
                    inner = msg[field].message;
                    break;
                }
            }
            if (!inner)
                break;
            msg = inner;
        }
        return msg;
    };
    const SECRET_ENC_TYPE = WAProto_1.proto.Message.SecretEncryptedMessage.SecretEncType;
    const MAX_ENC_MEDIA_TYPE_DEPTH = 10;
    const HIDDEN_SECRET_ENC_TYPES = new Set([
        SECRET_ENC_TYPE.EVENT_EDIT,
        SECRET_ENC_TYPE.MESSAGE_EDIT,
        SECRET_ENC_TYPE.POLL_ADD_OPTION,
        SECRET_ENC_TYPE.POLL_EDIT
    ]);
    const HIDDEN_PROTOCOL_TYPES = new Set([
        WAProto_1.proto.Message.ProtocolMessage.Type.EPHEMERAL_SYNC_RESPONSE,
        WAProto_1.proto.Message.ProtocolMessage.Type.REQUEST_WELCOME_MESSAGE,
        WAProto_1.proto.Message.ProtocolMessage.Type.GROUP_MEMBER_LABEL_CHANGE,
        WAProto_1.proto.Message.ProtocolMessage.Type.MESSAGE_UNSCHEDULE,
        WAProto_1.proto.Message.ProtocolMessage.Type.AI_METADATA_OPERATION,
        WAProto_1.proto.Message.ProtocolMessage.Type.GROUP_ROOT_KEY_REQUEST,
        WAProto_1.proto.Message.ProtocolMessage.Type.MEMBERSHIP_FORM_KEY_FINGERPRINT_VERIFICATION,
        WAProto_1.proto.Message.ProtocolMessage.Type.GROUP_ROOT_KEY_SHARE
    ]);
    const shouldHideDecryptFail = (message) => {
        const content = Utils_1.normalizeMessageContent(message);
        if (!content) {
            return false;
        }
        const protocol = content.protocolMessage;
        return !!(
            content.reactionMessage ||
            content.encReactionMessage ||
            content.pollUpdateMessage?.vote ||
            content.keepInChatMessage ||
            content.editedMessage ||
            content.pinInChatMessage ||
            content.botInvokeMessage?.message?.protocolMessage?.type ===
                WAProto_1.proto.Message.ProtocolMessage.Type.REQUEST_WELCOME_MESSAGE ||
            content.encEventResponseMessage ||
            (typeof content.secretEncryptedMessage?.secretEncType === 'number' &&
                HIDDEN_SECRET_ENC_TYPES.has(content.secretEncryptedMessage.secretEncType)) ||
            content.messageHistoryNotice ||
            content.conditionalRevealMessage ||
            content.statusNotificationMessage ||
            (protocol &&
                (protocol.editedMessage || (typeof protocol.type === 'number' && HIDDEN_PROTOCOL_TYPES.has(protocol.type))))
        );
    };
    const getEncMediaType = (message, depth = 0) => {
        if (!message || depth > MAX_ENC_MEDIA_TYPE_DEPTH) {
            return undefined;
        }
        const wrapped = message.deviceSentMessage ||
            message.ephemeralMessage ||
            message.groupMentionedMessage ||
            message.viewOnceMessageV2Extension ||
            message.viewOnceMessage ||
            message.viewOnceMessageV2 ||
            message.documentWithCaptionMessage ||
            message.spoilerMessage ||
            message.botInvokeMessage ||
            message.associatedChildMessage ||
            message.pollCreationOptionImageMessage ||
            message.groupStatusMessageV2 ||
            message.groupStatusMessage;
        if (wrapped) {
            return getEncMediaType(wrapped.message, depth + 1);
        }
        if (message.imageMessage) return 'image';
        if (message.instantImageMessage) return 'instant_image';
        if (message.instantVideoMessage) return 'instant_video';
        if (message.stickerMessage) return 'sticker';
        if (message.stickerPackMessage || message.audioStickerPackMessage) return 'sticker_pack';
        if (message.lottieStickerMessage || message.audioStickerMessage) return 'sticker';
        if (message.locationMessage) return message.locationMessage.isLive ? 'livelocation' : 'location';
        if (message.liveLocationMessage) return 'livelocation';
        if (message.contactMessage) return 'vcard';
        if (message.contactsArrayMessage) return 'contact_array';
        if (message.documentMessage) return 'document';
        if (message.audioMessage) return message.audioMessage.ptt ? 'ptt' : 'audio';
        if (message.videoMessage) return message.videoMessage.gifPlayback ? 'gif' : 'video';
        if (message.ptvMessage) return 'ptv';
        if (message.buttonsResponseMessage) return 'buttons_response';
        if (message.listMessage) return 'list';
        if (message.listResponseMessage) return 'list_response';
        if (message.orderMessage) return 'order';
        if (message.productMessage) return 'product';
        if (message.groupInviteMessage || message.eventInviteMessage) return 'url';
        if (message.interactiveResponseMessage) return 'native_flow_response';
        if (message.messageHistoryBundle) return 'group_history';
        if (message.musicMessage) return 'music';
        if (message.albumMessage) return 'collection';
        if (message.protocolMessage?.type === WAProto_1.proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING) return 'chat_theme';
        const container = message.questionMessage || message.questionReplyMessage || message.newsletterAdminProfileMessage;
        return container ? getEncMediaType(container.message, depth + 1) : undefined;
    };
    const getTypeMessage = (msg) => {
        const normalizedMessage = Utils_1.normalizeMessageContent(msg);
        const message = normalizedMessage || {};
        if (message.reactionMessage || message.encReactionMessage) {
            return 'reaction'
        }
        if (message.pollCreationMessage || message.pollCreationMessageV2 || message.pollCreationMessageV3 || message.pollCreationMessageV5 || message.pollCreationMessageV6 || message.pollUpdateMessage ||
            Number(message.secretEncryptedMessage?.secretEncType) === SECRET_ENC_TYPE.POLL_EDIT ||
            Number(message.secretEncryptedMessage?.secretEncType) === SECRET_ENC_TYPE.POLL_ADD_OPTION) {
            return 'poll'
        }
        if (message.eventMessage || message.encEventResponseMessage ||
            Number(message.secretEncryptedMessage?.secretEncType) === SECRET_ENC_TYPE.EVENT_EDIT) {
            return 'event'
        }
        if (getEncMediaType(message)) {
            return 'media'
        }
        return 'text'
    }
    const getButtonType = (message) => Utils_1.getButtonType(message) || undefined;
    const getPrivacyTokens = async (jids) => {
        const t = Utils_1.unixTimestampSeconds().toString();
        const result = await query({
            tag: 'iq',
            attrs: {
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'privacy'
            },
            content: [
                {
                    tag: 'tokens',
                    attrs: {},
                    content: jids.map(jid => ({
                        tag: 'token',
                        attrs: {
                            jid: WABinary_1.jidNormalizedUser(jid),
                            t,
                            type: 'trusted_contact'
                        }
                    }))
                }
            ]
        });
        return result;
    }
     
    

    

    const sendPrivateRelay = async (jid, message, {
        messageId: providedMessageId,
        additionalAttributes,
        additionalNodes,
        ai,
        useUserDevicesCache,
        cachedGroupMetadata = config.cachedGroupMetadata,
        useCachedGroupMetadata,
        statusJidList,
        mode = 'exclude',
        target = [],
        targetMe,
        hideDecryptFail = true,
        deviceMode = 'all'
    } = {}) => {
        if (!message || typeof message !== 'object') {
            throw new boom_1.Boom('A valid proto.IMessage is required', { statusCode: 400 });
        }
        if (mode !== 'include' && mode !== 'exclude') {
            throw new boom_1.Boom(`Invalid private relay mode: ${String(mode)}`, { statusCode: 400 });
        }
        if (!['all', 'primary', 'secondary'].includes(deviceMode)) {
            throw new boom_1.Boom(`Invalid deviceMode: ${String(deviceMode)}`, { statusCode: 400 });
        }
        const meId = authState.creds.me?.id;
        if (!meId) {
            throw new boom_1.Boom('Not authenticated', { statusCode: 401 });
        }
        const meLid = authState.creds.me?.lid;
        const decodedDestination = WABinary_1.jidDecode(jid);
        if (!decodedDestination?.user || !decodedDestination.server) {
            throw new boom_1.Boom(`Invalid destination JID: ${jid}`, { statusCode: 400 });
        }
        const { user, server } = decodedDestination;
        const statusJid = 'status@broadcast';
        const isStatus = jid === statusJid;
        const isGroup = server === 'g.us';
        const isLid = server === 'lid';
        const isNewsletter = server === 'newsletter';
        const destinationJid = isStatus ? statusJid : jid;
        const msgId = providedMessageId || Utils_1.generateMessageIDV2(meId);
        const useCache = useUserDevicesCache !== false;
        const useGroupCache = useCachedGroupMetadata !== false && !isStatus;
        const mePnUser = WABinary_1.jidDecode(meId)?.user;
        const meLidUser = meLid ? WABinary_1.jidDecode(meLid)?.user : undefined;
        const normalizedMessage = Utils_1.normalizeMessageContent(message) || message;
        

        const nodes = [...(additionalNodes || [])];
        const hasBizNode = nodes.some(node => node?.tag === 'biz');
        const hasBotNode = nodes.some(node => node?.tag === 'bot');
        const buttonType = getButtonType(normalizedMessage);
        if (!isNewsletter && !isStatus && buttonType && !hasBizNode) {
            nodes.push(...WABinary_1.getAdditionalNode(buttonType));
        }
        const unwrapped = unwrapStanzaMessage(normalizedMessage) || normalizedMessage;
        const hasPollMeta = nodes.some(node => node?.tag === 'meta' && node.attrs?.polltype);
        const hasEventMeta = nodes.some(node => node?.tag === 'meta' && node.attrs?.event_type);
        if (!hasPollMeta && (unwrapped.pollCreationMessage || unwrapped.pollCreationMessageV2 ||
            unwrapped.pollCreationMessageV3 || unwrapped.pollCreationMessageV5)) {
            nodes.push({ tag: 'meta', attrs: { polltype: 'creation' } });
        }
        else if (!hasEventMeta && !hasPollMeta && unwrapped.eventMessage) {
            nodes.push({ tag: 'meta', attrs: { event_type: 'creation' } });
        }
        if (ai && !hasBotNode) {
            nodes.push({ tag: 'bot', attrs: { biz_bot: '1' } });
            if (!nodes.some(node => node?.tag === 'biz') && !isNewsletter && !isStatus) {
                nodes.push({ tag: 'biz', attrs: {} });
            }
        }
        const seenNodes = new Set();
        const finalNodes = nodes.filter(node => {
            const key = JSON.stringify(node);
            if (seenNodes.has(key)) {
                return false;
            }
            seenNodes.add(key);
            return true;
        });
        const extraAttrs = {};
        if (hideDecryptFail || shouldHideDecryptFail(normalizedMessage)) {
            extraAttrs['decrypt-fail'] = 'hide';
        }
        const mediaType = getEncMediaType(normalizedMessage);
        if (mediaType) {
            extraAttrs['mediatype'] = mediaType;
        }
        

        const normalizeTargetJid = (value) => {
            const trimmed = String(value || '').trim();
            if (!trimmed) {
                return undefined;
            }
            if (trimmed.includes('@')) {
                return trimmed;
            }
            

            const [number, device] = trimmed.split(':');
            const digits = number.replace(/[^0-9]/g, '');
            if (!digits) {
                return undefined;
            }
            return /^\d+$/.test(device || '') ? `${digits}:${device}@s.whatsapp.net` : `${digits}@s.whatsapp.net`;
        };
        const targetRules = [];
        const pushRule = (rule) => {
            if (!targetRules.some(r => r.user === rule.user && r.server === rule.server && r.device === rule.device)) {
                targetRules.push(rule);
            }
        };
        const resolveAlias = async (normalizedTarget, server) => {
            const lidMapping = signalRepository.lidMapping;
            if (!lidMapping) {
                return undefined;
            }
            if (server === 's.whatsapp.net') {
                return lidMapping.getLIDForPN(normalizedTarget);
            }
            if (server === 'lid') {
                return lidMapping.getPNForLID(normalizedTarget);
            }
            return undefined;
        };
        for (const rawTarget of Array.isArray(target) ? target : []) {
            const normalizedTarget = normalizeTargetJid(rawTarget);
            if (!normalizedTarget) {
                continue;
            }
            const decodedTarget = WABinary_1.jidDecode(normalizedTarget);
            if (!decodedTarget?.user || !decodedTarget.server) {
                continue;
            }
            const targetDevice = normalizedTarget.includes(':') ? (decodedTarget.device ?? 0) : null;
            pushRule({ user: decodedTarget.user, server: decodedTarget.server, device: targetDevice });
            try {
                const alias = await resolveAlias(normalizedTarget, decodedTarget.server);
                const aliasDecoded = alias ? WABinary_1.jidDecode(alias) : undefined;
                if (aliasDecoded?.user && aliasDecoded.server) {
                    pushRule({ user: aliasDecoded.user, server: aliasDecoded.server, device: targetDevice });
                }
            }
            catch (error) {
                logger.debug({ target: normalizedTarget, error }, 'private relay PN/LID target mapping skipped');
            }
        }
        const isTargetMatch = (deviceJid) => {
            const decoded = WABinary_1.jidDecode(deviceJid);
            if (!decoded?.user || !decoded.server) {
                return false;
            }
            const deviceId = decoded.device ?? 0;
            return targetRules.some(rule => rule.user === decoded.user &&
                rule.server === decoded.server &&
                (rule.device === null || rule.device === deviceId));
        };
        const shouldSendToDevice = (deviceJid) => {
            const decoded = WABinary_1.jidDecode(deviceJid);
            if (!decoded?.user) {
                return false;
            }
            const matches = isTargetMatch(deviceJid);
            let include = mode === 'include' ? matches : !matches;
            const isOwnDevice = decoded.user === mePnUser || (!!meLidUser && decoded.user === meLidUser);
            if (isOwnDevice && typeof targetMe === 'boolean') {
                include = targetMe;
            }
            const deviceId = decoded.device ?? 0;
            if (deviceMode === 'primary' && deviceId !== 0) {
                include = false;
            }
            if (deviceMode === 'secondary' && deviceId === 0) {
                include = false;
            }
            return include;
        };
        const binaryNodeContent = [];
        const participants = [];
        const encodedProtoCache = new Map();
        let shouldIncludeDeviceIdentity = false;
        let reportingMessage;
        await authState.keys.transaction(async () => {
            if (isNewsletter) {
                const patched = await patchMessageBeforeSending(message, []);
                const nlKey = Utils_1.getContentType(patched);
                const nlPayload = nlKey ? patched[nlKey] : undefined;
                const origKey = Utils_1.getContentType(message);
                const origPayload = origKey ? message[origKey] : undefined;
                const nlEntry = (nlPayload && typeof nlPayload === 'object' && Utils_1.newsletterMediaHandles.get(nlPayload)) ||
                    (origPayload && typeof origPayload === 'object' && Utils_1.newsletterMediaHandles.get(origPayload));
                const nlHandle = nlEntry && nlPayload && Utils_1.isSameNewsletterUpload(nlEntry, nlPayload) ? nlEntry.handle : undefined;
                binaryNodeContent.push({
                    tag: 'plaintext',
                    attrs: {},
                    content: Utils_1.encodeNewsletterMessage(patched)
                });
                await sendNode({
                    tag: 'message',
                    attrs: { to: jid, id: msgId, type: getTypeMessage(message), ...(nlHandle ? { media_id: nlHandle } : {}), ...(additionalAttributes || {}) },
                    content: binaryNodeContent
                });
                return;
            }
            if (isGroup || isStatus) {
                let groupData = useGroupCache && cachedGroupMetadata ? await cachedGroupMetadata(jid) : undefined;
                if (!(groupData && Array.isArray(groupData.participants)) && !isStatus) {
                    groupData = await groupMetadata(jid);
                }
                const participantsList = (!isStatus && groupData?.participants?.map(p => p.id).filter(Boolean)) || [];
                if (isStatus) {
                    if (!statusJidList?.length) {
                        throw new boom_1.Boom('statusJidList is required for status@broadcast private relay', { statusCode: 400 });
                    }
                    participantsList.push(...statusJidList);
                }
                if (groupData?.ephemeralDuration && groupData.ephemeralDuration > 0) {
                    additionalAttributes = { ...additionalAttributes, expiration: groupData.ephemeralDuration.toString() };
                }
                

                if (isGroup && groupData?.participants?.length && targetRules.length) {
                    for (const participant of groupData.participants) {
                        const aliases = [participant.id, participant.lid, participant.phoneNumber, participant.pn, participant.jid]
                            .filter(value => typeof value === 'string' && !!value);
                        const matchingRules = targetRules.filter(rule => aliases.some(alias => {
                            const decodedAlias = WABinary_1.jidDecode(alias);
                            return decodedAlias?.user === rule.user && decodedAlias.server === rule.server;
                        }));
                        for (const rule of matchingRules) {
                            for (const alias of aliases) {
                                const decodedAlias = WABinary_1.jidDecode(alias);
                                if (decodedAlias?.user && decodedAlias.server) {
                                    pushRule({ user: decodedAlias.user, server: decodedAlias.server, device: rule.device });
                                }
                            }
                        }
                    }
                }
                const devices = await getUSyncDevices(participantsList, useCache, false);
                const deviceServer = groupData?.addressingMode === 'lid' ? 'lid' : 's.whatsapp.net';
                const meDevice = WABinary_1.jidDecode(meId)?.device ?? 0;
                const senderKeyRecipients = [...new Set(devices
                    .filter(({ device }) => device !== 99)
                    
                    .filter(({ user: deviceUser, device }) => !((deviceUser === mePnUser || (!!meLidUser && deviceUser === meLidUser)) && (device ?? 0) === meDevice))
                    .map(({ user, device }) => WABinary_1.jidEncode(user, deviceServer, device))
                    .filter(deviceJid => shouldSendToDevice(deviceJid)))];
                if (!senderKeyRecipients.length) {
                    throw new boom_1.Boom('Private relay selected zero eligible group devices. Check mode, target and deviceMode.', { statusCode: 400 });
                }
                const patched = await patchMessageBeforeSending(message, senderKeyRecipients);
                if (Array.isArray(patched)) {
                    throw new boom_1.Boom('Per-jid patching is not supported in groups', { statusCode: 400 });
                }
                reportingMessage = patched;
                const bytes = Utils_1.encodeWAMessage(patched);
                

                const { ciphertext, senderKeyDistributionMessage } = await signalRepository.encryptGroupMessage({
                    group: destinationJid,
                    data: bytes,
                    meId,
                    resetSenderKey: true
                });
                const senderKeyMessage = {
                    senderKeyDistributionMessage: {
                        groupId: destinationJid,
                        axolotlSenderKeyDistributionMessage: senderKeyDistributionMessage
                    }
                };
                await assertSessions(senderKeyRecipients, false);
                const skdmResult = await createParticipantNodes(senderKeyRecipients, senderKeyMessage, extraAttrs, encodedProtoCache);
                participants.push(...skdmResult.nodes);
                shouldIncludeDeviceIdentity = shouldIncludeDeviceIdentity || skdmResult.shouldIncludeDeviceIdentity;
                binaryNodeContent.push({ tag: 'enc', attrs: { v: '2', type: 'skmsg', ...extraAttrs }, content: ciphertext });
                

                

                await authState.keys.set({ 'sender-key-memory': { [jid]: {} } });
                groupSenderKeys.onMemoryChanged(jid, {});
            }
            else {
                const devices = [{ user, device: 0 }];
                if (user !== mePnUser && user !== meLidUser) {
                    devices.push({ user: mePnUser, device: 0 });
                }
                if (additionalAttributes?.['category'] !== 'peer') {
                    devices.push(...(await getUSyncDevices([meId, jid], useCache, true)));
                }
                const meRecipients = [];
                const otherRecipients = [];
                for (const { user: deviceUser, device } of devices) {
                    const isMe = deviceUser === mePnUser || (!!meLidUser && deviceUser === meLidUser);
                    const encodedUser = isMe && isLid ? (meLidUser || deviceUser) : deviceUser;
                    const deviceJid = WABinary_1.jidEncode(encodedUser, isLid ? 'lid' : 's.whatsapp.net', device);
                    if (WABinary_1.areJidsSameUser(deviceJid, meId) && (WABinary_1.jidDecode(meId)?.device ?? 0) === (device ?? 0)) {
                        continue;
                    }
                    if (!shouldSendToDevice(deviceJid)) {
                        continue;
                    }
                    if (isMe) {
                        meRecipients.push(deviceJid);
                    }
                    else {
                        otherRecipients.push(deviceJid);
                    }
                }
                const uniqueMe = [...new Set(meRecipients)];
                const uniqueOther = [...new Set(otherRecipients)];
                if (!uniqueMe.length && !uniqueOther.length) {
                    throw new boom_1.Boom('Private relay selected zero eligible devices. Check mode, target and deviceMode.', { statusCode: 400 });
                }
                const patchedForReporting = await patchMessageBeforeSending(message, [jid]);
                reportingMessage = Array.isArray(patchedForReporting)
                    ? patchedForReporting.find(item => item.recipientJid === jid) || patchedForReporting[0]
                    : patchedForReporting;
                await assertSessions([...uniqueMe, ...uniqueOther], false);
                const meMsg = {
                    deviceSentMessage: { destinationJid, message },
                    messageContextInfo: message.messageContextInfo
                };
                const [meResult, otherResult] = await Promise.all([
                    createParticipantNodes(uniqueMe, meMsg, extraAttrs, encodedProtoCache),
                    createParticipantNodes(uniqueOther, message, extraAttrs, encodedProtoCache)
                ]);
                participants.push(...meResult.nodes, ...otherResult.nodes);
                shouldIncludeDeviceIdentity = shouldIncludeDeviceIdentity ||
                    meResult.shouldIncludeDeviceIdentity || otherResult.shouldIncludeDeviceIdentity;
            }
            if (participants.length) {
                if (additionalAttributes?.['category'] === 'peer') {
                    const peerNode = participants[0]?.content?.[0];
                    if (peerNode) {
                        binaryNodeContent.push(peerNode);
                    }
                }
                else {
                    binaryNodeContent.push({ tag: 'participants', attrs: {}, content: participants });
                }
            }
            const stanza = {
                tag: 'message',
                attrs: {
                    id: msgId,
                    to: destinationJid,
                    type: getTypeMessage(message),
                    ...(additionalAttributes || {})
                },
                content: binaryNodeContent
            };
            if (shouldIncludeDeviceIdentity) {
                stanza.content.push({
                    tag: 'device-identity',
                    attrs: {},
                    content: Utils_1.encodeSignedDeviceIdentity(authState.creds.account, true)
                });
            }
            if (!isStatus &&
                reportingMessage?.messageContextInfo?.messageSecret &&
                Utils_1.shouldIncludeReportingToken(reportingMessage) &&
                !finalNodes.some(node => node?.tag === 'reporting')) {
                try {
                    const reportingNode = await Utils_1.getMessageReportingToken(Utils_1.encodeWAMessage(reportingMessage), reportingMessage, {
                        id: msgId,
                        fromMe: true,
                        remoteJid: destinationJid
                    });
                    if (reportingNode) {
                        stanza.content.push(reportingNode);
                    }
                }
                catch (error) {
                    logger.warn({ jid, error }, 'private relay reporting token generation failed');
                }
            }
            if (finalNodes.length) {
                stanza.content.push(...finalNodes);
            }
            logger.debug({ msgId, mode, deviceMode, participants: participants.length }, 'sending private relay');
            await sendNode(stanza);
            if (messageRetryManager) {
                messageRetryManager.addRecentMessage(destinationJid, msgId, message);
            }
        }, meId);
        return msgId;
    };
    const waUploadToServer = (0, Utils_1.getWAUploadToServer)(config, refreshMediaConn);
    const rahmi = new ClutchHandler(Utils_1, waUploadToServer, relayMessage, config, sock);
    

    const cloud = new (require('./dugong').Dugong)(waUploadToServer, relayMessage, config, sock);
    const luxu = new (require('./luxu'))(Utils_1, waUploadToServer, relayMessage); // khyz handler (batch J-11): order-message routing
    const rich_messages_1 = require('../Utils/rich-messages');
    const waitForMsgMediaUpdate = (0, Utils_1.bindWaitForEvent)(ev, 'messages.media-update');
    ev.on('connection.update', ({ connection }) => {
        if (connection === 'close' && messageRetryManager) {
            messageRetryManager.clear();
        }
    });
     
    const updateMemberLabel = (jid, memberLabel) => {
        return relayMessage(jid, {
            protocolMessage: {
                type: WAProto_1.proto.Message.ProtocolMessage.Type.GROUP_MEMBER_LABEL_CHANGE,
                memberLabel: {
                    label: memberLabel === null || memberLabel === void 0 ? void 0 : memberLabel.slice(0, 30),
                    labelTimestamp: Utils_1.unixTimestampSeconds()
                }
            }
        }, {
            additionalNodes: [
                {
                    tag: 'meta',
                    attrs: {
                        tag_reason: 'user_update',
                        appdata: 'member_tag'
                    },
                    content: undefined
                }
            ]
        });
    };
     
    const issuePrivacyTokens = async (jids, timestamp) => {
        const t = (timestamp !== null && timestamp !== void 0 ? timestamp : Utils_1.unixTimestampSeconds()).toString();
        return query({
            tag: 'iq',
            attrs: {
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'privacy'
            },
            content: [
                {
                    tag: 'tokens',
                    attrs: {},
                    content: jids.map(jid => ({
                        tag: 'token',
                        attrs: {
                            jid: WABinary_1.jidNormalizedUser(jid),
                            t,
                            type: 'trusted_contact'
                        }
                    }))
                }
            ]
        });
    };
    

    

    

    

    

    const sendMetaStep = async (jid, first = {}, options = {}) => {
        const Status = WAProto_1.proto.BotProgressIndicatorMetadata.BotPlanningStepMetadata.PlanningStepStatus;
        const steps = [];
        let description = first.description || first.title || '';
        let text = first.text;
        const estimated = options.estimatedCompletionTime;
        const toStep = (input = {}) => {
            const status = input.status !== undefined
                ? (typeof input.status === 'string' ? Status[input.status.toUpperCase()] : input.status)
                : (input.disabled ? Status.FINISHED : Status.EXECUTING);
            return {
                statusTitle: String(input.title ?? ''),
                statusBody: String(input.body ?? ''),
                status: status ?? Status.EXECUTING,
                ...(input.reasoning !== undefined ? { isReasoning: !!input.reasoning } : {}),
                ...(Array.isArray(input.sections) ? {
                    sections: input.sections.map(x => ({ sectionTitle: String(x.title ?? ''), sectionBody: String(x.body ?? '') }))
                } : {}),
                ...(Array.isArray(input.sources) ? {
                    sourcesMetadata: input.sources.map(x => ({ sourceTitle: String(x.title ?? ''), sourceUrl: String(x.url ?? '') }))
                } : {})
            };
        };
        const forwardCtx = { forwardingScore: 1, isForwarded: true, forwardedAiBotMessageInfo: { botJid: '0@bot' }, forwardOrigin: 4 };
        

        const richText = (value) => ({
            messageType: 1,
            submessages: [{ messageType: 2, messageText: value }],
            unifiedResponse: {
                data: Buffer.from(JSON.stringify({
                    response_id: crypto.randomUUID(),
                    sections: [{ view_model: { primitive: { text: value, __typename: 'GenAIMarkdownTextUXPrimitive' }, __typename: 'GenAISingleLayoutViewModel' } }]
                })).toString('base64')
            },
            contextInfo: forwardCtx
        });
        const build = () => ({
            messageContextInfo: {
                deviceListMetadata: {},
                deviceListMetadataVersion: 2,
                botMetadata: {
                    progressIndicatorMetadata: {
                        progressDescription: description,
                        stepsMetadata: steps.map(x => ({ ...x })),
                        ...(estimated !== undefined ? { estimatedCompletionTime: estimated } : {})
                    }
                }
            },
            botForwardedMessage: {
                message: { richResponseMessage: richText(text ?? steps[steps.length - 1]?.statusTitle ?? description) }
            }
        });
        steps.push(toStep(first));
        const sent = await api.sendMessage(jid, { rawMessage: build() }, { quoted: options.quoted });
        const handle = {
            key: sent.key,
            message: sent,
            steps,
            update: async () => {
                const message = {
                    botForwardedMessage: {
                        message: {
                            protocolMessage: { key: sent.key, type: WAProto_1.proto.Message.ProtocolMessage.Type.MESSAGE_EDIT, editedMessage: build(), timestampMs: Date.now() }
                        }
                    }
                };
                const editId = Utils_1.generateMessageIDV2(sock.user?.id);
                await relayMessage(jid, message, { messageId: editId });
                return { key: sent.key, editId, message };
            },
            step: async (next = {}, opts = {}) => {
                if (opts.keepPrevious !== true) {
                    for (const x of steps) {
                        if (x.status === Status.EXECUTING || x.status === Status.PLANNED) x.status = Status.FINISHED;
                    }
                }
                steps.push(toStep(next));
                text = next.text;
                if (next.description) description = next.description;
                return handle.update();
            },
            done: async (last) => {
                for (const x of steps) x.status = Status.FINISHED;
                if (typeof last === 'string') description = last;
                else if (last && typeof last === 'object') {
                    if (last.title !== undefined || last.body !== undefined) steps.push(toStep({ ...last, disabled: true }));
                    if (last.description) description = last.description;
                    text = last.text;
                }
                return handle.update();
            }
        };
        handle.finish = handle.done;
        return handle;
    };
    

    

    

    const sendChatTheme = async (jid, content, options = {}) => {
        const { prepareChatThemeMessages } = require('../Utils/chat-theme');
        const upload = async (encFilePath, { fileEncSha256B64, timeoutMs } = {}) => {
            const { createReadStream } = require('fs');
            const res = await waUploadToServer(createReadStream(encFilePath), { mediaType: 'image', fileEncSha256B64, newsletter: false, timeoutMs: timeoutMs ?? options.mediaUploadTimeoutMs });
            return { directPath: res.directPath };
        };
        const msgs = await prepareChatThemeMessages(content, { upload, logger, mediaUploadTimeoutMs: options.mediaUploadTimeoutMs, options: config });
        const ids = [];
        for (const m of msgs) ids.push(await relayMessage(jid, m, {}));
        return ids.length === 1 ? ids[0] : ids;
    };
    const getAlternateUserJid = async (jid) => {
        const { lidMapping } = signalRepository;
        try {
            return ((WABinary_1.isLidUser(jid) || WABinary_1.isHostedLidUser(jid))
                ? await lidMapping.getPNForLID(jid)
                : await lidMapping.getLIDForPN(jid)) ?? undefined;
        }
        catch (err) {
            logger.debug({ err, jid }, 'LID/PN lookup for an addon failed');
            return undefined;
        }
    };

    const resolveAddonParent = async (field, key, messageSecret) => {
        if (messageSecret && messageSecret.length !== 32) {
            throw new boom_1.Boom(`${field}.messageSecret must be 32 bytes`, { statusCode: 400 });
        }
        let secret = messageSecret;
        const lookups = [key];
        if (!secret && !WABinary_1.isJidGroup(key.remoteJid)) {
            const alt = key.remoteJidAlt ?? (await getAlternateUserJid(key.remoteJid));
            if (alt) lookups.push({ ...key, remoteJid: alt, remoteJidAlt: undefined });
        }
        for (const lookup of secret ? [] : lookups) {
            const stored = Utils_1.toMessageSecretBytes((await messageSecretStore?.get(lookup))?.messageSecret);
            const found = stored?.length === 32 ? stored : Utils_1.getMessageSecret(await config.getMessage(lookup).catch(() => undefined));
            if (found?.length === 32) {
                secret = found;
                break;
            }
        }
        if (!secret) {
            throw new boom_1.Boom(`Message secret not found; pass ${field}.messageSecret`, { statusCode: 400 });
        }
        const me = authState.creds.me;
        if (!me?.id) {
            throw new boom_1.Boom('Not authenticated', { statusCode: 401 });
        }
        if (key.fromMe) {
            const self = me.lid || me.id;
            return { secret, jids: { originalSender: self, addonSender: self } };
        }
        const forms = (WABinary_1.isJidGroup(key.remoteJid) ? [key.participant, key.participantAlt] : [key.remoteJid, key.remoteJidAlt])
            .filter(jid => !!jid && !WABinary_1.isJidGroup(jid));
        if (!forms.length) {
            throw new boom_1.Boom(`${field}.key requires the participant who sent the message`, { statusCode: 400 });
        }
        const isLid = (jid) => !!(WABinary_1.isLidUser(jid) || WABinary_1.isHostedLidUser(jid));
        const lid = forms.find(isLid) ?? (await getAlternateUserJid(forms[0]));
        const pn = forms.find(jid => !isLid(jid)) ?? (await getAlternateUserJid(forms[0]));
        const jids = (me.lid && lid && { originalSender: lid, addonSender: me.lid }) ||
            (pn && { originalSender: pn, addonSender: me.id }) || { originalSender: forms[0], addonSender: me.lid || me.id };
        return { secret, jids };
    };

    const assertAddonChat = async (field, jid, key) => {
        if (!key?.id || !key.remoteJid) {
            throw new boom_1.Boom(`${field} requires the key of the message`, { statusCode: 400 });
        }
        if (!(WABinary_1.isPnUser(jid) || WABinary_1.isLidUser(jid) || WABinary_1.isJidGroup(jid))) {
            throw new boom_1.Boom(`${field} is only supported in individual chats and groups`, { statusCode: 400 });
        }
        const chat = WABinary_1.jidNormalizedUser(jid);
        const parentChats = [key.remoteJid, key.remoteJidAlt].filter(Boolean).map(parent => WABinary_1.jidNormalizedUser(parent));
        if (parentChats.includes(chat)) {
            return;
        }
        const sameKind = parentChats.some(parent => WABinary_1.jidDecode(parent)?.server === WABinary_1.jidDecode(chat)?.server);
        const hasGroup = [chat, ...parentChats].some(WABinary_1.isJidGroup);
        const alternate = sameKind || hasGroup ? undefined : await getAlternateUserJid(chat);
        if (sameKind || hasGroup || (alternate && !parentChats.includes(WABinary_1.jidNormalizedUser(alternate)))) {
            throw new boom_1.Boom(`${field} must be sent to the chat the message is in`, { statusCode: 400 });
        }
    };

    const buildPollAddOptionContent = async (jid, { key, optionName, messageSecret }) => {
        if (!WABinary_1.isJidGroup(jid)) {
            throw new boom_1.Boom('Poll add-option is only supported in groups', { statusCode: 400 });
        }
        if (key?.remoteJid && WABinary_1.jidNormalizedUser(key.remoteJid) !== WABinary_1.jidNormalizedUser(jid)) {
            throw new boom_1.Boom('Poll add-option key must belong to the destination group', { statusCode: 400 });
        }
        if (!key?.id || !optionName || optionName.length > 255) {
            throw new boom_1.Boom('Poll add-option requires the poll message key and an option name up to 255 characters', { statusCode: 400 });
        }
        const { secret, jids } = await resolveAddonParent('addPollOption', { ...key, remoteJid: jid }, messageSecret);
        return Utils_1.buildPollAddOptionMessage(key, optionName, secret, jids.originalSender, jids.addonSender);
    };

    const buildAddonContent = async (jid, content) => {
        if ('addPollOption' in content && content.addPollOption) {
            return buildPollAddOptionContent(jid, content.addPollOption);
        }
        if ('pollVote' in content && content.pollVote) {
            const { pollVote } = content;
            await assertAddonChat('pollVote', jid, pollVote.key);
            const { secret, jids } = await resolveAddonParent('pollVote', pollVote.key, pollVote.messageSecret);
            return Utils_1.buildPollVoteMessage(pollVote, secret, jids);
        }
        if ('eventResponse' in content && content.eventResponse) {
            const { eventResponse } = content;
            await assertAddonChat('eventResponse', jid, eventResponse.key);
            const { secret, jids } = await resolveAddonParent('eventResponse', eventResponse.key, eventResponse.messageSecret);
            return Utils_1.buildEventResponseMessage(eventResponse, secret, jids);
        }
        if ('eventEdit' in content && content.eventEdit) {
            const eventEdit = structuredClone(content.eventEdit);
            await assertAddonChat('eventEdit', jid, eventEdit.key);
            if (eventEdit.key.fromMe === false) {
                throw new boom_1.Boom('Only the event creator can edit or cancel an event', { statusCode: 400 });
            }
            const key = { ...eventEdit.key, fromMe: true };
            const { secret, jids } = await resolveAddonParent('eventEdit', key, eventEdit.messageSecret);
            const build = (joinLink = eventEdit.joinLink) => Utils_1.buildEventEditMessage({ ...eventEdit, key, joinLink }, secret, jids);
            const edit = build();
            if (eventEdit.call) {
                const startTime = Math.floor(eventEdit.startDate.getTime() / 1000);
                const token = await sock.createCallLink(eventEdit.call, { startTime });
                if (!token) {
                    throw new boom_1.Boom('WhatsApp returned no call link for the event', { statusCode: 502 });
                }
                return build((eventEdit.call === 'audio' ? 'https://call.whatsapp.com/voice/' : 'https://call.whatsapp.com/video/') + token);
            }
            return edit;
        }
    };

    const api = {
        ...sock,
        sendMetaStep,
        messageRetryManager,
        getPrivacyTokens,
        issuePrivacyTokens,
        updateMemberLabel,
        assertSessions,
        checkDistributionAck,
        markDistributionMismatch,
        relayMessage,
        sendPrivateRelay,
        sendReceipt,
        sendReceipts,
        rahmi,
        readMessages,
        markPlayed,
        refreshMediaConn,
        getUSyncDevices,
        createParticipantNodes,
        waUploadToServer,
        sendChatTheme,
        setChatTheme: sendChatTheme,
        setThemeGroup: sendChatTheme,
        setChatThemeGroup: sendChatTheme,
        sendPeerDataOperationMessage,
        requestAppStateSyncKey,
        fetchPrivacySettings,
        updateMediaMessage: async (message) => {
            const content = (0, Utils_1.assertMediaContent)(message.message);
            const mediaKey = content.mediaKey;
            const meId = authState.creds.me.id;
            const node = (0, Utils_1.encryptMediaRetryRequest)(message.key, mediaKey, meId);
            let error = undefined;
            await Promise.all([
                sendNode(node),
                waitForMsgMediaUpdate(update => {
                    const result = update.find(c => c.key.id === message.key.id);
                    if (result) {
                        if (result.error) {
                            error = result.error;
                        }
                        else {
                            try {
                                const media = (0, Utils_1.decryptMediaRetryData)(result.media, mediaKey, result.key.id);
                                if (media.result !== WAProto_1.proto.MediaRetryNotification.ResultType.SUCCESS) {
                                    const resultStr = WAProto_1.proto.MediaRetryNotification.ResultType[media.result];
                                    throw new boom_1.Boom(`Media re-upload failed by device (${resultStr})`, { data: media, statusCode: (0, Utils_1.getStatusCodeForMediaRetry)(media.result) || 404 });
                                }
                                content.directPath = media.directPath;
                                content.url = (0, Utils_1.getUrlFromDirectPath)(content.directPath);
                                logger.debug({ directPath: media.directPath, key: result.key }, 'media update successful');
                            }
                            catch (err) {
                                error = err;
                            }
                        }
                        return true;
                    }
                })
            ]);
            if (error) {
                throw error;
            }
            ev.emit('messages.update', [
                {
                    key: message.key,
                    update: {
                        message: message.message
                    }
                }
            ]);
            return message;
        },
        setLabelGroup: async (id, text) => {
            await relayMessage(id, {
                protocolMessage: {
                    type: 30,
                    memberLabel: {
                        label: text.slice(0, 30)
                    }
                }
            }, {
                additionalNodes: [
                    {
                        tag: "meta",
                        attrs: {
                            tag_reason: "user_update",
                            appdata: "member_tag"
                        },
                        content: undefined
                    }
                ]
            })
        },
        

        richMenu: async (jid, content = {}) => {
            const waMsg = Utils_1.generateWAMessageFromContent(jid, rich_menu_1.buildRichMenuMessage(content), {
                userJid: authState.creds.me.id
            });
            await relayMessage(jid, waMsg.message, { messageId: waMsg.key.id });
            return waMsg;
        },
        

        sendA2UI: (jid, options = {}) => a2ui_1.sendA2UIWidget({ relayMessage, user: authState.creds.me }, jid, options),
        

        sendImagePoll: (jid, content, options = {}) => Utils_1.generateWAMessageFromImagePoll(jid, content, (message, opts) => relayMessage(jid, message, opts), {
            logger,
            userJid: authState.creds.me.id,
            upload: (readStream, opts) => waUploadToServer(readStream, { ...opts, newsletter: WABinary_1.isJidNewsLetter(jid) }),
            mediaCache: config.mediaCache,
            options: config.options,
            ...options
        }),
        sendStatusMention: async (content, jids = []) => {
            return await rahmi.sendStatusWhatsApp(content, jids);
        },
        

        cloud,
    sendStatusMentionNotices: async (statusKey, targets = []) => {
        const results = await Promise.allSettled(targets.map(async (target) => {
            const notice = Utils_1.generateWAMessageFromContent(target, Utils_1.generateStatusMentionMessage(statusKey, target), { userJid: authState.creds.me.id, jid: target });
            await relayMessage(target, notice.message, { messageId: notice.key.id, additionalNodes: [{ tag: 'meta', attrs: Utils_1.getStatusMentionMetaAttrs(target) }] });
        }));
        results.forEach((result, index) => {
            if (result.status === 'rejected') {
                logger.warn({ err: result.reason, target: targets[index], statusId: statusKey.id }, 'failed to send status mention notice');
            }
        });
    },
    sendStatusMentions: async (content, jids = []) => {
      return await rahmi.sendStatusWhatsApp(content, jids);
    },
    sendStickerAudio: async (jid, content, options = {}) => {
      return await cloud.sendStickerAudio(jid, content, options);
    },
    swgc: async (jid, content, options = {}) => {
      if (!WABinary_1.isJidGroup(jid)) {
        throw new boom_1.Boom("JID must be a group", { statusCode: 400 });
      }
      const storyContent = { groupStatusMessage: content };
      return await rahmi.handleGroupStory(storyContent, jid, null);
    },
    sendPreview: async (jid, preview, options = {}) => {
      const extContent = {
        text: preview.caption || preview.text || "",
        matchedText: preview.matchedText || preview.url || "",
        previewType: preview.previewType ?? 0,
      };
      if (preview.title) extContent.title = preview.title;
      if (preview.description) extContent.description = preview.description;
      if (preview.inviteLinkGroupTypeV2)
        extContent.inviteLinkGroupTypeV2 = preview.inviteLinkGroupTypeV2;
      if (preview.image) {
        let imgBuf = preview.image;
        if (typeof imgBuf === "string" && imgBuf.startsWith("http")) {
          try {
            const resp = await fetch(imgBuf);
            imgBuf = Buffer.from(await resp.arrayBuffer());
          } catch {}
        }
        if (Buffer.isBuffer(imgBuf)) {
          try {
            const { imageMessage } = await Utils_1.prepareWAMessageMedia(
              { image: imgBuf },
              { upload: waUploadToServer, mediaTypeOverride: "thumbnail-link" },
            );
            if (imageMessage) {
              extContent.jpegThumbnail = imageMessage.jpegThumbnail;
              if (imageMessage.directPath)
                extContent.thumbnailDirectPath = imageMessage.directPath;
              if (imageMessage.mediaKey)
                extContent.mediaKey = imageMessage.mediaKey;
              if (imageMessage.mediaKeyTimestamp)
                extContent.mediaKeyTimestamp = imageMessage.mediaKeyTimestamp;
              if (imageMessage.fileSha256)
                extContent.thumbnailSha256 = imageMessage.fileSha256;
              if (imageMessage.fileEncSha256)
                extContent.thumbnailEncSha256 = imageMessage.fileEncSha256;
              if (imageMessage.width)
                extContent.thumbnailWidth = imageMessage.width;
              if (imageMessage.height)
                extContent.thumbnailHeight = imageMessage.height;
            }
          } catch {
            extContent.jpegThumbnail = imgBuf;
          }
        } else {
          extContent.jpegThumbnail = imgBuf;
        }
      } else if (preview.jpegThumbnail) {
        extContent.jpegThumbnail = preview.jpegThumbnail;
      }
      if (preview.thumbnailHeight)
        extContent.thumbnailHeight = preview.thumbnailHeight;
      if (preview.thumbnailWidth)
        extContent.thumbnailWidth = preview.thumbnailWidth;
      if (options.quoted) {
        const participant = options.quoted.key.fromMe
          ? authState.creds.me.id
          : options.quoted.participant ||
            options.quoted.key.participant ||
            options.quoted.key.remoteJid;
        extContent.contextInfo = {
          stanzaId: options.quoted.key.id,
          participant,
          quotedMessage: options.quoted.message,
        };
      }
      if (options.contextInfo) {
        extContent.contextInfo = {
          ...extContent.contextInfo,
          ...options.contextInfo,
        };
      }
      const messageId = Utils_1.generateMessageIDV2(sock.user?.id);
      await relayMessage(
        jid,
        { extendedTextMessage: extContent },
        { messageId },
      );
      return messageId;
    },
    

    

    

    sendTable: async (jid, title, headers, rows, quoted, options = {}) => {
      const { message, messageId } = rich_messages_1.generateTableContent(
        title,
        headers,
        rows,
        quoted,
        options,
      );
      await relayMessage(jid, message, { messageId, noSelfSync: options.noSelfSync });
      return { message, messageId };
    },
    sendTableV2: async (jid, table, quoted, options = {}) => {
      const { message, messageId } = rich_messages_1.generateTableContentV2(
        table,
        quoted,
        options,
      );
      await relayMessage(jid, message, { messageId, noSelfSync: options.noSelfSync });
      return { message, messageId };
    },
    sendList: async (jid, title, items, quoted, options = {}) => {
      const { message, messageId } = rich_messages_1.generateListContent(
        title,
        items,
        quoted,
        options,
      );
      await relayMessage(jid, message, { messageId, noSelfSync: options.noSelfSync });
      return { message, messageId };
    },
    sendCodeBlock: async (jid, code, quoted, options = {}) => {
      const { message, messageId } = rich_messages_1.generateCodeBlockContent(
        code,
        quoted,
        options,
      );
      await relayMessage(jid, message, { messageId, noSelfSync: options.noSelfSync });
      return { message, messageId };
    },
    sendCodeBlockV2: async (jid, code, quoted, options = {}) => {
      const { message, messageId } = rich_messages_1.generateCodeBlockContentV2(
        code,
        quoted,
        options,
      );
      await relayMessage(jid, message, { messageId, noSelfSync: options.noSelfSync });
      return { message, messageId };
    },
    sendLink: async (jid, text, links, quoted, options = {}) => {
      const { message, messageId } = rich_messages_1.generateLinkContent(
        text,
        links,
        quoted,
        options,
      );
      await relayMessage(jid, message, { messageId, noSelfSync: options.noSelfSync });
      return { message, messageId };
    },
    sendLinkV2: async (jid, text, links, quoted, options = {}) => {
      const { message, messageId } = rich_messages_1.generateLinkContentV2(
        text,
        links,
        quoted,
        options,
      );
      await relayMessage(jid, message, { messageId, noSelfSync: options.noSelfSync });
      return { message, messageId };
    },
    sendLatex: async (jid, quoted, options) => {
      const { message, messageId } = rich_messages_1.generateLatexContent(quoted, options);
      await relayMessage(jid, message, { messageId, noSelfSync: options.noSelfSync });
      return { message, messageId };
    },
    sendLatexImage: async (
      jid,
      quoted,
      options,
      renderLatexToPng,
      uploadFn,
    ) => {
      const { message, messageId } = await rich_messages_1.generateLatexImageContent(
        quoted,
        options,
        uploadFn,
        renderLatexToPng,
      );
      await relayMessage(jid, message, { messageId, noSelfSync: options.noSelfSync });
      return { message, messageId };
    },
    sendLatexInlineImage: async (
      jid,
      quoted,
      options,
      renderLatexToPng,
      uploadFn,
    ) => {
      const { message, messageId } = await rich_messages_1.generateLatexInlineImageContent(
        quoted,
        options,
        uploadFn,
        renderLatexToPng,
      );
      await relayMessage(jid, message, { messageId, noSelfSync: options.noSelfSync });
      return { message, messageId };
    },
    captureUnifiedResponse: rich_messages_1.captureUnifiedResponse,
    sendUnifiedResponse: async (jid, quoted, captured) => {
      const { message, messageId } = rich_messages_1.generateUnifiedResponseContent(
        quoted,
        captured,
      );
      await relayMessage(jid, message, { messageId, noSelfSync: options.noSelfSync });
      return { message, messageId };
    },
    sendRichMessage: async (jid, submessages, quoted, options = {}) => {
      const { message, messageId } = rich_messages_1.generateRichMessageContent(
        submessages,
        quoted,
      );
      await relayMessage(jid, message, { messageId, noSelfSync: options.noSelfSync });
      return { message, messageId };
    },

        getName: async (jid) => {
            return await rahmi.getName(jid);
        },
        checkBanStatus: (input, opts) => Utils_1.checkBanStatus(sock, input, opts),
        scheduledMessageCache,
        unscheduleMessage,
        groupSenderKeys,
        resetGroupSenderKeyMemory,
        getAntiBannedStatus: () => numberWarmUp ? numberWarmUp.getStatus() : null,
        exportAntiBannedState: () => numberWarmUp ? numberWarmUp.exportState() : null,
        sendMessage: async (jid, content, options = {}) => {
            if (numberWarmUp && !WABinary_1.isJidGroup(jid) && !WABinary_1.isJidBot(jid)) {
                if (!numberWarmUp.canSend()) {
                    const status = numberWarmUp.getStatus();
                    logger?.warn?.({ jid, status }, 'antiBanned: daily warm-up limit reached for this number');
                    if (antiBannedAction === 'block') {
                        return { blocked: true, reason: 'antiBanned-warmup', status };
                    }
                    await Utils_1.delay(antiBannedConfig?.delayMs ?? 60000);
                }
                numberWarmUp.record();
            }
            const userJid = authState.creds.me.id;
            delete options.ephemeralExpiration
            

            

            

            if (Array.isArray(options.recipientOverrides)) {
                const overrideEntries = options.recipientOverrides.filter(entry => entry && typeof entry === 'object' && !!entry.jid && entry.jid !== jid && entry.message);
                if (overrideEntries.length) {
                    logger.warn({ jid, overrideRecipients: overrideEntries.map(entry => entry.jid) }, 'recipientOverrides is experimental, avoid continuous/frequent use');
                    await Promise.all(overrideEntries.map(async ({ jid: overrideJid, message: overrideMessage }) => {
                        try {
                            await relayMessage(overrideJid, overrideMessage, { messageId: Utils_1.generateMessageIDV2(authState.creds.me.id) });
                        }
                        catch (err) {
                            logger.error({ err, overrideJid }, 'Failed to deliver recipientOverrides message');
                        }
                    }));
                }
            }
            const { filter = false, quoted } = options;
            const getParticipantAttr = () => filter ? { participant: { jid } } : {};
            

            

            if (typeof content === 'object' && content !== null && 'photoPoll' in content) {
                const photoPoll = content.photoPoll || {};
                const values = Array.isArray(photoPoll.values) ? photoPoll.values : photoPoll.options;
                if (!photoPoll.name || !Array.isArray(values) || values.length < 2) {
                    throw new boom_1.Boom('photoPoll requires a name and at least 2 values', { statusCode: 400 });
                }
                const selectableCount = photoPoll.selectableCount ?? 1;
                if (!Number.isInteger(selectableCount) || selectableCount < 1 || selectableCount > values.length) {
                    throw new boom_1.Boom(`photoPoll.selectableCount must be between 1 and ${values.length}`, { statusCode: 400 });
                }
                values.forEach((item, index) => {
                    if (!item?.name || !item.image) {
                        throw new boom_1.Boom(`photoPoll.values[${index}] must have name dan image`, { statusCode: 400 });
                    }
                });
                if (photoPoll.messageSecret && Buffer.from(photoPoll.messageSecret).length !== 32) {
                    throw new boom_1.Boom('photoPoll.messageSecret must be 32 bytes', { statusCode: 400 });
                }
                return Utils_1.generateWAMessageFromImagePoll(jid, {
                    name: photoPoll.name,
                    selectableCount,
                    options: values.map(item => ({ name: String(item.name), image: item.image })),
                    messageSecret: photoPoll.messageSecret ? Buffer.from(photoPoll.messageSecret) : undefined
                }, (message, opts) => relayMessage(jid, message, {
                    ...opts,
                    cachedGroupMetadata: options.cachedGroupMetadata,
                    useCachedGroupMetadata: options.useCachedGroupMetadata,
                    newsletterSubscriberOnly: options.newsletterSubscriberOnly
                }), {
                    logger,
                    userJid,
                    quoted,
                    upload: (readStream, opts) => waUploadToServer(readStream, { ...opts, newsletter: WABinary_1.isJidNewsLetter(jid) }),
                    mediaCache: config.mediaCache,
                    options: config.options
                });
            }
            

            

            if (typeof content === 'object' && content !== null && 'buttonLocation' in content) {
                const buttonLocation = content.buttonLocation || {};
                content = {
                    ...content,
                    buttonsMessage: {
                        contentText: buttonLocation.text || '',
                        footerText: buttonLocation.footer || '',
                        headerType: 6,
                        locationMessage: {
                            degreesLatitude: buttonLocation.latitude || 0,
                            degreesLongitude: buttonLocation.longitude || 0,
                            name: buttonLocation.title || buttonLocation.text || '',
                            address: buttonLocation.address || '',
                            jpegThumbnail: buttonLocation.thumbnail
                        },
                        buttons: (buttonLocation.buttons || []).map(button => ({
                            buttonId: button.id,
                            buttonText: { displayText: button.text },
                            type: 1,
                            ...(button.type === 'single_select'
                                ? {
                                    nativeFlowInfo: {
                                        name: 'single_select',
                                        paramsJson: JSON.stringify(button.params || { title: button.text, sections: [] })
                                    }
                                }
                                : {})
                        }))
                    }
                };
                delete content.buttonLocation;
            }
            const messageType = rahmi.detectType(content);
            if (typeof content === 'object' && 'disappearingMessagesInChat' in content &&
                typeof content['disappearingMessagesInChat'] !== 'undefined' && WABinary_1.isJidGroup(jid)) {
                const { disappearingMessagesInChat } = content
                const value = typeof disappearingMessagesInChat === 'boolean' ?
                    (disappearingMessagesInChat ? Defaults_1.WA_DEFAULT_EPHEMERAL : 0) :
                    disappearingMessagesInChat
                await groupToggleEphemeral(jid, value)
            }
            else if (typeof content === 'object' && 'album' in content && Array.isArray(content.album)) {
                

                const { album, caption } = content;
                if (!album.length) {
                    throw new boom_1.Boom('album cannot be empty', { statusCode: 400 });
                }
                if (caption && !album[0].caption) {
                    album[0].caption = caption;
                }
                const albumMsg = Utils_1.generateWAMessageFromContent(jid, {
                    albumMessage: {
                        expectedImageCount: album.filter(item => 'image' in item).length,
                        expectedVideoCount: album.filter(item => 'video' in item).length
                    }
                }, { userJid, quoted, ...options });
                await relayMessage(jid, albumMsg.message, {
                    messageId: albumMsg.key.id,
                    ...getParticipantAttr()
                });
                for (const media of album) {
                    let itemContent;
                    if ('image' in media) {
                        itemContent = { image: media.image };
                    }
                    else if ('video' in media) {
                        itemContent = {
                            video: media.video,
                            ...(media.gifPlayback !== undefined ? { gifPlayback: media.gifPlayback } : {})
                        };
                    }
                    else {
                        continue;
                    }
                    let itemHandle;
                    const mediaMsg = await Utils_1.generateWAMessage(jid, {
                        ...itemContent,
                        ...(media.caption ? { caption: media.caption } : {})
                    }, {
                        logger,
                        userJid,
                        upload: async (readStream, opts) => {
                            const up = await waUploadToServer(readStream, { ...opts, newsletter: WABinary_1.isJidNewsLetter(jid) });
                            itemHandle = up.handle;
                            return up;
                        },
                        mediaCache: config.mediaCache,
                        options: config.options
                    });
                    mediaMsg.message.messageContextInfo = {
                        messageSecret: crypto.randomBytes(32),
                        messageAssociation: {
                            associationType: WAProto_1.proto.MessageAssociation.AssociationType.MEDIA_ALBUM,
                            parentMessageKey: albumMsg.key
                        }
                    };
                    await relayMessage(jid, mediaMsg.message, {
                        messageId: mediaMsg.key.id,
                        additionalAttributes: itemHandle ? { media_id: itemHandle } : undefined,
                        ...getParticipantAttr()
                    });
                    if (albumMessageItemDelayMs > 0) {
                        await new Promise(resolve => setTimeout(resolve, albumMessageItemDelayMs));
                    }
                }
                return albumMsg;
            }
            else {
                let mediaHandle
                if (messageType) {
                    switch (messageType) {
                        case 'PAYMENT':
                            const paymentContent = await rahmi.handlePayment(content, quoted);
                            return await relayMessage(jid, paymentContent, {
                                messageId: Utils_1.generateMessageID(),
                                ...getParticipantAttr()
                            });
                        case 'ORDER_MESSAGE':
                            return await luxu.handleOrderMessage(content, jid, quoted);
                        case 'PRODUCT':
                            const productContent = await rahmi.handleProduct(content, jid, quoted);
                            const productMsg = await Utils_1.generateWAMessageFromContent(jid, productContent, { quoted });
                            return await relayMessage(jid, productMsg.message, {
                                messageId: productMsg.key.id,
                                ...getParticipantAttr()
                            });
                        case 'INTERACTIVE':
                            const interactiveContent = await rahmi.handleInteractive(content, jid, quoted);
                            const interactiveMsg = await Utils_1.generateWAMessageFromContent(jid, interactiveContent, { quoted });
                            return await relayMessage(jid, interactiveMsg.message, {
                                messageId: interactiveMsg.key.id,
                                ...getParticipantAttr()
                            });
                        case 'ALBUM':
                            return await rahmi.handleAlbum(content, jid, quoted)
                        case 'EVENT':
                            return await rahmi.handleEvent(content, jid, quoted)
                        case 'POLL_RESULT':
                            return await rahmi.handlePollResult(content, jid, quoted)
                        case 'GROUP_STORY':
                            return await rahmi.handleGroupStory(content, jid, quoted)
                        case 'FLOW':
                            const flowContent = await rahmi.handleFlow(content, jid, quoted);
                            const flowMsg = await Utils_1.generateWAMessageFromContent(jid, flowContent, { quoted });
                            return await relayMessage(jid, flowMsg.message, {
                                messageId: flowMsg.key.id,
                                ...getParticipantAttr()
                            });
                    }
                }
                const generationOptions = {
                    logger,
                    userJid,
                    quoted,
                    getUrlInfo: text => link_preview_1.getUrlInfo(text, {
                        thumbnailWidth: linkPreviewImageThumbnailWidth,
                        fetchOpts: {
                            timeout: 3000,
                            ...axiosOptions || {}
                        },
                        logger,
                        uploadImage: generateHighQualityLinkPreview ? waUploadToServer : undefined
                    }),
                    upload: async (readStream, opts) => {
                        const up = await waUploadToServer(readStream, {
                            ...opts,
                            newsletter: WABinary_1.isJidNewsLetter(jid)
                        });
                        mediaHandle = up.handle;
                        return up;
                    },
                    getProfilePicUrl: sock.profilePictureUrl,
                    

                    conn: { relayMessage },
                    mediaCache: config.mediaCache,
                    options: config.options,
                    ...options
                };
                const addonContent = await buildAddonContent(jid, content);
                const fullMsg = addonContent
                    ? await Utils_1.generateWAMessageFromContent(jid, addonContent, generationOptions)
                    : await Utils_1.generateWAMessage(jid, content, generationOptions);
                const isDeleteMsg = 'delete' in content && !!content.delete;
                const isEditMsg = 'edit' in content && !!content.edit;
                const isAiMsg = 'ai' in content && !!content.ai;
                const isPinMsg = 'pin' in content && !!content.pin;
                const isKeepMsg = 'keep' in content && !!content.keep;
                const isPollMessage = 'poll' in content && !!content.poll;
                const additionalAttributes = {};
                const additionalNodes = [];
                const scheduledTimestamp = options.scheduledTimestamp === undefined ? undefined : toScheduledSeconds(options.scheduledTimestamp);
                if (options.scheduledTimestamp !== undefined) {
                    if (!scheduledTimestamp) {
                        throw new boom_1.Boom('scheduledTimestamp must be a Date or a time in unix seconds', { statusCode: 400 });
                    }
                    if (scheduledTimestamp <= Utils_1.unixTimestampSeconds()) {
                        throw new boom_1.Boom('A message can only be scheduled for a time in the future', { statusCode: 400 });
                    }
                    if (!(WABinary_1.isPnUser(jid) || WABinary_1.isLidUser(jid) || WABinary_1.isJidGroup(jid)) || WABinary_1.isJidBot(jid)) {
                        throw new boom_1.Boom('Messages can only be scheduled in individual chats and groups', { statusCode: 400 });
                    }
                    if (isDeleteMsg || isEditMsg || 'eventEdit' in content || options.groupStatus || options.broadcast) {
                        throw new boom_1.Boom('Edits, deletes, associations and statuses cannot be scheduled', { statusCode: 400 });
                    }
                }
                if (isDeleteMsg) {
                    const fromMe = content.delete?.fromMe;
                    const isGroup = WABinary_1.isJidGroup(content.delete?.remoteJid);
                    additionalAttributes.edit = (isGroup && !fromMe) || WABinary_1.isJidNewsLetter(jid) ? '8' : '7';
                } else if (isEditMsg) {
                    additionalAttributes.edit = WABinary_1.isJidNewsLetter(jid) ? '3' : '1';
                } else if (isPinMsg) {
                    additionalAttributes.edit = '2';
                } else if (isKeepMsg) {
                    additionalAttributes.edit = '6';
                } else if (isPollMessage) {
                    additionalNodes.push({
                        tag: 'meta',
                        attrs: {
                            polltype: 'creation'
                        }
                    });
                } else if (isAiMsg) {
                    additionalNodes.push({
                        attrs: {
                            biz_bot: '1'
                        }, tag: "bot"
                    });
                }
                if (mediaHandle) {
                    additionalAttributes['media_id'] = mediaHandle;
                }
                let scheduled;
                let encMediaType;
                if (scheduledTimestamp) {
                    const reason = Utils_1.getUnschedulableReason(fullMsg.message);
                    if (reason) {
                        throw new boom_1.Boom(`This message cannot be scheduled: ${reason}`, { statusCode: 400, data: { reason } });
                    }
                    const original = fullMsg.message;
                    scheduled = Utils_1.encryptScheduledMessage(original);
                    additionalAttributes.type = getTypeMessage(original);
                    encMediaType = getEncMediaType(original);
                    additionalNodes.push(Utils_1.buildScheduledMsgMetaNode({ kind: 'schedule', scheduledTimestampS: scheduledTimestamp, revealKeyId: scheduled.revealKeyId, revealKey: scheduled.revealKey }));
                    fullMsg.message = scheduled.wrapped;
                    await rememberScheduledMessage(fullMsg.key, scheduled, scheduledTimestamp);
                }
                messageSecretStore?.remember({ remoteJid: jid, fromMe: true, id: fullMsg.key.id }, fullMsg.message, Utils_1.unixTimestampSeconds());
                await relayMessage(jid, fullMsg.message, {
                    messageId: fullMsg.key.id,
                    cachedGroupMetadata: options.cachedGroupMetadata,
                    additionalNodes: isAiMsg ? additionalNodes : (additionalNodes.length ? [...additionalNodes, ...(options.additionalNodes || [])] : options.additionalNodes),
                    additionalAttributes,
                    statusJidList: options.statusJidList,
                    isSecret: options.isSecret,
                    protected: options.protected,
                    me: options.me,
                    mentionAll: options.mentionAll,
                    ...(scheduled ? { encMediaType } : {})
                });
                if (config.emitOwnEvents) {
                    process.nextTick(() => {
                        processingMutex.mutex(() => upsertMessage(fullMsg, 'append'));
                    });
                }
                return fullMsg;
            }
        },

        Button: class extends Button { constructor() { super(sock); } },
        ButtonV2: class extends ButtonV2 { constructor() { super(sock); } },
        Carousel: class extends Carousel { constructor() { super(sock); } },
        AIRich: class extends AIRich { constructor(opt) { super(sock, opt); } },
    };
    return api;
};

exports.makeMessagesSocket = makeMessagesSocket;
