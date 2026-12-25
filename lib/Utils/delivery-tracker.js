'use strict';
// DeliveryTracker — clean-room implementation of the mechanism
// documented by baileys-antiban v4.7 (MIT): tracks sent -> delivered ->
// read progression per message/JID over a sliding window, plus failure
// counts, so delivery health is observable per contact.
const DEFAULT_CONFIG = { windowMs: 3600000, maxTracked: 10000 };

class DeliveryTracker {
    constructor(config = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
        this.messages = new Map(); // id -> { jid, sentAt, deliveredAt, readAt, failed }
        this.failures = []; // { jid, at }
    }

    _prune(now) {
        const cutoff = now - this.config.windowMs;
        for (const [id, m] of this.messages) if (m.sentAt < cutoff) this.messages.delete(id);
        while (this.failures.length && this.failures[0].at < cutoff) this.failures.shift();
        if (this.messages.size > this.config.maxTracked) {
            const first = this.messages.keys().next().value;
            if (first !== undefined) this.messages.delete(first);
        }
    }

    trackSent(id, jid, at = Date.now()) {
        this._prune(at);
        this.messages.set(id, { jid: jid || null, sentAt: at, deliveredAt: null, readAt: null, failed: false });
        return this.getMessage(id);
    }

    trackDelivered(id, at = Date.now()) {
        const m = this.messages.get(id);
        if (m && !m.deliveredAt) m.deliveredAt = at;
        return this.getMessage(id);
    }

    trackRead(id, at = Date.now()) {
        const m = this.messages.get(id);
        if (m) { if (!m.deliveredAt) m.deliveredAt = at; if (!m.readAt) m.readAt = at; }
        return this.getMessage(id);
    }

    recordFailure(jid, at = Date.now()) {
        this._prune(at);
        this.failures.push({ jid: jid || null, at });
    }

    markFailed(id, at = Date.now()) {
        const m = this.messages.get(id);
        if (m) m.failed = true;
        this.recordFailure(m?.jid, at);
    }

    getMessage(id) {
        const m = this.messages.get(id);
        if (!m) return null;
        return {
            ...m,
            delivered: !!m.deliveredAt,
            read: !!m.readAt,
            deliveryMs: m.deliveredAt ? m.deliveredAt - m.sentAt : null,
            readMs: m.readAt ? m.readAt - m.sentAt : null,
        };
    }

    getStats(jid) {
        const now = Date.now();
        this._prune(now);
        let sent = 0, delivered = 0, read = 0, failedMsgs = 0;
        let deliverySum = 0, deliveryN = 0, readSum = 0, readN = 0;
        for (const m of this.messages.values()) {
            if (jid && m.jid !== jid) continue;
            sent++;
            if (m.failed) failedMsgs++;
            if (m.deliveredAt) { delivered++; deliverySum += m.deliveredAt - m.sentAt; deliveryN++; }
            if (m.readAt) { read++; readSum += m.readAt - m.sentAt; readN++; }
        }
        const failures = this.failures.filter(f => !jid || f.jid === jid).length;
        return {
            windowMs: this.config.windowMs,
            tracked: this.messages.size,
            sent,
            delivered,
            read,
            failedMessages: failedMsgs,
            failures,
            deliveryRate: sent ? delivered / sent : null,
            readRate: sent ? read / sent : null,
            avgDeliveryMs: deliveryN ? Math.round(deliverySum / deliveryN) : null,
            avgReadMs: readN ? Math.round(readSum / readN) : null,
        };
    }

    reset() { this.messages.clear(); this.failures = []; }
}

function createDeliveryTracker(config) { return new DeliveryTracker(config); }

module.exports = { DeliveryTracker, createDeliveryTracker, DEFAULT_DELIVERY_TRACKER_CONFIG: DEFAULT_CONFIG };
