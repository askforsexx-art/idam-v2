'use strict';
// Read receipt variance — clean-room implementation of the mechanism
// documented by baileys-antiban v4.7 (presenceChoreographer: delayed
// read receipts 3-45s, ~15% skipped): humans don't blue-tick instantly
// or uniformly. computeReadDelay returns ms or null (skip this one);
// scheduleReadReceipt applies it against a socket-like readMessages.
function gaussianDelay(rng, min, max) {
    // Box-Muller gaussian centered in [min,max], clamped (matches the
    // guardian's delay philosophy; independent implementation).
    let u = 0, v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    const mean = (min + max) / 2;
    const sigma = (max - min) / 6;
    return Math.max(min, Math.min(max, mean + z * sigma));
}

const DEFAULT_CONFIG = { minMs: 3000, maxMs: 45000, skipProbability: 0.15 };

function computeReadDelay(config = {}, rng = Math.random) {
    const cfg = { ...DEFAULT_CONFIG, ...config };
    if (rng() < cfg.skipProbability) return null;
    return Math.round(gaussianDelay(rng, cfg.minMs, cfg.maxMs));
}

function readReceiptVariance(config = {}, rng = Math.random) {
    return computeReadDelay(config, rng);
}

async function scheduleReadReceipt(sock, keys, config = {}) {
    const delay = computeReadDelay(config, config.rng || Math.random);
    if (delay === null) return { scheduled: false, reason: 'skipped', delayMs: null };
    const list = Array.isArray(keys) ? keys : [keys];
    const timer = setTimeout(() => {
        Promise.resolve()
            .then(() => (typeof sock?.readMessages === 'function' ? sock.readMessages(list) : undefined))
            .catch(() => {});
    }, delay);
    timer.unref?.();
    return { scheduled: true, delayMs: delay, cancel: () => clearTimeout(timer) };
}

module.exports = { computeReadDelay, readReceiptVariance, scheduleReadReceipt, gaussianDelay, DEFAULT_READ_RECEIPT_CONFIG: DEFAULT_CONFIG };
