"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jidTools = exports.healthSnapshot = exports.createTimerScheduler = exports.staggeredBroadcast = exports.broadcast = exports.presencePulse = void 0;
const WABinary_1 = require("../WABinary");

const presencePulse = async (sock, jid, { typingMs = 2000, type = 'composing' } = {}) => {
    try {
        await sock.sendPresenceUpdate(type, jid);
        if (typingMs > 0) await new Promise(r => setTimeout(r, typingMs));
        await sock.sendPresenceUpdate('paused', jid);
    } catch { }
};
exports.presencePulse = presencePulse;

const staggeredBroadcast = async (sock, jids, content, { delayMs = 1500, onProgress, options } = {}) => {
    const results = [];
    const list = jids || [];
    for (let i = 0; i < list.length; i++) {
        const jid = list[i];
        try {
            const r = await sock.sendMessage(jid, content, options);
            results.push({ jid, ok: true, id: r?.key?.id });
        } catch (e) {
            results.push({ jid, ok: false, error: String(e?.message || e) });
        }
        if (onProgress) { try { onProgress(i + 1, list.length); } catch { } }
        if (i < list.length - 1 && delayMs > 0) await new Promise(r => setTimeout(r, delayMs));
    }
    return results;
};
exports.staggeredBroadcast = staggeredBroadcast;
exports.broadcast = staggeredBroadcast;

const createTimerScheduler = (sock, { onError } = {}) => {
    const jobs = new Map();
    let seq = 0;
    return {
        schedule(jid, content, at, options = {}) {
            const id = options.id || `job_${Date.now()}_${++seq}`;
            const delay = Math.max(0, (at instanceof Date ? at.getTime() : +at) - Date.now());
            const timer = setTimeout(async () => {
                jobs.delete(id);
                try { await sock.sendMessage(jid, content, options); }
                catch (e) { try { onError?.(e, { id, jid }); } catch { } }
            }, delay);
            if (typeof timer.unref === 'function') timer.unref();
            jobs.set(id, { timer, jid, at });
            return id;
        },
        cancel(id) {
            const j = jobs.get(id);
            if (!j) return false;
            clearTimeout(j.timer);
            jobs.delete(id);
            return true;
        },
        list() { return [...jobs.entries()].map(([id, j]) => ({ id, jid: j.jid, at: j.at })); },
        clearAll() {
            for (const { timer } of jobs.values()) clearTimeout(timer);
            jobs.clear();
        }
    };
};
exports.createTimerScheduler = createTimerScheduler;

const healthSnapshot = (sock) => ({
    user: sock?.user || sock?.authState?.creds?.me || null,
    me: sock?.authState?.creds?.me?.id || sock?.user?.id || null,
    ws: typeof sock?.ws?.readyState !== 'undefined' ? sock.ws.readyState : null,
    lastPing: sock?.lastPing || null,
    timestamp: Date.now()
});
exports.healthSnapshot = healthSnapshot;

const jidTools = {
    toUser: (jid) => (WABinary_1.jidNormalizedUser ? WABinary_1.jidNormalizedUser(jid) : jid),
    isGroup: (jid) => (WABinary_1.isJidGroup ? WABinary_1.isJidGroup(jid) : String(jid || '').endsWith('@g.us')),
    isStatus: (jid) => jid === 'status@broadcast' || (WABinary_1.isJidBroadcast ? WABinary_1.isJidBroadcast(jid) : false),
    phoneOf: (jid) => String(jid || '').split('@')[0].split(':')[0],
    lidGuess: (pn) => `${String(pn).replace(/\D/g, '')}@lid`
};
exports.jidTools = jidTools;
