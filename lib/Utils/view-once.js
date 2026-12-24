"use strict";




















Object.defineProperty(exports, "__esModule", { value: true });
const { normalizeMessageContent, downloadMediaMessage } = require('./messages');

const MEDIA_FIELDS = [
    { field: 'imageMessage', type: 'image' },
    { field: 'videoMessage', type: 'video' },
    { field: 'ptvMessage', type: 'ptv' },
    { field: 'audioMessage', type: 'audio' }
];
const pickMedia = (content) => {
    if (!content) return null;
    for (const { field, type } of MEDIA_FIELDS) {
        const media = content[field];
        if (media) return { type, media, field };
    }
    return null;
};
const validMediaKey = (media) => {
    const k = media?.mediaKey;
    if (!k) return false;
    if (typeof k === 'string') return k.length > 0;
    return k.length > 0;
};
const hasMediaKeys = (media) => !!(media && (media.url || media.directPath || validMediaKey(media)));
const isViewOnceContent = (content) => {
    if (!content || typeof content !== 'object') return false;
    if (content.viewOnceMessage || content.viewOnceMessageV2 || content.viewOnceMessageV2Extension) return true;
    if (content.extendedTextMessage?.viewOnce === true) return true;
    const info = pickMedia(content);
    return !!(info && info.media.viewOnce === true);
};


const getViewOnceMedia = (content) => {
    if (!content) return null;
    const normalized = normalizeMessageContent(content);
    const info = pickMedia(normalized);
    if (!info) return null;
    if (!isViewOnceContent(content) && info.media.viewOnce !== true) return null;
    return info;
};


const viewOnceInfo = (raw) => {
    if (!raw) return null;
    const content = normalizeMessageContent(raw) || raw;
    const info = pickMedia(content);
    if (!info) return null;
    return {
        type: info.type,
        body: info.media,
        hasMedia: hasMediaKeys(info.media),
        mediaType: info.type,
        mimetype: info.media.mimetype || undefined,
        caption: info.media.caption || undefined
    };
};
const VIEW_ONCE_WRAPPERS = [
    { key: 'viewOnceMessageV2Extension', version: 'v2Extension' },
    { key: 'viewOnceMessageV2', version: 'v2' },
    { key: 'viewOnceMessage', version: 'v1' }
];
const contentOf = (input) => (input && typeof input === 'object' && 'message' in input && !('viewOnceMessage' in input) && !('imageMessage' in input) && !('videoMessage' in input) && !('audioMessage' in input) && !('extendedTextMessage' in input) && !('conversation' in input)) ? input.message : input;
const getViewOnceWrapper = (content) => {
    const raw = contentOf(content);
    if (!raw || typeof raw !== 'object') return null;
    for (const { key, version } of VIEW_ONCE_WRAPPERS) {
        if (raw[key]?.message) return { key, version, message: raw[key].message };
    }
    return null;
};
const isViewOnceMessage = (input) => isViewOnceContent(contentOf(input));
const getViewOnceInfo = (input) => {
    const raw = contentOf(input);
    if (!raw || typeof raw !== 'object') return null;
    const wrapper = getViewOnceWrapper(raw);
    const normalized = normalizeMessageContent(raw) || raw;
    const mediaInfo = pickMedia(normalized);
    const inlineMedia = !!(mediaInfo && mediaInfo.media.viewOnce === true);
    const inlineText = normalized.extendedTextMessage?.viewOnce === true;
    const isViewOnce = !!wrapper || inlineMedia || inlineText;
    if (!isViewOnce && !mediaInfo) return null;
    const textInfo = normalized.extendedTextMessage && inlineText ? normalized.extendedTextMessage : null;
    return {
        isViewOnce,
        version: wrapper ? wrapper.version : (isViewOnce ? 'inline' : null),
        wrapped: !!wrapper,
        inline: !wrapper && isViewOnce,
        wrapperKey: wrapper?.key || null,
        contentType: mediaInfo ? mediaInfo.field || Object.keys(normalized)[0] : (textInfo ? 'extendedTextMessage' : Object.keys(normalized)[0]),
        content: normalized,
        mediaType: mediaInfo?.type || (textInfo ? 'text' : null),
        media: mediaInfo?.media || textInfo || null,
        hasMedia: !!(mediaInfo && hasMediaKeys(mediaInfo.media)),
        hasMediaKey: !!(mediaInfo && validMediaKey(mediaInfo.media)),
        mimetype: mediaInfo?.media?.mimetype || textInfo?.mimetype || undefined,
        caption: mediaInfo?.media?.caption || textInfo?.text || undefined
    };
};
const unwrapMessageContent = (content) => normalizeMessageContent(content) || content;
const wrapViewOnceMessage = (content, options = {}) => {
    if (!content || typeof content !== 'object') return content;
    const version = options.version || 'inline';
    const normalized = normalizeMessageContent(content) || content;
    if (version === 'inline') {
        const clone = { ...normalized };
        const info = pickMedia(clone);
        if (info) clone[info.field] = { ...info.media, viewOnce: true };
        else if (clone.extendedTextMessage) clone.extendedTextMessage = { ...clone.extendedTextMessage, viewOnce: true };
        else return { viewOnceMessage: { message: normalized } };
        return clone;
    }
    const key = version === 'v2Extension' ? 'viewOnceMessageV2Extension' : version === 'v2' ? 'viewOnceMessageV2' : 'viewOnceMessage';
    return { [key]: { message: normalized } };
};
const clonePlain = (value) => {
    if (value instanceof Uint8Array) return Uint8Array.from(value);
    if (Array.isArray(value)) return value.map(clonePlain);
    if (value && typeof value === 'object') {
        const out = {};
        for (const k of Object.keys(value)) out[k] = clonePlain(value[k]);
        return out;
    }
    return value;
};
const STRIPPED_MEDIA_KEYS = ['mediaKey', 'fileSha256', 'fileEncSha256', 'directPath', 'url'];
const stripQuotedViewOnceMedia = (input) => {
    if (!input || typeof input !== 'object') return input;
    const isInfo = 'message' in input && ('key' in input || 'messageTimestamp' in input);
    const cloned = clonePlain(input);
    const target = isInfo ? cloned.message : cloned;
    const walk = (node) => {
        if (!node || typeof node !== 'object') return;
        const vo = node.viewOnceMessage || node.viewOnceMessageV2 || node.viewOnceMessageV2Extension;
        if (vo?.message) walk(vo.message);
        for (const { field } of MEDIA_FIELDS) {
            const media = node[field];
            if (media && (media.viewOnce === true || vo)) {
                for (const k of STRIPPED_MEDIA_KEYS) delete media[k];
            }
        }
        if (node.extendedTextMessage?.viewOnce === true) {
            const ctx = node.extendedTextMessage.contextInfo;
            if (ctx?.quotedMessage) walk(ctx.quotedMessage);
        }
    };
    if (target) walk(target);
    return cloned;
};
const getViewOnceType = (input) => {
    const attrs = input?.attrs || input;
    const v = attrs?.view_once || attrs?.viewOnce || null;
    return v === 'read' || v === 'write' ? v : null;
};
const isViewOnceUnavailableType = (type) => String(type || '').includes('view_once');
const shouldSkipPlaceholderResend = (type, options = {}) => {
    const t = String(type || '');
    if (/\b(bot|hosted)\b/.test(t) || t.includes('_bot') || t.includes('_hosted')) return true;
    if (isViewOnceUnavailableType(t)) return !options.placeholderResend;
    return false;
};
const buildViewOnceUnavailableMessage = (key, unavailableType) => ({
    key: { ...(key || {}), isViewOnce: true },
    messageTimestamp: Math.floor(Date.now() / 1000),
    messageStubParameters: ['VIEW_ONCE_UNAVAILABLE'],
    ...(unavailableType ? { viewOnceUnavailableType: String(unavailableType) } : {})
});
class PdoAliasMap {
    constructor(maxPairs = 1000) {
        this.maxPairs = Math.max(1, maxPairs | 0);
        this.map = new Map();
    }
    register(originalId, pdoId) {
        const a = originalId ? String(originalId) : '';
        const b = pdoId ? String(pdoId) : '';
        if (!a || !b || a === b) return;
        this.map.set(a, b);
        this.map.set(b, a);
        while (this.map.size > this.maxPairs * 2) {
            const first = this.map.keys().next().value;
            if (first === undefined) break;
            const peer = this.map.get(first);
            this.map.delete(first);
            if (peer) this.map.delete(peer);
        }
    }
    get(id) { return id ? this.map.get(String(id)) : undefined; }
    has(id) { return id ? this.map.has(String(id)) : false; }
    delete(id) {
        const peer = this.get(id);
        if (peer) this.map.delete(peer);
        if (id) this.map.delete(String(id));
    }
    clear() { this.map.clear(); }
    get size() { return this.map.size; }
}
const createPdoAliasMap = (maxPairs) => new PdoAliasMap(maxPairs);
const aliasOf = (aliases, id) => {
    if (!aliases || !id) return null;
    try {
        if (typeof aliases.get === 'function') return aliases.get(String(id)) || null;
        if (aliases instanceof Map) return aliases.get(String(id)) || null;
    } catch {}
    return null;
};
const registerAlias = (aliases, a, b) => {
    if (!aliases || !a || !b) return;
    try {
        if (typeof aliases.register === 'function') aliases.register(a, b);
        else if (typeof aliases.set === 'function') { aliases.set(String(a), String(b)); aliases.set(String(b), String(a)); }
    } catch {}
};
const downloadBuffer = async (sock, message) =>
    downloadMediaMessage(message, 'buffer', {}, { logger: sock?.logger, reuploadRequest: sock?.updateMediaMessage });


const downloadableCopy = (message, info) => {
    const fieldByType = { image: 'imageMessage', video: 'videoMessage', ptv: 'ptvMessage', audio: 'audioMessage' };
    const field = fieldByType[info.type] || info.field;
    if (!field) return message;
    const media = { ...info.media };
    if (!('url' in media)) media.url = '';
    return { key: message?.key, message: { [field]: media } };
};
const downloadViewOnceMessage = async (sock, message) => {
    const info = getViewOnceMedia(message?.message);
    if (!info || !hasMediaKeys(info.media)) return null;
    try {
        const buffer = await downloadBuffer(sock, message);
        if (buffer?.length) return buffer;
    } catch {}
    try {
        const buffer = await downloadBuffer(sock, downloadableCopy(message, info));
        return buffer?.length ? buffer : null;
    } catch { return null; }
};







const readViewOnce = async (conn, quoted, options = {}) => {
    const store = options.store;
    const key = quoted?.key || options.key;
    const rawOf = (msg) => msg?.message || msg;
    let info = viewOnceInfo(rawOf(quoted));
    const aliases = options.pdoAliases;
    const fromStore = async () => {
        if (!store || !key?.id) return null;
        let found = null;
        try { found = store.loadMessage ? await store.loadMessage(key.remoteJid, key.id) : undefined; } catch {}
        const aliasId = aliasOf(aliases, key.id);
        if (!found && aliasId && store.loadMessage) { try { found = await store.loadMessage(key.remoteJid, aliasId); } catch {} }
        if (!found && store.loadMessageById) {
            try { found = await store.loadMessageById(key.id); } catch {}
            if (!found && aliasId) { try { found = await store.loadMessageById(aliasId); } catch {} }
        }
        return found ? viewOnceInfo(rawOf(found)) : null;
    };
    if (!info?.hasMedia) {
        const stored = await fromStore();
        if (stored?.hasMedia) info = stored;
    }
    if (!info?.hasMedia && key?.id && typeof conn?.requestPlaceholderResend === 'function') {
        const requestId = await conn.requestPlaceholderResend({
            remoteJid: key.remoteJid,
            id: key.id,
            fromMe: !!key.fromMe,
            ...(key.participant ? { participant: key.participant } : {})
        }).catch(() => null);
        if (requestId && requestId !== 'RESOLVED') registerAlias(aliases, key.id, String(requestId));
        if (requestId !== 'RESOLVED') {
            const timeoutMs = options.timeoutMs ?? (options.tries && options.intervalMs ? options.tries * options.intervalMs : 30000);
            info = await new Promise((resolve) => {
                let settled = false;
                const done = (v) => { if (!settled) { settled = true; cleanup(); resolve(v); } };
                const cleanup = () => {
                    clearTimeout(timer);
                    clearInterval(pollTimer);
                    try { conn.ev?.off?.('messages.upsert', onEvent); conn.ev?.off?.('messages.update', onEvent); } catch {}
                };
                const checkMessage = async (msg) => {
                    if (!msg) return;
                    const ids = [msg.key?.id, ...((msg.messageStubParameters) || [])].filter(Boolean).map(String);
                    const wanted = [key.id, requestId ? String(requestId) : null, aliasOf(aliases, key.id), aliasOf(aliases, requestId)].filter(Boolean).map(String);
                    const stubPdo = ids.find(x => x.startsWith('3EB0'));
                    if (stubPdo && msg.key?.id && wanted.includes(String(msg.key.id))) registerAlias(aliases, key.id, stubPdo);
                    if (ids.some(x => wanted.includes(x))) {
                        const cand = viewOnceInfo(rawOf(msg));
                        if (cand?.hasMedia) done(cand);
                    }
                };
                const onEvent = async (data) => {
                    const msgs = data?.messages || (data?.updates ? data.updates.map(u => u.key ? { key: u.key, messageStubParameters: u.messageStubParameters, message: u.message } : null).filter(Boolean) : []);
                    for (const m of msgs) await checkMessage(m);
                    const stored = await fromStore();
                    if (stored?.hasMedia) done(stored);
                    else if (requestId && store?.loadMessageById) {
                        try {
                            const byRequest = await store.loadMessageById(requestId);
                            const cand = byRequest ? viewOnceInfo(rawOf(byRequest)) : null;
                            if (cand?.hasMedia) done(cand);
                        } catch {}
                    }
                };
                const pollTimer = setInterval(async () => {
                    const stored = await fromStore();
                    if (stored?.hasMedia) done(stored);
                }, 700);
                const timer = setTimeout(() => done(info), Math.max(1, timeoutMs));
                try { conn.ev?.on?.('messages.upsert', onEvent); conn.ev?.on?.('messages.update', onEvent); } catch {}
            });
        } else {
            const stored = await fromStore();
            if (stored?.hasMedia) info = stored;
        }
    }
    if (!info) return null;
    const voMeta = getViewOnceInfo(rawOf(quoted));
    const result = { ...info, isViewOnce: voMeta?.isViewOnce ?? true, version: voMeta?.version, wrapped: voMeta?.wrapped, inline: voMeta?.inline, message: quoted?.message ? quoted : undefined };
    if (!info.hasMedia) return { ...result, buffer: null };
    const MEDIA_FIELD_BY_TYPE = { image: 'imageMessage', video: 'videoMessage', ptv: 'ptvMessage', audio: 'audioMessage' };
    const downloadBody = { ...info.body };
    if (!('url' in downloadBody)) downloadBody.url = '';
    const buffer = await downloadMediaMessage({ key: key || quoted?.key, message: { [MEDIA_FIELD_BY_TYPE[info.type] || 'imageMessage']: downloadBody } }, 'buffer', options.downloadOptions || {}, {
        logger: options.logger,
        reuploadRequest: conn?.updateMediaMessage
    });
    return { ...result, buffer };
};











const MAX_COPIES_PER_SENDER = 10;
const senderOf = (message) => String(message.key?.participant || message.key?.remoteJid || '').split(':')[0] || '';
const numericCore = (jid) => (String(jid || '').split('@')[0]?.split(':')[0]?.replace(/\D/g, '') || '');
const handleViewOnce = (sock, options = {}) => {
    const { onViewOnce, onError, senderCopyWindowMs = 300000, senderCopyWaitMs = 5000, senderCopyCacheMs = 86400000, includeOwn = false } = options;
    if (typeof onViewOnce !== 'function') throw new Error('handleViewOnce requires options.onViewOnce callback');
    const copies = new Map();
    const pending = [];
    let stopped = false;
    let seqCounter = 0;
    const pruneCopies = (sender) => {
        const list = copies.get(sender);
        if (!list) return;
        const kept = list.filter(c => Date.now() - c.ts < senderCopyCacheMs);
        if (kept.length) copies.set(sender, kept); else copies.delete(sender);
    };
    const byNewest = (a, b) => (b.ts - a.ts) || (b.seq - a.seq);
    const eqBytes = (a, b) => {
        if (!a || !b) return false;
        if (a instanceof Uint8Array && b instanceof Uint8Array) {
            if (a.length !== b.length) return false;
            for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
            return true;
        }
        return String(a) === String(b);
    };
    const mediaOfCopy = (copy) => pickMedia(normalizeMessageContent(copy?.message?.message))?.media;
    const scoreCopy = (targetMedia, copy) => {
        const media = mediaOfCopy(copy);
        if (!media) return 0;
        let score = 0;
        if (eqBytes(targetMedia?.mediaKey, media.mediaKey)) score += 100;
        if (eqBytes(targetMedia?.fileSha256, media.fileSha256)) score += 90;
        if (eqBytes(targetMedia?.fileEncSha256, media.fileEncSha256)) score += 80;
        if (targetMedia?.caption && media.caption && targetMedia.caption === media.caption) score += 10;
        if (targetMedia?.mimetype && media.mimetype && targetMedia.mimetype === media.mimetype) score += 5;
        if (targetMedia?.fileLength != null && media.fileLength != null && String(targetMedia.fileLength) === String(media.fileLength)) score += 5;
        return score;
    };
    const findCopy = (sender, type, targetMedia) => {
        pruneCopies(sender);
        const list = (copies.get(sender) || []).filter(c => Date.now() - c.ts < senderCopyWindowMs && c.type === type);
        if (!list.length) return null;
        const scored = list.map(c => ({ ...c, _score: targetMedia ? scoreCopy(targetMedia, c) : 0 })).sort((a, b) => (b._score - a._score) || byNewest(a, b));
        return scored[0] || null;
    };
    const lookupCopy = (senderJid, type) => {
        const key = String(senderJid || '').split(':')[0] || '';
        const candidates = [];
        const collect = (k) => { pruneCopies(k); candidates.push(...(copies.get(k) || [])); };
        if (copies.has(key)) collect(key);
        if (!candidates.length) {
            const core = numericCore(senderJid);
            if (core) for (const k of copies.keys()) if (numericCore(k) === core) collect(k);
        }
        if (!candidates.length) return null;
        const sorted = candidates.sort(byNewest);
        return (type ? sorted.find(c => c.type === type) : sorted[0]) || sorted[0] || null;
    };
    const deliver = async (message, info, buffer, via) => {
        await onViewOnce({
            key: message.key,
            chatJid: message.key?.remoteJid || '',
            sender: senderOf(message),
            type: info.type,
            buffer,
            mimetype: info.media.mimetype || undefined,
            caption: info.media.caption || undefined,
            message,
            via
        });
    };
    const trySenderCopy = async (item) => {
        const copy = findCopy(item.sender, item.info.type, item.info.media);
        if (!copy) return false;
        try {
            const buffer = copy.buffer?.length ? copy.buffer : await downloadBuffer(sock, copy.message);
            if (!buffer?.length) return false;
            copy.buffer = buffer;
            await deliver(item.message, item.info, buffer, 'sender-copy');
            return true;
        } catch { return false; }
    };
    const expirePending = () => {
        const now = Date.now();
        for (let i = pending.length - 1; i >= 0; i--) {
            const item = pending[i];
            if (item && item.expires <= now) {
                pending.splice(i, 1);
                onError?.(new Error('View-once media arrived without keys and no sender copy was found'), item.message);
            }
        }
    };
    const expiryTimer = setInterval(expirePending, 1000);
    if (typeof expiryTimer.unref === 'function') expiryTimer.unref();
    const onUpsert = async ({ messages }) => {
        if (stopped) return;
        for (const message of messages || []) {
            try {
                if (!message.message) continue;
                if (!includeOwn && message.key?.fromMe) continue;
                const sender = senderOf(message);
                const info = getViewOnceMedia(message.message);
                if (!info) {
                    const plain = pickMedia(normalizeMessageContent(message.message));
                    if (plain && hasMediaKeys(plain.media)) {
                        const list = copies.get(sender) || [];
                        list.push({ ts: Date.now(), seq: ++seqCounter, type: plain.type, message });
                        while (list.length > MAX_COPIES_PER_SENDER) list.shift();
                        copies.set(sender, list);
                        for (let i = pending.length - 1; i >= 0; i--) {
                            const item = pending[i];
                            if (item && item.sender === sender && await trySenderCopy(item)) pending.splice(i, 1);
                        }
                    }
                    continue;
                }
                if (hasMediaKeys(info.media)) {
                    const buffer = await downloadViewOnceMessage(sock, message);
                    if (buffer) { await deliver(message, info, buffer, 'direct'); continue; }
                }
                const item = { message, info, sender, expires: Date.now() + senderCopyWaitMs };
                if (!(await trySenderCopy(item))) pending.push(item);
            } catch (err) { onError?.(err instanceof Error ? err : new Error(String(err)), message); }
        }
    };
    sock.ev.on('messages.upsert', onUpsert);
    return {
        stop: () => {
            stopped = true;
            clearInterval(expiryTimer);
            try { sock.ev.off('messages.upsert', onUpsert); } catch {}
            pending.length = 0;
            copies.clear();
        },
        getSenderCopy: (senderJid, type) => {
            const copy = lookupCopy(senderJid, type);
            if (!copy) return null;
            return { message: copy.message, type: copy.type, ts: copy.ts, buffer: copy.buffer };
        },
        downloadSenderCopy: async (senderJid, type) => {
            const copy = lookupCopy(senderJid, type);
            if (!copy) return null;
            try {
                const buffer = copy.buffer?.length ? copy.buffer : await downloadBuffer(sock, copy.message);
                if (!buffer?.length) return null;
                copy.buffer = buffer;
                const media = pickMedia(normalizeMessageContent(copy.message.message))?.media;
                return { buffer, type: copy.type, mimetype: media?.mimetype || undefined, message: copy.message };
            } catch { return null; }
        }
    };
};

exports.getViewOnceMedia = getViewOnceMedia;
exports.extractViewOnceMedia = getViewOnceMedia;
exports.downloadViewOnceMessage = downloadViewOnceMessage;
exports.viewOnceInfo = viewOnceInfo;
exports.isViewOnceContent = isViewOnceContent;
exports.readViewOnce = readViewOnce;
exports.handleViewOnce = handleViewOnce;
exports.isViewOnceMessage = isViewOnceMessage;
exports.getViewOnceInfo = getViewOnceInfo;
exports.getViewOnceWrapper = getViewOnceWrapper;
exports.unwrapMessageContent = unwrapMessageContent;
exports.wrapViewOnceMessage = wrapViewOnceMessage;
exports.stripQuotedViewOnceMedia = stripQuotedViewOnceMedia;
exports.getViewOnceType = getViewOnceType;
exports.isViewOnceUnavailableType = isViewOnceUnavailableType;
exports.shouldSkipPlaceholderResend = shouldSkipPlaceholderResend;
exports.buildViewOnceUnavailableMessage = buildViewOnceUnavailableMessage;
exports.PdoAliasMap = PdoAliasMap;
exports.createPdoAliasMap = createPdoAliasMap;
exports.hasUsableMediaKeys = hasMediaKeys;
