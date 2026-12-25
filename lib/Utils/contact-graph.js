'use strict';
// ContactGraphWarmer — clean-room implementation of the contact-graph
// mechanism documented by baileys-antiban v4.7 (MIT): contacts progress
// stranger -> handshake_sent -> handshake_complete -> known. Sending to
// strangers is capped per day and first real messages wait a minimum
// delay after the handshake, mimicking organic relationship growth.
const DEFAULT_CONFIG = {
    handshakeMinDelayMs: 3600000, // 1h
    maxStrangerMessagesPerDay: 5,
    warmupWindowMs: 86400000,
};

class ContactGraphWarmer {
    constructor(config = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
        this.now = config.now || (() => Date.now());
        this.contacts = new Map(); // jid -> { state, handshakeAt, firstSeenAt, outbound, inbound }
        this.strangerSends = []; // timestamps (all strangers, for daily cap)
    }

    _entry(jid) {
        let e = this.contacts.get(jid);
        if (!e) {
            e = { state: 'stranger', handshakeAt: null, firstSeenAt: this.now(), outbound: 0, inbound: 0 };
            this.contacts.set(jid, e);
        }
        return e;
    }

    state(jid) { return this._entry(jid).state; }

    recordHandshakeSent(jid) {
        const e = this._entry(jid);
        if (e.state === 'stranger') { e.state = 'handshake_sent'; e.handshakeAt = this.now(); }
        return e.state;
    }

    recordInbound(jid) {
        const e = this._entry(jid);
        e.inbound++;
        if (e.state === 'handshake_sent') e.state = 'handshake_complete';
        else if (e.state === 'stranger') e.state = 'known';
        return e.state;
    }

    markKnown(jid) { const e = this._entry(jid); e.state = 'known'; return e.state; }

    _strangerSendsToday(now) {
        const cutoff = now - this.config.warmupWindowMs;
        this.strangerSends = this.strangerSends.filter(t => t >= cutoff);
        return this.strangerSends.length;
    }

    canMessage(jid) {
        const e = this._entry(jid);
        const now = this.now();
        switch (e.state) {
            case 'known': return { allowed: true, reason: 'known', state: e.state };
            case 'handshake_complete':
                if (now - (e.handshakeAt || 0) >= this.config.handshakeMinDelayMs) return { allowed: true, reason: 'handshake_complete', state: e.state };
                return { allowed: false, reason: 'handshake_cooldown', state: e.state, retryAfterMs: this.config.handshakeMinDelayMs - (now - (e.handshakeAt || 0)) };
            case 'handshake_sent':
                return { allowed: false, reason: 'handshake_pending', state: e.state };
            default: // stranger
                if (this._strangerSendsToday(now) >= this.config.maxStrangerMessagesPerDay)
                    return { allowed: false, reason: 'stranger_daily_cap', state: e.state };
                return { allowed: true, reason: 'stranger_under_cap', state: e.state };
        }
    }

    recordOutbound(jid) {
        const e = this._entry(jid);
        const now = this.now();
        const verdict = this.canMessage(jid);
        if (!verdict.allowed) return verdict;
        if (e.state === 'stranger') this.strangerSends.push(now);
        e.outbound++;
        if (e.state === 'handshake_complete' && now - (e.handshakeAt || 0) >= this.config.handshakeMinDelayMs) e.state = 'known';
        return { allowed: true, reason: verdict.reason, state: e.state };
    }

    check(jid) { return this.canMessage(jid); }

    getStats() {
        const byState = { stranger: 0, handshake_sent: 0, handshake_complete: 0, known: 0 };
        for (const e of this.contacts.values()) byState[e.state] = (byState[e.state] || 0) + 1;
        return {
            tracked: this.contacts.size,
            byState,
            pendingHandshakes: byState.handshake_sent || 0,
            strangerSendsInWindow: this._strangerSendsToday(this.now()),
            maxStrangerMessagesPerDay: this.config.maxStrangerMessagesPerDay,
        };
    }
}

function createContactGraphWarmer(config) { return new ContactGraphWarmer(config); }

module.exports = { ContactGraphWarmer, createContactGraphWarmer, DEFAULT_CONTACT_GRAPH_CONFIG: DEFAULT_CONFIG };
