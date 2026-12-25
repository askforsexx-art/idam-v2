'use strict';
// Per-JID circuit breaker — clean-room implementation of the mechanism
// documented by baileys-antiban v4.7 (MIT): stop sending to a JID after
// repeated failures (timelocks, blocks, privacy rejections), probe with
// a single half-open attempt after cooldown, re-open on failure.
const DEFAULT_CONFIG = {
    failureThreshold: 3,
    cooldownMs: 30000,
    successThreshold: 1, // consecutive successes in half-open to close
    maxTrackedJids: 10000,
};

class JidCircuitBreaker {
    constructor(config = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
        this.entries = new Map();
    }

    _entry(jid) {
        let e = this.entries.get(jid);
        if (!e) {
            if (this.entries.size >= this.config.maxTrackedJids) {
                const first = this.entries.keys().next().value;
                if (first !== undefined) this.entries.delete(first);
            }
            e = { state: 'closed', failures: 0, successes: 0, openedAt: 0, halfOpenProbeUsed: false, lastFailureAt: 0, totalFailures: 0, totalSuccesses: 0 };
            this.entries.set(jid, e);
        }
        return e;
    }

    _refresh(e, now) {
        if (e.state === 'open' && now - e.openedAt >= this.config.cooldownMs) {
            e.state = 'half-open';
            e.halfOpenProbeUsed = false;
            e.successes = 0;
        }
        return e.state;
    }

    state(jid) { return this._refresh(this._entry(jid), Date.now()); }

    canSend(jid) {
        const e = this._entry(jid);
        const st = this._refresh(e, Date.now());
        if (st === 'closed') return true;
        if (st === 'open') return false;
        // half-open: exactly one probe at a time
        if (e.halfOpenProbeUsed) return false;
        e.halfOpenProbeUsed = true;
        return true;
    }

    recordSuccess(jid) {
        const e = this._entry(jid);
        e.totalSuccesses++;
        if (e.state === 'half-open') {
            e.successes++;
            e.halfOpenProbeUsed = false;
            if (e.successes >= this.config.successThreshold) {
                e.state = 'closed'; e.failures = 0; e.successes = 0;
            }
        } else if (e.state === 'closed') {
            e.failures = 0;
        }
        return e.state;
    }

    recordFailure(jid) {
        const e = this._entry(jid);
        const now = Date.now();
        e.totalFailures++;
        e.lastFailureAt = now;
        e.halfOpenProbeUsed = false;
        if (e.state === 'half-open') {
            e.state = 'open'; e.openedAt = now; e.successes = 0;
        } else if (e.state === 'closed') {
            e.failures++;
            if (e.failures >= this.config.failureThreshold) {
                e.state = 'open'; e.openedAt = now;
            }
        }
        return e.state;
    }

    reset(jid) {
        if (jid === undefined) this.entries.clear();
        else this.entries.delete(jid);
    }

    getStats(jid) {
        const summarize = (e) => this._refresh(e, Date.now()) && ({
            state: e.state, failures: e.failures, successes: e.successes,
            openedAt: e.openedAt || null, halfOpenProbeUsed: e.halfOpenProbeUsed,
            totalFailures: e.totalFailures, totalSuccesses: e.totalSuccesses,
        });
        if (jid !== undefined) return summarize(this._entry(jid));
        const byState = { closed: 0, open: 0, 'half-open': 0 };
        for (const e of this.entries.values()) byState[this._refresh(e, Date.now())]++;
        return { tracked: this.entries.size, byState };
    }
}

function createJidCircuitBreaker(config) { return new JidCircuitBreaker(config); }

module.exports = { JidCircuitBreaker, createJidCircuitBreaker, DEFAULT_JID_CIRCUIT_BREAKER_CONFIG: DEFAULT_CONFIG };
