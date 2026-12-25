"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachGuardian = attachGuardian;
const Utils_1 = require("../Utils");
const WABinary_1 = require("../WABinary");

/*
 * Account Guardian socket attach (see lib/Utils/account-guardian.js).
 * Enabled via config.guardian (true | preset name | options object).
 * Wraps sendMessage/group ops with rate limits, Gaussian delays,
 * typing presence, warm-up budgets and risk auto-pause; watches
 * connection health (401/403/463), reply ratios and deaf sessions.
 * Exposed as sock.guardian and sock.antiban (ecosystem alias).
 */

const sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));

const extractText = (content) => {
    if (!content || typeof content !== 'object') return '';
    return [
        content.text, content.conversation,
        content.imageMessage?.caption, content.videoMessage?.caption, content.documentMessage?.caption,
        content.extendedTextMessage?.text
    ].find((t) => typeof t === 'string') || '';
};

function attachGuardian(sock, config = {}) {
    const cfg = Utils_1.resolveGuardianConfig(config.guardian);
    if (!cfg) return {};
    const logger = config.logger || sock.logger;
    const keys = sock.authState?.keys;
    const store = keys ? {
        load: async () => {
            const got = await keys.get('account-guardian', ['state']);
            return got?.state || null;
        },
        save: async (state) => { await keys.set({ 'account-guardian': { state } }); }
    } : null;
    const queryTimelock = typeof sock.fetchAccountReachoutTimelock === 'function'
        ? async () => {
            try {
                const r = await sock.fetchAccountReachoutTimelock();
                const until = r?.timelock_until_timestamp ?? r?.lockedUntil ?? r?.until ?? r?.timelockUntil;
                if (until == null) return null;
                const n = Number(until);
                return n > 0 ? (n < 1e12 ? n * 1000 : n) : null;
            } catch { return null; }
        }
        : null;

    const engine = Utils_1.createGuardian(cfg, { logger, store, queryTimelock });
    engine.on('health.change', (h) => { try { sock.ev.emit('account.health', h); } catch { } });
    engine.on('paused', (p) => { try { sock.ev.emit('guardian.paused', p); } catch { } });
    engine.on('resumed', (p) => { try { sock.ev.emit('guardian.resumed', p); } catch { } });

    let lastActivityAt = Date.now();
    let connectedOpen = false;
    const touchActivity = () => { lastActivityAt = Date.now(); };

    const origSendMessage = sock.sendMessage.bind(sock);
    sock.sendMessage = async (jid, content, options) => {
        const text = extractText(content);
        const decision = await engine.beforeSend(jid, text);
        const humanTyping = cfg.humanTyping !== false &&
            typeof sock.sendPresenceUpdate === 'function' &&
            !jid.endsWith('@newsletter') && jid !== 'status@broadcast';
        if (decision.delayMs > 0) await sleep(decision.delayMs);
        if (humanTyping && decision.typingMs > 0) {
            try { await sock.sendPresenceUpdate('composing', jid); } catch { }
            await sleep(decision.typingMs);
            try { await sock.sendPresenceUpdate('paused', jid); } catch { }
        }
        touchActivity();
        try {
            const res = await origSendMessage(jid, content, options);
            engine.recordSuccess(jid, text);
            touchActivity();
            return res;
        } catch (err) {
            engine.recordFailure(jid, err);
            throw err;
        }
    };

    if (typeof sock.groupParticipantsUpdate === 'function') {
        const orig = sock.groupParticipantsUpdate.bind(sock);
        sock.groupParticipantsUpdate = async (jid, participants, action) => {
            if (action === 'add' || action === 'remove') {
                engine.checkGroupOp(action, Array.isArray(participants) ? participants.length : 1);
            }
            const res = await orig(jid, participants, action);
            if (action === 'add' || action === 'remove') {
                engine.recordGroupOp(action, Array.isArray(participants) ? participants.length : 1);
            }
            return res;
        };
    }
    if (typeof sock.groupCreate === 'function') {
        const orig = sock.groupCreate.bind(sock);
        sock.groupCreate = async (...args) => {
            engine.checkGroupOp('create', 1);
            const res = await orig(...args);
            engine.recordGroupOp('create', 1);
            return res;
        };
    }
    if (typeof sock.groupInviteCode === 'function') {
        const orig = sock.groupInviteCode.bind(sock);
        sock.groupInviteCode = async (...args) => {
            engine.checkGroupOp('invite', 1);
            const res = await orig(...args);
            engine.recordGroupOp('invite', 1);
            return res;
        };
    }

    sock.ev.on('connection.update', (update) => {
        touchActivity();
        if (!update) return;
        if (update.connection === 'open') {
            connectedOpen = true;
            engine.startReconnectThrottle();
        }
        else if (update.connection === 'close') {
            connectedOpen = false;
            const code = update.lastDisconnect?.error?.output?.statusCode ?? update.lastDisconnect?.error?.status;
            engine.recordDisconnect(code);
        }
    });
    sock.ev.on('messages.upsert', (upsert) => {
        touchActivity();
        if (!upsert?.messages) return;
        for (const msg of upsert.messages) {
            if (!msg?.key || msg.key.fromMe) continue;
            engine.recordInbound(msg.key.participant || msg.key.remoteJid);
        }
    });
    sock.ev.on('messages.update', touchActivity);
    sock.ev.on('presence.update', touchActivity);

    let deafTimer = null;
    if (cfg.deafDetector) {
        deafTimer = setInterval(() => {
            if (!connectedOpen) return;
            if (Date.now() - lastActivityAt > (cfg.deafThresholdMs || 180000)) {
                logger?.warn?.({ idleMs: Date.now() - lastActivityAt }, 'guardian: deaf session detected (no inbound activity); forcing reconnect');
                try { sock.end?.(); } catch { }
                lastActivityAt = Date.now(); // avoid repeated end() calls while closing
            }
        }, cfg.deafCheckMs || 30000);
        if (typeof deafTimer.unref === 'function') deafTimer.unref();
    }

    const api = {
        engine,
        getStats: () => engine.getStats(),
        getHealth: () => engine.health(),
        pause: (reason) => engine.pause(reason),
        resume: () => engine.resume(),
        setPreset: (preset, overrides) => engine.reconfigure(preset, overrides),
        beforeSend: (jid, text) => engine.beforeSend(jid, text),
        recordInbound: (jid) => engine.recordInbound(jid),
        checkGroupOp: (op, count) => engine.checkGroupOp(op, count)
    };
    sock.guardian = api;
    sock.antiban = api;

    try {
        sock.registerSocketEndHandler?.(() => {
            if (deafTimer) clearInterval(deafTimer);
            engine.dispose().catch(() => { });
        });
    } catch { }

    logger?.info?.({ preset: cfg.preset || 'custom', maxPerMinute: cfg.maxPerMinute, warmupDays: cfg.warmupDays }, 'account guardian enabled');
    return api;
}
