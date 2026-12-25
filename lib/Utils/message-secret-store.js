"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageSecretStore = exports.getMessageSecretKeyId = exports.getEphemeralExpiration = void 0;
const { AsyncLocalStorage } = require('async_hooks');
const { makeBoundedLRU } = require('./bounded-lru');
const WAProto_1 = require("../../WAProto");
const WABinary_1 = require("../WABinary");
const generics_1 = require("./generics");
const message_addon_1 = require("./message-addon");
const messages_1 = require("./messages");

const WRITE_CHUNK_SIZE = 500;
const RECENT_SECRETS_SIZE = 1024;
const RETRY_MIN_MS = 1000;
const RETRY_MAX_MS = 60000;
const STATUS_LIFETIME_S = 24 * 60 * 60;

const toPlainJid = (jid) => {
    const decoded = (0, WABinary_1.jidDecode)(jid);
    if (!decoded) return '';
    if ((0, WABinary_1.isHostedLidUser)(jid)) return (0, WABinary_1.jidEncode)(decoded.user, 'lid');
    if ((0, WABinary_1.isHostedPnUser)(jid)) return (0, WABinary_1.jidEncode)(decoded.user, 's.whatsapp.net');
    return (0, WABinary_1.jidNormalizedUser)(jid);
};

const escapeIdPart = (part) => part.replace(/[%_:/\\<>"|?*\u0000-\u001f]/g, c => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`);

const getEphemeralExpiration = (message) => {
    const content = (0, messages_1.normalizeMessageContent)(message);
    const type = content ? (0, messages_1.getContentType)(content) : undefined;
    const inner = type ? content[type] : undefined;
    return typeof inner === 'object' ? inner?.contextInfo?.expiration || undefined : undefined;
};
exports.getEphemeralExpiration = getEphemeralExpiration;

const getExpiry = (key, timestampS, ephemeralS) => {
    if (!timestampS) return undefined;
    if (key.remoteJid && (0, WABinary_1.isJidStatusBroadcast)(key.remoteJid)) return timestampS + STATUS_LIFETIME_S;
    return ephemeralS ? timestampS + ephemeralS : undefined;
};

const getMessageSecretKeyId = (key, meId) => {
    if (!key.id || !key.remoteJid) return undefined;
    const chat = toPlainJid(key.remoteJid);
    const senderJid = key.fromMe ? meId : key.participant || key.remoteJid;
    const sender = senderJid ? toPlainJid(senderJid) : '';
    if (!chat || !sender) return undefined;
    return [chat, sender, key.id].map(escapeIdPart).join('_');
};
exports.getMessageSecretKeyId = getMessageSecretKeyId;

const copySecret = (bytes) => {
    const copy = Buffer.allocUnsafeSlow(bytes.length);
    copy.set(bytes);
    return copy;
};
const sameBytes = (a, b) => {
    if (a.length !== b.length)
        return false;
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i])
            return false;
    }
    return true;
};
class MessageSecretStore {
    constructor(keys, getMeId, logger, lidMapping) {
        this.keys = keys;
        this.getMeId = getMeId;
        this.logger = logger;
        this.lidMapping = lidMapping;
        this.recent = makeBoundedLRU(RECENT_SECRETS_SIZE);
        this.pending = new Map();
        this.inFlight = new Map();
        this.failedDeletes = new Set();
        this.deletes = 0;
        this.flushScheduled = false;
        this.retryDelayMs = RETRY_MIN_MS;
        this.closed = false;
        this.runDetached = AsyncLocalStorage.snapshot();
        this.writes = Promise.resolve();
        this.chatDeletes = new Map();
        this.chatDeleteRun = undefined;
    }
    remember(key, message, timestampS, ephemeralS = getEphemeralExpiration(message)) {
        try {
            if (!key.remoteJid || (0, WABinary_1.isJidNewsletter)(key.remoteJid)) return;
            const secret = (0, message_addon_1.getMessageSecret)(message);
            if (secret?.length !== 32) return;
            const id = getMessageSecretKeyId(key, this.getMeId());
            if (!id) return;
            const existing = this.recent.get(id) ?? this.pending.get(id) ?? this.inFlight.get(id);
            const sameSecret = !!existing && sameBytes(existing.secret, secret);
            const record = { secret: sameSecret ? existing.secret : copySecret(secret) };
            const ts = timestampS || (sameSecret ? existing.timestampS : undefined);
            if (ts) record.timestampS = ts;
            const expiresAtS = getExpiry(key, ts, ephemeralS) || (sameSecret ? existing.expiresAtS : undefined);
            if (expiresAtS) record.expiresAtS = expiresAtS;
            if (sameSecret && existing.timestampS === record.timestampS && existing.expiresAtS === record.expiresAtS) return;
            this.failedDeletes.delete(id);
            this.recent.set(id, record);
            this.pending.set(id, record);
            this.scheduleFlush();
        }
        catch (err) {
            this.logger?.warn({ err, key }, 'failed to queue message secret');
        }
    }
    rememberMessages(messages) {
        for (const msg of messages) {
            const ts = msg.messageTimestamp ? (0, generics_1.toNumber)(msg.messageTimestamp) : undefined;
            this.remember(msg.key, msg.message, ts || undefined, msg.ephemeralDuration || getEphemeralExpiration(msg.message));
        }
    }
    async get(key) {
        try {
            const id = getMessageSecretKeyId(key, this.getMeId());
            if (!id) return undefined;
            if (this.failedDeletes.has(id)) return undefined;
            let record = this.recent.get(id) ?? this.pending.get(id) ?? this.inFlight.get(id);
            if (!record) {
                const deletes = this.deletes;
                const { [id]: stored } = await this.keys.get('message-secret', [id]);
                record = this.recent.get(id) ?? this.pending.get(id);
                if (!record && deletes === this.deletes && stored) {
                    const secret = (0, message_addon_1.toMessageSecretBytes)(stored.secret);
                    if ((secret === null || secret === void 0 ? void 0 : secret.length) !== 32)
                        return undefined;
                    record = { ...stored, secret: copySecret(secret) };
                    this.recent.set(id, record);
                }
                if (!record) return undefined;
            }
            if (record.expiresAtS && record.expiresAtS <= (0, generics_1.unixTimestampSeconds)()) {
                this.drop([id]);
                return undefined;
            }
            const secret = (0, message_addon_1.toMessageSecretBytes)(record.secret);
            return secret?.length === 32 ? { messageSecret: secret, timestampS: record.timestampS } : undefined;
        }
        catch (err) {
            this.logger?.warn({ err, key }, 'failed to read stored message secret');
            return undefined;
        }
    }
    flush() {
        return this.serial(async () => {
            if (this.failedDeletes.size) {
                try {
                    await this.deleteNow([...this.failedDeletes]);
                }
                catch (err) {
                    this.logger?.warn({ err }, 'failed to retry message secret deletes');
                }
            }
            const failed = new Map();
            const attempted = new Map();
            try {
                while (this.pending.size) {
                    const entries = [...this.pending];
                    this.pending = new Map();
                    for (const [id, record] of entries) {
                        this.inFlight.set(id, record);
                        attempted.set(id, record);
                    }
                    for (let i = 0; i < entries.length; i += WRITE_CHUNK_SIZE) {
                        const slice = entries.slice(i, i + WRITE_CHUNK_SIZE);
                        if (!(await this.write(slice))) slice.forEach(([id, record]) => failed.set(id, record));
                    }
                }
                for (const [id, record] of failed) {
                    if (attempted.get(id) === record && !this.pending.has(id)) this.pending.set(id, record);
                }
            }
            finally {
                this.inFlight.clear();
            }
            if (this.pending.size || this.failedDeletes.size) {
                this.scheduleRetry();
            }
            else {
                clearTimeout(this.retryTimer);
                this.retryTimer = undefined;
                this.retryDelayMs = RETRY_MIN_MS;
            }
        });
    }
    async write(records) {
        try {
            await this.keys.set({ 'message-secret': Object.fromEntries(records) });
            return true;
        }
        catch (err) {
            this.logger?.warn({ err, count: records.length }, 'failed to store message secrets');
            return false;
        }
    }
    close() {
        this.closed = true;
        clearTimeout(this.retryTimer);
        this.retryTimer = undefined;
    }
    forget(keys) {
        return this.runDetached(() => this.serial(async () => {
            try {
                const ids = new Set();
                for (const key of keys) {
                    for (const id of await this.idsOf(key)) ids.add(id);
                }
                await this.deleteNow([...ids]);
            }
            catch (err) {
                this.logger?.warn({ err }, 'failed to delete message secrets');
            }
        }));
    }
    forgetChat(jid, untilS) {
        return this.runDetached(async () => {
            try {
                for (const chat of await this.forms(jid)) {
                    const prefix = `${escapeIdPart(chat)}_`;
                    const queued = this.chatDeletes.get(prefix);
                    const whole = !untilS || (this.chatDeletes.has(prefix) && queued === undefined);
                    this.chatDeletes.set(prefix, whole ? undefined : Math.max(queued ?? 0, untilS));
                }
            }
            catch (err) {
                this.logger?.warn({ err, jid }, 'failed to queue message secret delete of chat');
            }
            this.chatDeleteRun ??= this.serial(() => this.deleteQueuedChats());
            return this.chatDeleteRun;
        });
    }
    applySyncAction({ syncAction, index, operation }) {
        if (operation === WAProto_1.proto.SyncdMutation.SyncdOperation.REMOVE) {
            return Promise.resolve();
        }
        const action = syncAction?.value;
        const [type, jid, msgId, fromMe, participant] = index;
        if (!jid) return Promise.resolve();
        if (action?.deleteMessageForMeAction || type === 'deleteMessageForMe') {
            if (!msgId) return Promise.resolve();
            return this.forget([{
                    remoteJid: jid,
                    id: msgId,
                    fromMe: fromMe === '1',
                    participant: participant && participant !== '0' ? participant : undefined
                }]);
        }
        const range = action?.clearChatAction?.messageRange ?? action?.deleteChatAction?.messageRange;
        if (action?.clearChatAction || type === 'clearChat' || action?.deleteChatAction || type === 'deleteChat') {
            if (type === 'clearChat' && msgId === '0') return Promise.resolve();
            const bound = range?.lastMessageTimestamp || range?.lastSystemMessageTimestamp;
            const until = bound ? (0, generics_1.toNumber)(bound) : undefined;
            return this.forgetChat(jid, until || undefined);
        }
        return Promise.resolve();
    }
    async deleteQueuedChats() {
        const queued = this.chatDeletes;
        this.chatDeletes = new Map();
        this.chatDeleteRun = undefined;
        try {
            const chatOf = (id) => id.slice(0, id.indexOf('_') + 1);
            const ids = await this.findIds(id => queued.has(chatOf(id)));
            const bounded = ids.filter(id => queued.get(chatOf(id)) !== undefined);
            const records = bounded.length ? await this.read(bounded) : {};
            await this.deleteNow(ids.filter(id => {
                const untilS = queued.get(chatOf(id));
                const ts = records[id]?.timestampS;
                return untilS === undefined || !ts || ts <= untilS;
            }));
        }
        catch (err) {
            this.logger?.warn({ err, chats: queued.size }, 'failed to delete message secrets of chats');
        }
    }
    async idsOf(key) {
        if (!key.id || !key.remoteJid) return [];
        const chats = await this.forms(key.remoteJid);
        const isGroup = (0, WABinary_1.isJidGroup)(key.remoteJid);
        if (isGroup && !key.fromMe && !key.participant) {
            const suffix = `_${escapeIdPart(key.id)}`;
            const prefixes = chats.map(chat => `${escapeIdPart(chat)}_`);
            return this.findIds(id => id.endsWith(suffix) && prefixes.some(p => id.startsWith(p)));
        }
        const meId = this.getMeId();
        const senders = key.fromMe ? [meId] : await this.forms(key.participant || key.remoteJid);
        const ids = [];
        for (const chat of chats) {
            for (const sender of senders) {
                if (!isGroup && !key.fromMe && chat !== sender) continue;
                const id = getMessageSecretKeyId({ remoteJid: chat, participant: sender, fromMe: key.fromMe, id: key.id }, meId);
                if (id) ids.push(id);
            }
        }
        return ids;
    }
    async forms(jid) {
        const plain = toPlainJid(jid);
        if (!plain) return [];
        let alt;
        try {
            if ((0, WABinary_1.isLidUser)(plain)) alt = await this.lidMapping?.getPNForLID(plain);
            else if ((0, WABinary_1.isPnUser)(plain)) alt = await this.lidMapping?.getLIDForPN(plain);
        }
        catch (err) {
            this.logger?.debug({ err, jid }, 'LID/PN lookup for message secret delete failed');
        }
        const altPlain = alt ? toPlainJid(alt) : '';
        return altPlain && altPlain !== plain ? [plain, altPlain] : [plain];
    }
    async findIds(match) {
        const ids = new Set();
        for (const id of this.recent.keys()) if (match(id)) ids.add(id);
        for (const id of this.pending.keys()) if (match(id)) ids.add(id);
        if (this.keys.listIds) {
            for await (const id of this.keys.listIds('message-secret')) if (match(id)) ids.add(id);
        }
        else {
            this.logger?.debug('key store has no listIds, only message secrets in memory are deleted');
        }
        return [...ids];
    }
    async read(ids) {
        const out = {};
        for (let i = 0; i < ids.length; i += WRITE_CHUNK_SIZE) {
            const chunk = ids.slice(i, i + WRITE_CHUNK_SIZE);
            const stored = await this.keys.get('message-secret', chunk);
            for (const id of chunk) out[id] = this.pending.get(id) ?? stored[id] ?? this.recent.get(id);
        }
        return out;
    }
    async deleteNow(ids) {
        if (!ids.length) return;
        this.deletes++;
        for (const id of ids) {
            this.recent.delete(id);
            this.pending.delete(id);
            this.inFlight.delete(id);
            this.failedDeletes.delete(id);
        }
        for (let i = 0; i < ids.length; i += WRITE_CHUNK_SIZE) {
            const chunk = Object.fromEntries(ids.slice(i, i + WRITE_CHUNK_SIZE).map(id => [id, null]));
            try {
                await this.keys.set({ 'message-secret': chunk });
            }
            catch (err) {
                for (const id of ids.slice(i)) {
                    if (!this.recent.has(id) && !this.pending.has(id)) this.failedDeletes.add(id);
                }
                this.scheduleRetry();
                throw err;
            }
        }
        this.logger?.debug({ count: ids.length }, 'deleted message secrets');
    }
    drop(ids) {
        this.deletes++;
        for (const id of ids) {
            this.recent.delete(id);
            this.pending.delete(id);
            this.inFlight.delete(id);
        }
        void this.runDetached(() => this.serial(() => this.deleteNow(ids.filter(id => !this.recent.has(id) && !this.pending.has(id))).catch(err => {
            this.logger?.warn({ err }, 'failed to delete expired message secrets');
        })));
    }
    serial(task) {
        const run = this.writes.then(task, task);
        this.writes = run.then(() => undefined, () => undefined);
        return run;
    }
    scheduleRetry() {
        if (this.closed || this.retryTimer) return;
        const delay = this.retryDelayMs;
        this.retryDelayMs = Math.min(delay * 2, RETRY_MAX_MS);
        this.retryTimer = setTimeout(() => {
            this.runDetached(() => {
                this.retryTimer = undefined;
                void this.flush();
            });
        }, delay);
        this.retryTimer.unref?.();
    }
    scheduleFlush() {
        if (this.flushScheduled) return;
        this.flushScheduled = true;
        setImmediate(() => this.runDetached(() => {
            this.flushScheduled = false;
            void this.flush();
        }));
    }
}
exports.MessageSecretStore = MessageSecretStore;
