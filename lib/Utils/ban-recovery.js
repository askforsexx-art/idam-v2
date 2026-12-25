'use strict';
// BanRecoveryOrchestrator — clean-room implementation of the recovery
// planning mechanism documented by baileys-antiban v4.7 (MIT): after a
// ban-signal event (timelock / rate overlimit / soft ban / hard ban),
// pause sending, then ramp the allowed rate back up over days/weeks
// instead of resuming at full speed. hard_ban is terminal.
// Feed currentRateMultiplier() into your sender/guardian config.
const DAY_MS = 86400000;
const WEEK_MS = 7 * DAY_MS;
const DEFAULT_PLANS = {
    timelock: {
        eventType: 'timelock', pauseDurationMs: 24 * 60 * 60 * 1000,
        resumeRateMultiplier: 0.10, weeklyRampPercent: 15, estimatedRecoveryDays: 14,
        description: 'WA reachout timelock — 24h pause then slow ramp',
    },
    rate_overlimit: {
        eventType: 'rate_overlimit', pauseDurationMs: 4 * 60 * 60 * 1000,
        resumeRateMultiplier: 0.25, weeklyRampPercent: 25, estimatedRecoveryDays: 7,
        description: 'Rate limit hit — 4h pause then moderate ramp',
    },
    soft_ban: {
        eventType: 'soft_ban', pauseDurationMs: 48 * 60 * 60 * 1000,
        resumeRateMultiplier: 0.05, weeklyRampPercent: 10, estimatedRecoveryDays: 21,
        description: 'Soft ban detected — 48h pause then very slow ramp',
    },
    hard_ban: {
        eventType: 'hard_ban', pauseDurationMs: Infinity,
        resumeRateMultiplier: 0, weeklyRampPercent: 0, estimatedRecoveryDays: Infinity,
        description: 'Hard ban — number is dead, replace SIM',
    },
};

class BanRecoveryOrchestrator {
    constructor(config = {}) {
        this.plans = { ...DEFAULT_PLANS, ...(config.plans || {}) };
        this.now = config.now || (() => Date.now());
        this.state = null; // { eventType, plan, eventAt, pauseUntil }
    }

    getPlan(eventType) { return this.plans[eventType] || null; }

    recordEvent(eventType) {
        const plan = this.plans[eventType];
        if (!plan) throw new Error(`ban-recovery: unknown event type '${eventType}' (expected ${Object.keys(this.plans).join(', ')})`);
        const now = this.now();
        this.state = { eventType, plan, eventAt: now, pauseUntil: plan.pauseDurationMs === Infinity ? Infinity : now + plan.pauseDurationMs };
        return this.getStatus();
    }

    handleEvent(eventType) { return this.recordEvent(eventType); }

    currentRateMultiplier(at = this.now()) {
        if (!this.state) return 1;
        const { plan, pauseUntil } = this.state;
        if (plan.pauseDurationMs === Infinity) return 0;
        if (at < pauseUntil) return 0;
        const elapsedSinceResume = at - pauseUntil;
        const weeks = Math.floor(elapsedSinceResume / WEEK_MS);
        return Math.min(1, plan.resumeRateMultiplier + weeks * (plan.weeklyRampPercent / 100));
    }

    getPhase(at = this.now()) {
        if (!this.state) return 'graduated';
        const { plan, pauseUntil } = this.state;
        if (plan.pauseDurationMs === Infinity) return 'dead';
        if (at < pauseUntil) return 'paused';
        if (this.currentRateMultiplier(at) >= 1) return 'graduated';
        return (at - pauseUntil) < WEEK_MS ? 'recovering' : 'ramping';
    }

    getStatus() {
        if (!this.state) return { phase: 'graduated', active: false, rateMultiplier: 1, plan: null };
        const now = this.now();
        return {
            phase: this.getPhase(now),
            active: this.getPhase(now) !== 'graduated',
            eventType: this.state.eventType,
            eventAt: this.state.eventAt,
            pauseUntil: this.state.pauseUntil,
            paused: now < this.state.pauseUntil,
            rateMultiplier: this.currentRateMultiplier(now),
            plan: this.state.plan,
            estimatedRecoveryDays: this.state.plan.estimatedRecoveryDays,
        };
    }

    clear() { this.state = null; }
}

function createBanRecoveryOrchestrator(config) { return new BanRecoveryOrchestrator(config); }

module.exports = { BanRecoveryOrchestrator, createBanRecoveryOrchestrator, DEFAULT_RECOVERY_PLANS: DEFAULT_PLANS };
