'use strict';
// HumanEntropy — clean-room implementation of the background-activity
// mechanisms documented by baileys-antiban v4.7 (MIT): HumanEntropyService
// (periodic presence cycles, typing bursts, delayed read receipts driven
// by recent contacts), PresenceChoreographer circadian profiles, and the
// business-hours Scheduler (active hours, weekend/peak/lunch factors).
// Opt-in: makeWASocket({ humanEntropy: true | { ... } }) or
// attachHumanEntropy(sock, opts) manually. All timers are unref'd and
// the loop stops on socket end.
const { computeReadDelay } = require('../Utils/read-receipt-variance');

const DEFAULT_CONFIG = {
    enabled: true,
    autoStart: true,
    maxRecentContacts: 30,
    typingMinMs: 3000,
    typingMaxMs: 9000,
    presenceToggleMinMs: 30000,
    presenceToggleMaxMs: 180000,
    readReceipts: true,
    presenceCycles: true,
    typingBursts: true,
    circadian: 'default', // default | nightOwl | earlyBird | always_on
    timezone: undefined,
    // business hours (scheduler)
    activeHours: [8, 21],
    weekendFactor: 0.5,
    peakHours: [10, 14],
    peakFactor: 1.3,
    lunchBreak: [12, 13],
    lunchFactor: 0.5,
    tickMinMs: 20000,
    tickMaxMs: 90000,
};

function hourInTz(date, timezone) {
    if (!timezone) return date.getHours();
    try {
        const parts = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone: timezone }).formatToParts(date);
        const p = parts.find(x => x.type === 'hour');
        return p ? parseInt(p.value, 10) % 24 : date.getHours();
    } catch { return date.getHours(); }
}

function getCircadianMultiplier(profile = 'default', hour) {
    if (profile === 'always_on') return 1.0;
    let h = hour;
    if (profile === 'nightOwl') h = (hour - 3 + 24) % 24;       // active until ~02:00, dead 04:00-09:00
    else if (profile === 'earlyBird') h = (hour + 2) % 24;      // active 06:00-20:00, dead 23:00-04:00
    if (h >= 9 && h < 17) return 1.0;
    if (h >= 17 && h < 22) return 0.8;
    if (h >= 6 && h < 9) return 0.5;
    if (h >= 22 || h < 2) return 0.25;
    return 0.1; // 02:00-06:00 dead zone
}

function createScheduler(config = {}) {
    const cfg = { ...DEFAULT_CONFIG, ...config };
    const factor = (date = new Date()) => {
        const h = hourInTz(date, cfg.timezone);
        const [start, end] = cfg.activeHours;
        let f = 1;
        if (h < start || h >= end) f = 0.05;
        const day = date.getDay();
        if (day === 0 || day === 6) f *= cfg.weekendFactor;
        const [p0, p1] = cfg.peakHours;
        if (h >= p0 && h < p1) f *= cfg.peakFactor;
        const [l0, l1] = cfg.lunchBreak;
        if (h >= l0 && h < l1) f *= cfg.lunchFactor;
        return f;
    };
    return { factor, isActive: (date) => factor(date) > 0.2, config: cfg };
}

function isInBusinessHours(config = {}, date = new Date()) {
    return createScheduler(config).factor(date) > 0.2;
}

function gaussian(rng, min, max) {
    let u = 0, v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    const mean = (min + max) / 2, sigma = (max - min) / 6;
    return Math.max(min, Math.min(max, mean + z * sigma));
}

function attachHumanEntropy(sock, config = {}) {
    if (!sock || typeof sock.sendPresenceUpdate !== 'function') throw new Error('attachHumanEntropy: sock with sendPresenceUpdate required');
    const cfg = { ...DEFAULT_CONFIG, ...(config === true ? {} : config) };
    const rng = cfg.rng || Math.random;
    const scheduler = createScheduler(cfg);
    const recent = new Map(); // jid -> { lastInboundAt, lastKey }
    const stats = { ticks: 0, presenceCycles: 0, typingBursts: 0, readReceipts: 0, skippedQuietHours: 0 };
    let timer = null;
    let stopped = false;
    let presenceState = 'available';

    const onUpsert = ({ messages, type }) => {
        if (type !== 'notify') return;
        for (const msg of messages || []) {
            const jid = msg.key?.remoteJid;
            if (!jid || msg.key?.fromMe || jid === 'status@broadcast') continue;
            recent.set(jid, { lastInboundAt: Date.now(), lastKey: msg.key });
            if (recent.size > cfg.maxRecentContacts) {
                const oldest = recent.keys().next().value;
                if (oldest !== undefined) recent.delete(oldest);
            }
        }
    };
    sock.ev?.on?.('messages.upsert', onUpsert);

    const pickContact = () => {
        if (!recent.size) return null;
        const keys = [...recent.keys()];
        return keys[Math.floor(rng() * keys.length)];
    };

    const tick = async () => {
        if (stopped) return;
        stats.ticks++;
        try {
            const now = new Date();
            const hour = hourInTz(now, cfg.timezone);
            const energy = getCircadianMultiplier(cfg.circadian, hour) * scheduler.factor(now);
            const roll = rng();
            if (energy < 0.15 || roll > energy) {
                stats.skippedQuietHours++;
            } else if (cfg.presenceCycles && roll < 0.45) {
                presenceState = presenceState === 'available' ? 'unavailable' : 'available';
                await sock.sendPresenceUpdate(presenceState).catch(() => {});
                stats.presenceCycles++;
            } else if (cfg.typingBursts && roll < 0.8) {
                const jid = pickContact();
                if (jid) {
                    await sock.sendPresenceUpdate('composing', jid).catch(() => {});
                    const hold = Math.round(gaussian(rng, cfg.typingMinMs, cfg.typingMaxMs));
                    await new Promise(r => { const t = setTimeout(r, hold); t.unref?.(); });
                    await sock.sendPresenceUpdate('paused', jid).catch(() => {});
                    stats.typingBursts++;
                }
            } else if (cfg.readReceipts) {
                const jid = pickContact();
                const entry = jid ? recent.get(jid) : null;
                const delay = computeReadDelay({ minMs: 3000, maxMs: 45000, skipProbability: 0.15 }, rng);
                if (entry?.lastKey && delay !== null && typeof sock.readMessages === 'function') {
                    setTimeout(() => { Promise.resolve(sock.readMessages([entry.lastKey])).catch(() => {}); }, delay).unref?.();
                    stats.readReceipts++;
                }
            }
        } catch { /* entropy must never break the socket */ }
        if (!stopped) {
            const base = gaussian(rng, cfg.tickMinMs, cfg.tickMaxMs);
            const hour = hourInTz(new Date(), cfg.timezone);
            const energy = Math.max(0.1, getCircadianMultiplier(cfg.circadian, hour));
            timer = setTimeout(tick, Math.round(base / energy));
            timer.unref?.();
        }
    };

    const handle = {
        start() { if (!timer && !stopped) { stopped = false; tick(); } },
        stop() {
            stopped = true;
            if (timer) { clearTimeout(timer); timer = null; }
            sock.ev?.off?.('messages.upsert', onUpsert);
        },
        getStats: () => ({ ...stats, recentContacts: recent.size, presenceState }),
        scheduler,
        config: cfg,
    };

    sock.humanEntropy = handle;
    if (cfg.enabled !== false && cfg.autoStart !== false) handle.start();
    return handle;
}

module.exports = {
    attachHumanEntropy,
    createHumanEntropyService: attachHumanEntropy,
    getCircadianMultiplier,
    createScheduler,
    isInBusinessHours,
    hourInTz,
    DEFAULT_HUMAN_ENTROPY_CONFIG: DEFAULT_CONFIG,
};
