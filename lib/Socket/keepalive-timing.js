'use strict';
// Ported from cv3inx keepalive-timing (MIT) — ESM->CJS transpile for IDAM's CommonJS build (batch J-11).
Object.defineProperty(exports, "__esModule", { value: true });
exports.getKeepAliveRecoveryUntil = exports.getKeepAliveRecoveryDelay = exports.shouldRecoverFromKeepAliveTimerLag = exports.getKeepAliveTimerLag = void 0;
const MIN_TIMER_LAG_MS = 1000;
const getKeepAliveTimerLag = (now, expectedAt) => {
    if (!Number.isFinite(now) || !Number.isFinite(expectedAt) || expectedAt <= 0) {
        return 0;
    }
    return Math.max(0, now - expectedAt);
};
exports.getKeepAliveTimerLag = getKeepAliveTimerLag;
const shouldRecoverFromKeepAliveTimerLag = (timerLagMs, keepAliveIntervalMs, keepAliveGracePeriodMs) => {
    const threshold = Math.max(MIN_TIMER_LAG_MS, Number(keepAliveIntervalMs) || 0, Number(keepAliveGracePeriodMs) || 0);
    return Number.isFinite(timerLagMs) && timerLagMs > threshold;
};
exports.shouldRecoverFromKeepAliveTimerLag = shouldRecoverFromKeepAliveTimerLag;
const getKeepAliveRecoveryDelay = (keepAliveIntervalMs, random = Math.random) => {
    const interval = Math.max(1, Number(keepAliveIntervalMs) || 1);
    const randomValue = Math.min(0.999999999, Math.max(0, Number(random()) || 0));
    return interval + Math.floor(randomValue * interval);
};
exports.getKeepAliveRecoveryDelay = getKeepAliveRecoveryDelay;
const getKeepAliveRecoveryUntil = (now, keepAliveIntervalMs, keepAliveGracePeriodMs) => {
    return now + Math.max(1, Number(keepAliveIntervalMs) || 1) +
        Math.max(1, Number(keepAliveGracePeriodMs) || 1);
};
exports.getKeepAliveRecoveryUntil = getKeepAliveRecoveryUntil;
