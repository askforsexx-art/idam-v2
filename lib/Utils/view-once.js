"use strict";
// IDAM-Baileys — view-once media helpers.
// Ported from modded forks (MIT, credits preserved):
//  - Elaina-Baileys (rexxzyid/elaina-baileys) viewOnceInfo/readViewOnce design,
//    implemented EVENT-BASED (messages.upsert/messages.update correlation by
//    message id / PDO request id) instead of Elaina's fixed sleep-polling.
//  - toxic-baileys (xhclintohn/Baileys) getViewOnceMedia / downloadViewOnceMessage
//    / handleViewOnce sender-copy handler.
// Socket option: makeWASocket({ viewOnce: { placeholderResend, spoofAndroid } })
// (both default false = stock behaviour). Explicitly calling readViewOnce() /
// handleViewOnce() on YOUR OWN session's messages is the opt-in per call.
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
        if (media) return { type, media };
    }
    return null;
};
const hasMediaKeys = (media) => !!(media && (media.url || media.directPath || media.mediaKey));
const isViewOnceContent = (content) => {
    if (!content || typeof content !== 'object') return false;
    if (content.viewOnceMessage || content.viewOnceMessageV2 || content.viewOnceMessageV2Extension) return true;
    const info = pickMedia(content);
    return !!(info && info.media.viewOnce === true);
};
// toxic-baileys getViewOnceMedia
const getViewOnceMedia = (content) => {
    if (!content) return null;
    const normalized = normalizeMessageContent(content);
    const info = pickMedia(normalized);
    if (!info) return null;
    if (!isViewOnceContent(content) && info.media.viewOnce !== true) return null;
    return info;
};
// Elaina viewOnceInfo (type/body/hasMedia over the unwrapped content)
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
const downloadBuffer = async (sock, message) =>
    downloadMediaMessage(message, 'buffer', {}, { logger: sock?.logger, reuploadRequest: sock?.updateMediaMessage });
// toxic-baileys downloadViewOnceMessage
const downloadViewOnceMessage = async (sock, message) => {
    const info = getViewOnceMedia(message?.message);
    if (!info || !hasMediaKeys(info.media)) return null;
    try {
        const buffer = await downloadBuffer(sock, message);
        return buffer?.length ? buffer : null;
    } catch { return null; }
};

// Elaina/Bruno readViewOnce, event-based: if the media is not in the message
// or your store, it asks the phone to resend via PDO placeholder resend
// (conn.requestPlaceholderResend) and waits for the real upsert/update events.
const readViewOnce = async (conn, quoted, options = {}) => {
    const store = options.store;
    const key = quoted?.key || options.key;
    const rawOf = (msg) => msg?.message || msg;
    let info = viewOnceInfo(rawOf(quoted));
    const fromStore = async () => {
        if (!store || !key?.id) return null;
        let found = null;
        try { found = store.loadMessage ? await store.loadMessage(key.remoteJid, key.id) : undefined; } catch {}
        if (!found && store.loadMessageById) { try { found = await store.loadMessageById(key.id); } catch {} }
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
                    const ids = [msg.key?.id, ...((msg.messageStubParameters) || [])];
                    if (ids.includes(key.id) || (requestId && ids.includes(String(requestId)))) {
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
    const result = { ...info, message: quoted?.message ? quoted : undefined };
    if (!info.hasMedia) return { ...result, buffer: null };
    const MEDIA_FIELD_BY_TYPE = { image: 'imageMessage', video: 'videoMessage', ptv: 'ptvMessage', audio: 'audioMessage' };
    const buffer = await downloadMediaMessage({ key: key || quoted?.key, message: { [MEDIA_FIELD_BY_TYPE[info.type] || 'imageMessage']: info.body } }, 'buffer', options.downloadOptions || {}, {
        logger: options.logger,
        reuploadRequest: conn?.updateMediaMessage
    });
    return { ...result, buffer };
};

// toxic-baileys handleViewOnce: caches a sender's recent plain media copies;
// view-once messages that arrive WITH keys are delivered direct, ones without
// keys fall back to the newest same-type sender copy inside the window.
// NOTE: sender-copy matching is by sender + media type within the window —
// treat `via: 'sender-copy'` results as best-effort, not a guaranteed match.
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
    const findCopy = (sender, type) => {
        pruneCopies(sender);
        const list = (copies.get(sender) || []).filter(c => Date.now() - c.ts < senderCopyWindowMs);
        const sorted = [...list].sort(byNewest);
        return sorted.find(c => c.type === type) || sorted[0] || null;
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
        return (type ? sorted.find(c => c.type === type) : undefined) || sorted[0] || null;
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
        const copy = findCopy(item.sender, item.info.type);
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
