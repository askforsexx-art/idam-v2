"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createGuardian = exports.resolveGuardianConfig = exports.classifyGroupOpError = exports.GROUP_OP_ERRORS = exports.GUARDIAN_PRESETS = exports.GuardianError = exports.estimateTypingMs = exports.gaussianDelay = void 0;
const boom_1 = require("@hapi/boom");
const crypto_1 = require("crypto");

/*
 * Account Guardian — anti-ban reliability layer for IDAM sockets.
 *
 * Clean-room implementation of the mechanisms documented by the
 * baileys-antiban project (MIT, kobie3717) and the @mamzhandsome/baileys
 * AntiBan suite: preset rate limits, Gaussian inter-message delays,
 * new-number warm-up ramps, health/risk scoring with auto-pause,
 * reply-ratio enforcement, group-operation windows, reachout-timelock
 * (463) guarding, identical-content suppression and post-reconnect
 * throttling. Written for IDAM's attach pattern: the engine decides,
 * the socket layer (lib/Socket/account-guardian.js) applies delays,
 * presence and wrappers. Disabled unless config.guardian is set.
 */

const GUARDIAN_PRESETS = Object.freeze({
    conservative: Object.freeze({
        maxPerMinute: 5, maxPerHour: 100, maxPerDay: 800,
        minDelayMs: 2500, maxDelayMs: 7000, newChatDelayMs: 4000,
        maxIdenticalMessages: 3, identicalWindowMs: 3600000, burstAllowance: 3,
        warmupDays: 10, day1Limit: 15, growthFactor: 1.8, inactivityThresholdHours: 72,
        autoPauseAt: 'medium', groupMultiplier: 0.5
    }),
    moderate: Object.freeze({
        maxPerMinute: 10, maxPerHour: 300, maxPerDay: 1500,
        minDelayMs: 1500, maxDelayMs: 5000, newChatDelayMs: 3000,
        maxIdenticalMessages: 5, identicalWindowMs: 3600000, burstAllowance: 5,
        warmupDays: 7, day1Limit: 20, growthFactor: 1.8, inactivityThresholdHours: 72,
        autoPauseAt: 'high', groupMultiplier: 0.7
    }),
    aggressive: Object.freeze({
        maxPerMinute: 20, maxPerHour: 800, maxPerDay: 4000,
        minDelayMs: 800, maxDelayMs: 3000, newChatDelayMs: 2000,
        maxIdenticalMessages: 10, identicalWindowMs: 3600000, burstAllowance: 8,
        warmupDays: 4, day1Limit: 35, growthFactor: 2.0, inactivityThresholdHours: 48,
        autoPauseAt: 'high', groupMultiplier: 0.9
    }),
    'high-volume': Object.freeze({
        maxPerMinute: 40, maxPerHour: 1500, maxPerDay: 8000,
        minDelayMs: 400, maxDelayMs: 1800, newChatDelayMs: 1200,
        maxIdenticalMessages: 20, identicalWindowMs: 3600000, burstAllowance: 15,
        warmupDays: 3, day1Limit: 60, growthFactor: 2.5, inactivityThresholdHours: 24,
        autoPauseAt: 'high', groupMultiplier: 0.95
    })
});
exports.GUARDIAN_PRESETS = GUARDIAN_PRESETS;

const RISK_LEVELS = ['low', 'medium', 'high', 'critical'];

const resolveGuardianConfig = (input, overrides = {}) => {
    if (input === false || input === undefined || input === null) return null;
    let cfg;
    if (input === true) {
        cfg = { ...GUARDIAN_PRESETS.aggressive };
    }
    else if (typeof input === 'string') {
        const preset = GUARDIAN_PRESETS[input];
        if (!preset) throw new boom_1.Boom(`unknown guardian preset "${input}" (known: ${Object.keys(GUARDIAN_PRESETS).join(', ')})`, { statusCode: 400 });
        cfg = { ...preset };
    }
    else if (typeof input === 'object') {
        const base = input.preset && GUARDIAN_PRESETS[input.preset] ? { ...GUARDIAN_PRESETS[input.preset] } : { ...GUARDIAN_PRESETS.aggressive };
        cfg = { ...base, ...input };
    }
    else {
        return null;
    }
    cfg = { ...cfg, ...overrides };
    if (cfg.enabled === false) return null;
    cfg.enabled = true;
    cfg.replyRatio = cfg.replyRatio === false ? false : { enabled: true, minRatio: 0.10, minOutbound: 5, cooldownHours: 24, ...(cfg.replyRatio || {}) };
    cfg.reconnectThrottle = cfg.reconnectThrottle === false ? false : { enabled: true, multiplier: 4, rampMs: 60000, ...(cfg.reconnectThrottle || {}) };
    cfg.groupOps = cfg.groupOps === false ? false : {
        enabled: true,
        limits: {
            add: { max: 3, windowMs: 600000 },
            remove: { max: 5, windowMs: 600000 },
            create: { max: 2, windowMs: 600000 },
            invite: { max: 10, windowMs: 600000 },
            ...((cfg.groupOps || {}).limits || {})
        },
        ...((cfg.groupOps || {}).enabled !== undefined ? { enabled: cfg.groupOps.enabled } : {})
    };
    cfg.disconnectWarnThreshold = cfg.disconnectWarnThreshold ?? 3;
    cfg.disconnectCriticalThreshold = cfg.disconnectCriticalThreshold ?? 5;
    cfg.failedThreshold = cfg.failedThreshold ?? 5;
    cfg.humanTyping = cfg.humanTyping !== false;
    cfg.deafDetector = cfg.deafDetector !== false;
    cfg.deafCheckMs = cfg.deafCheckMs ?? 30000;
    cfg.deafThresholdMs = cfg.deafThresholdMs ?? 180000;
    return cfg;
};
exports.resolveGuardianConfig = resolveGuardianConfig;

class GuardianError extends boom_1.Boom {
    constructor(statusCode, reason, message, data) {
        super(message, { statusCode, data: { guardianReason: reason, ...(data || {}) } });
        this.guardianReason = reason;
    }
}
exports.GuardianError = GuardianError;
const guardianError = (statusCode, reason, message, data) => new GuardianError(statusCode, reason, message, data);

/** Gaussian-distributed delay in [minMs, maxMs] (Box–Muller, σ = range/4, clamped). */
const gaussianDelay = (minMs, maxMs, random = Math.random) => {
    if (!(maxMs > minMs)) return Math.max(0, Math.round(minMs || 0));
    let u = 0, v = 0;
    while (u === 0) u = random();
    v = random();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    const mean = (minMs + maxMs) / 2;
    const sigma = (maxMs - minMs) / 4;
    return Math.max(minMs, Math.min(maxMs, Math.round(mean + z * sigma)));
};
exports.gaussianDelay = gaussianDelay;

/** Human typing duration estimate: ~35ms/char clamped, ±jitter. */
const estimateTypingMs = (textLength = 0, options = {}) => {
    const { msPerChar = 35, minMs = 400, maxMs = 8000, random = Math.random } = options;
    const base = Math.max(minMs, Math.min(maxMs, Math.round(textLength * msPerChar)));
    const jittered = base * (0.8 + random() * 0.45);
    return Math.max(0, Math.min(maxMs, Math.round(jittered)));
};
exports.estimateTypingMs = estimateTypingMs;

const GROUP_OP_ERRORS = Object.freeze({
    REACHOUT_RESTRICTED: 'account_reachout_restricted',
    RATE_OVERLIMIT: 'rate-overlimit',
    PRIVACY_BLOCK: 'privacy_block',
    NOT_AUTHORIZED: 'not-authorized',
    UNKNOWN: 'unknown'
});
exports.GROUP_OP_ERRORS = GROUP_OP_ERRORS;

const classifyGroupOpError = (err) => {
    const text = `${err?.message || err || ''}`.toLowerCase();
    const data = `${err?.data || ''}`.toLowerCase();
    const hay = `${text} ${data}`;
    if (hay.includes('account_reachout_restricted') || hay.includes('reachout_restricted') || hay.includes('463')) return GROUP_OP_ERRORS.REACHOUT_RESTRICTED;
    if (hay.includes('rate-overlimit') || hay.includes('rate_overlimit') || hay.includes('429') || hay.includes('too many requests')) return GROUP_OP_ERRORS.RATE_OVERLIMIT;
    if (hay.includes('privacy')) return GROUP_OP_ERRORS.PRIVACY_BLOCK;
    if (hay.includes('not-authorized') || hay.includes('forbidden') || hay.includes('403')) return GROUP_OP_ERRORS.NOT_AUTHORIZED;
    return GROUP_OP_ERRORS.UNKNOWN;
};
exports.classifyGroupOpError = classifyGroupOpError;

const dayKeyOf = (ts) => {
    const d = new Date(ts);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
};

const createGuardian = (configInput, deps = {}) => {
    let cfg = resolveGuardianConfig(configInput);
    if (!cfg) throw new boom_1.Boom('createGuardian: guardian config resolved to disabled (pass true, a preset name, or an options object)', { statusCode: 400 });
    const logger = deps.logger || { info() { }, debug() { }, warn() { }, error() { } };
    const now = deps.now || (() => Date.now());
    const random = deps.random || Math.random;
    const store = deps.store || null;

    // persisted warm-up state
    const state = {
        v: 1,
        startedAt: now(),
        sentByDay: {},
        totalSent: 0,
        lastActiveAt: now(),
        graduated: false,
        growthFactor: cfg.growthFactor ?? null // null → randomized once, then persisted
    };
    let readyPromise = null;
    let saveTimer = null;
    let saveDirty = false;

    const persist = async () => {
        if (!store?.save) return;
        saveDirty = false;
        try { await store.save({ ...state, sentByDay: { ...state.sentByDay } }); }
        catch (err) { logger.warn({ err }, 'guardian state persist failed'); }
    };
    const markDirty = () => {
        saveDirty = true;
        if (!store?.save || saveTimer) return;
        saveTimer = setTimeout(() => { saveTimer = null; if (saveDirty) persist(); }, 5000);
        if (typeof saveTimer.unref === 'function') saveTimer.unref();
    };
    const whenReady = () => {
        if (!readyPromise) {
            readyPromise = (async () => {
                if (store?.load) {
                    try {
                        const saved = await store.load();
                        if (saved && typeof saved === 'object') Object.assign(state, saved, { sentByDay: saved.sentByDay || {} });
                    } catch (err) { logger.warn({ err }, 'guardian state load failed; starting fresh warm-up'); }
                }
                if (state.growthFactor == null) {
                    // randomized per account so a fleet does not share one growth curve
                    state.growthFactor = Math.round((1.5 + random() * 0.7) * 100) / 100;
                }
                refreshWarmup();
            })();
        }
        return readyPromise;
    };

    // runtime (non-persisted) structures
    const minuteTs = [];
    const hourTs = [];
    let dayFloat = 0; // group-weighted sends today
    let inFlight = 0;
    let totalBlocked = 0;
    const identical = new Map(); // `${jid}|${hash}` -> number[]
    const chats = new Map(); // jid -> {sent, received, cooldownUntil, lastInboundAt}
    let riskEvents = []; // {type, at}
    let lastBadAt = 0;
    let lastSevere = false;
    let paused = false;
    let pauseReason = null;
    let timelockUntil = 0;
    let timelockErrors = 0;
    let reconnectUntil = 0;
    const groupOpTs = { add: [], remove: [], create: [], invite: [] };
    const listeners = new Map();
    let lastLevel = 'low';

    const emit = (event, payload) => {
        for (const fn of listeners.get(event) || []) {
            try { fn(payload); } catch { }
        }
    };

    const refreshWarmup = () => {
        const t = now();
        if (state.graduated && state.lastActiveAt && (t - state.lastActiveAt) > (cfg.inactivityThresholdHours || 72) * 3600000) {
            state.graduated = false;
            state.startedAt = t;
            logger.info({ inactiveHours: cfg.inactivityThresholdHours }, 'guardian: re-entering warm-up after inactivity');
        }
        if (!state.graduated) {
            const dayIndex = Math.floor((t - state.startedAt) / 86400000);
            if (dayIndex >= (cfg.warmupDays || 7)) state.graduated = true;
        }
        // roll the weighted day counter
        const today = dayKeyOf(t);
        if (state._countedDay !== today) {
            state._countedDay = today;
            dayFloat = 0;
        }
    };

    const dailyLimit = () => {
        refreshWarmup();
        if (state.graduated) return cfg.maxPerDay;
        const dayIndex = Math.max(0, Math.floor((now() - state.startedAt) / 86400000));
        const grown = Math.round((cfg.day1Limit || 20) * Math.pow(state.growthFactor || cfg.growthFactor || 1.8, dayIndex));
        return Math.min(cfg.maxPerDay, grown);
    };

    const todaySentRaw = () => state.sentByDay[dayKeyOf(now())] || 0;

    const pruneWindow = (arr, windowMs, t) => {
        const cut = t - windowMs;
        let i = 0;
        while (i < arr.length && arr[i] < cut) i++;
        if (i > 0) arr.splice(0, i);
        return arr;
    };

    const chatRecord = (jid) => {
        let rec = chats.get(jid);
        if (!rec) {
            if (chats.size >= 5000) chats.delete(chats.keys().next().value);
            rec = { sent: 0, received: 0, cooldownUntil: 0, lastInboundAt: 0 };
            chats.set(jid, rec);
        }
        return rec;
    };
    const isKnownChat = (jid) => chats.has(jid);

    const addRiskEvent = (type, severe = false) => {
        const t = now();
        riskEvents.push({ type, at: t });
        riskEvents = riskEvents.filter(e => t - e.at < 3600000);
        lastBadAt = t;
        lastSevere = severe;
        const h = health();
        if (h.risk !== lastLevel) {
            const from = lastLevel;
            lastLevel = h.risk;
            emit('health.change', { ...h, from });
        }
        return h;
    };

    const health = () => {
        const t = now();
        riskEvents = riskEvents.filter(e => t - e.at < 3600000);
        const count = (type) => riskEvents.filter(e => e.type === type).length;
        const forbidden = count('forbidden');
        const loggedOut = count('loggedOut');
        const timelocked = count('reachoutTimelocked');
        const disconnects = count('disconnect');
        const failedMessages = count('messageFailed');
        let score = 0;
        const reasons = [];
        if (forbidden > 0) { score += 40 * forbidden; reasons.push(`${forbidden} forbidden (403) error${forbidden > 1 ? 's' : ''} in last hour`); }
        if (loggedOut > 0) { score += 60; reasons.push('Logged out by WhatsApp — possible temporary ban'); }
        if (timelocked > 0) { score += 25; reasons.push(`${timelocked} reachout timelock (463) error${timelocked > 1 ? 's' : ''} in last hour`); }
        if (disconnects >= (cfg.disconnectCriticalThreshold || 5)) { score += 30; reasons.push(`${disconnects} disconnects in last hour (critical threshold)`); }
        else if (disconnects >= (cfg.disconnectWarnThreshold || 3)) { score += 30; reasons.push(`${disconnects} disconnects in last hour`); }
        if (failedMessages >= (cfg.failedThreshold || 5)) { score += 20; reasons.push(`${failedMessages} failed messages in last hour`); }
        score = Math.min(100, score);
        if (lastBadAt > 0) {
            const minutesSinceLastBad = (t - lastBadAt) / 60000;
            const decayRate = lastSevere ? 2 : 5;
            score = Math.max(0, score - Math.floor(minutesSinceLastBad * decayRate));
        }
        let risk = 'low';
        if (score >= 80) risk = 'critical';
        else if (score >= 40) risk = 'high';
        else if (score >= 15) risk = 'medium';
        const recommendation = risk === 'critical'
            ? 'STOP ALL MESSAGING IMMEDIATELY. Disconnect and wait 24-48 hours before reconnecting.'
            : risk === 'high'
                ? 'Reduce messaging rate by 80%. Consider pausing for 1-2 hours.'
                : risk === 'medium'
                    ? 'Reduce messaging rate by 50%. Increase delays between messages.'
                    : 'Operating normally. Continue monitoring.';
        return {
            risk, score, reasons: reasons.length ? reasons : ['No issues detected'], recommendation,
            stats: { disconnectsLastHour: disconnects, failedMessagesLastHour: failedMessages, forbiddenErrors: forbidden, loggedOutCount: loggedOut, timelockedCount: timelocked }
        };
    };

    const applyAutoPause = (h) => {
        const order = { low: 0, medium: 1, high: 2, critical: 3 };
        const at = cfg.autoPauseAt || 'high';
        if (!paused && order[h.risk] >= order[at]) {
            paused = true;
            pauseReason = `risk_${h.risk}`;
            logger.warn({ risk: h.risk, score: h.score }, 'guardian: auto-pausing sends due to account risk');
            emit('paused', { reason: pauseReason, health: h });
            markDirty();
            return true;
        }
        return false;
    };

    const reconnectMultiplier = () => {
        if (!cfg.reconnectThrottle?.enabled) return 1;
        const t = now();
        if (t >= reconnectUntil) return 1;
        const total = cfg.reconnectThrottle.rampMs || 60000;
        const remaining = reconnectUntil - t;
        const frac = Math.max(0, Math.min(1, remaining / total));
        return 1 + ((cfg.reconnectThrottle.multiplier || 4) - 1) * frac;
    };

    const hashText = (text) => crypto_1.createHash('sha256').update(String(text || '')).digest('hex').slice(0, 16);

    const beforeSend = async (jid, text = '') => {
        await whenReady();
        const t = now();
        refreshWarmup();
        if (paused) {
            totalBlocked++;
            throw guardianError(503, 'paused', `guardian is paused (${pauseReason || 'manual'})`, { retryAfterMs: 60000 });
        }
        const h = health();
        if (applyAutoPause(h)) {
            totalBlocked++;
            throw guardianError(503, 'risk_pause', `guardian auto-paused at ${h.risk} risk (score ${h.score})`, { health: h, retryAfterMs: 300000 });
        }
        const known = isKnownChat(jid);
        if (t < timelockUntil && !known) {
            totalBlocked++;
            throw guardianError(429, 'timelock', 'reachout timelocked (463): sends to new contacts are paused', { retryAfterMs: Math.max(0, timelockUntil - t) });
        }
        const rec = chats.get(jid);
        if (cfg.replyRatio?.enabled && rec && rec.cooldownUntil > t) {
            totalBlocked++;
            throw guardianError(429, 'reply_ratio', `reply-ratio cooldown for ${jid} — retry later`, { retryAfterMs: rec.cooldownUntil - t });
        }
        if (text) {
            const key = `${jid}|${hashText(text)}`;
            const arr = pruneWindow(identical.get(key) || [], cfg.identicalWindowMs || 3600000, t);
            identical.set(key, arr);
            if (arr.length >= (cfg.maxIdenticalMessages || 5)) {
                totalBlocked++;
                throw guardianError(429, 'identical', `identical content limit reached for ${jid}`, { retryAfterMs: (cfg.identicalWindowMs || 3600000) - (t - arr[0]) });
            }
        }
        const isGroup = typeof jid === 'string' && jid.endsWith('@g.us');
        const weight = isGroup ? (cfg.groupMultiplier ?? 1) : 1;
        const limit = dailyLimit();
        if (dayFloat + inFlight * 1 + weight > limit) {
            totalBlocked++;
            const retryAfterMs = 86400000 - ((t - new Date(t).setHours(0, 0, 0, 0)) % 86400000);
            throw guardianError(429, 'daily_limit', `daily guardian budget reached (${Math.floor(dayFloat)}/${limit})`, { retryAfterMs, limit, sentToday: todaySentRaw() });
        }
        pruneWindow(minuteTs, 60000, t);
        pruneWindow(hourTs, 3600000, t);
        if (minuteTs.length + inFlight >= (cfg.maxPerMinute || 20)) {
            totalBlocked++;
            throw guardianError(429, 'rate_minute', `per-minute guardian limit reached (${cfg.maxPerMinute})`, { retryAfterMs: 60000 - (t - minuteTs[0]) });
        }
        if (hourTs.length + inFlight >= (cfg.maxPerHour || 800)) {
            totalBlocked++;
            throw guardianError(429, 'rate_hour', `per-hour guardian limit reached (${cfg.maxPerHour})`, { retryAfterMs: 3600000 - (t - hourTs[0]) });
        }
        // delay decision
        let delayMs = gaussianDelay(cfg.minDelayMs || 0, cfg.maxDelayMs || 0, random);
        if (minuteTs.length < (cfg.burstAllowance ?? 0)) delayMs = Math.round(delayMs * 0.3);
        if (!known) delayMs += (cfg.newChatDelayMs || 0);
        if (h.risk === 'medium') delayMs = Math.round(delayMs * 2);
        else if (h.risk === 'high' || h.risk === 'critical') delayMs = Math.round(delayMs * 5);
        delayMs = Math.round(delayMs * reconnectMultiplier());
        const typingMs = estimateTypingMs(String(text || '').length, { random });
        inFlight++;
        return { delayMs, typingMs, knownChat: known, isGroup, health: h };
    };

    const recordSuccess = (jid, text = '') => {
        const t = now();
        inFlight = Math.max(0, inFlight - 1);
        minuteTs.push(t);
        hourTs.push(t);
        refreshWarmup();
        const isGroup = typeof jid === 'string' && jid.endsWith('@g.us');
        dayFloat += isGroup ? (cfg.groupMultiplier ?? 1) : 1;
        const dk = dayKeyOf(t);
        state.sentByDay[dk] = (state.sentByDay[dk] || 0) + 1;
        state.totalSent++;
        state.lastActiveAt = t;
        if (text) {
            const key = `${jid}|${hashText(text)}`;
            const arr = identical.get(key) || [];
            arr.push(t);
            identical.set(key, arr);
            if (identical.size > 2000) identical.delete(identical.keys().next().value);
        }
        const rec = chatRecord(jid);
        rec.sent++;
        markDirty();
    };

    const record463 = () => {
        timelockErrors++;
        if (!timelockUntil || timelockUntil < now()) timelockUntil = now() + 60000; // provisional 60s lock
        addRiskEvent('reachoutTimelocked', false);
        if (typeof deps.queryTimelock === 'function') {
            Promise.resolve()
                .then(() => deps.queryTimelock())
                .then((until) => { if (typeof until === 'number' && until > 0) timelockUntil = until; })
                .catch(() => { });
        }
        logger.warn({ timelockErrors }, 'guardian: reachout timelock (463) recorded');
    };

    const recordFailure = (jid, err) => {
        inFlight = Math.max(0, inFlight - 1);
        const hay = `${err?.output?.statusCode || err?.statusCode || ''} ${err?.message || ''} ${err?.data || ''}`.toLowerCase();
        if (hay.includes('463') || hay.includes('reachout') || hay.includes('timelock')) {
            record463();
        }
        else {
            addRiskEvent('messageFailed', false);
        }
        if (cfg.replyRatio?.enabled && jid) {
            const rec = chats.get(jid);
            if (rec) maybeApplyReplyRatio(rec, jid);
        }
    };

    const maybeApplyReplyRatio = (rec, jid) => {
        const rr = cfg.replyRatio;
        if (!rr?.enabled) return;
        if (rec.sent >= (rr.minOutbound || 5) && rec.received === 0) {
            const ratio = 0;
            if (ratio < (rr.minRatio ?? 0.10)) {
                rec.cooldownUntil = now() + (rr.cooldownHours || 24) * 3600000;
                logger.warn({ jid, sent: rec.sent, received: rec.received }, 'guardian: reply-ratio cooldown applied');
            }
        }
    };

    const recordInbound = (jid) => {
        if (!jid) return;
        const rec = chatRecord(jid);
        rec.received++;
        rec.lastInboundAt = now();
        if (rec.cooldownUntil && rec.received > 0) rec.cooldownUntil = 0; // a human replied — lift cooldown
        state.lastActiveAt = now();
    };

    const recordDisconnect = (statusCode) => {
        const code = Number(statusCode) || 0;
        if (code === 401) { addRiskEvent('loggedOut', true); return health(); }
        if (code === 403) { addRiskEvent('forbidden', true); return health(); }
        addRiskEvent('disconnect', false);
        return health();
    };

    const startReconnectThrottle = () => {
        if (!cfg.reconnectThrottle?.enabled) return;
        reconnectUntil = now() + (cfg.reconnectThrottle.rampMs || 60000);
    };

    const checkGroupOp = (op, count = 1) => {
        if (!cfg.groupOps?.enabled) return { allowed: true };
        const spec = cfg.groupOps.limits[op];
        if (!spec) return { allowed: true };
        const t = now();
        const arr = pruneWindow(groupOpTs[op] || (groupOpTs[op] = []), spec.windowMs, t);
        if (arr.length + count > spec.max) {
            totalBlocked++;
            throw guardianError(429, 'group_op_limit', `group ${op} guardian limit reached (${arr.length}/${spec.max} per ${Math.round(spec.windowMs / 60000)}m)`, { retryAfterMs: spec.windowMs - (t - arr[0]), op });
        }
        return { allowed: true, remaining: spec.max - arr.length - count };
    };
    const recordGroupOp = (op, count = 1) => {
        if (!cfg.groupOps?.enabled) return;
        const arr = groupOpTs[op] || (groupOpTs[op] = []);
        const t = now();
        for (let i = 0; i < count; i++) arr.push(t);
    };

    const pause = (reason = 'manual') => {
        if (paused) return;
        paused = true;
        pauseReason = reason;
        emit('paused', { reason, health: health() });
        markDirty();
    };
    const resume = () => {
        if (!paused) return;
        paused = false;
        pauseReason = null;
        emit('resumed', { health: health() });
        markDirty();
    };

    const getStats = () => {
        const t = now();
        refreshWarmup();
        pruneWindow(minuteTs, 60000, t);
        pruneWindow(hourTs, 3600000, t);
        const limit = dailyLimit();
        const dayIndex = Math.max(0, Math.floor((t - state.startedAt) / 86400000));
        const h = health();
        return {
            enabled: true,
            paused,
            pauseReason,
            health: h,
            warmup: {
                phase: state.graduated ? 'graduated' : 'warming',
                day: state.graduated ? (cfg.warmupDays || 7) : Math.min((cfg.warmupDays || 7), dayIndex + 1),
                totalDays: cfg.warmupDays || 7,
                todayLimit: limit,
                todaySent: todaySentRaw(),
                growthFactor: state.growthFactor || cfg.growthFactor || null,
                progress: state.graduated ? 1 : Math.min(1, dayIndex / Math.max(1, cfg.warmupDays || 7))
            },
            rate: {
                lastMinute: minuteTs.length,
                lastHour: hourTs.length,
                lastDay: Math.floor(dayFloat),
                limits: { perMinute: cfg.maxPerMinute, perHour: cfg.maxPerHour, perDay: cfg.maxPerDay },
                knownChats: chats.size
            },
            guardian: {
                inFlight,
                totalSent: state.totalSent,
                totalBlocked,
                timelocked: t < timelockUntil,
                timelockUntil: timelockUntil || null,
                timelockErrors,
                reconnectMultiplier: Math.round(reconnectMultiplier() * 100) / 100
            }
        };
    };

    const reconfigure = (input, overrides = {}) => {
        const resolved = resolveGuardianConfig(input, overrides);
        if (!resolved) throw new boom_1.Boom('guardian reconfigure resolved to disabled', { statusCode: 400 });
        cfg = resolved;
        refreshWarmup();
        return getStats();
    };

    const dispose = async () => {
        if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
        if (saveDirty) await persist();
    };

    whenReady();
    return {
        config: () => cfg,
        whenReady,
        beforeSend,
        recordSuccess,
        recordFailure,
        recordInbound,
        recordDisconnect,
        record463,
        checkGroupOp,
        recordGroupOp,
        startReconnectThrottle,
        health,
        getStats,
        pause,
        resume,
        reconfigure,
        dispose,
        on: (event, fn) => {
            if (!listeners.has(event)) listeners.set(event, new Set());
            listeners.get(event).add(fn);
            return () => listeners.get(event)?.delete(fn);
        },
        _state: state
    };
};
exports.createGuardian = createGuardian;
