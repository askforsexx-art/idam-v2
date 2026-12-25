"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimiter = void 0;
/**
 * RateLimiter - anti-ban pacing calculator. Ported from Waie/Edgar Baileys (MIT) Utils/rate-limiter.js (ESM -> CJS).
 * Pure calculator: call getDelay()/reserve() before sending, record() after. Does not touch the socket.
 */
const TIME_CONSTANTS = {
    MS_PER_SECOND: 1000,
    MS_PER_MINUTE: 60000,
    MS_PER_HOUR: 3600000,
    MS_PER_DAY: 86400000,
    BURST_RESET_MS: 30000,
    IDENTICAL_WINDOW_MS: 3600000
};
const DEFAULT_CONFIG = {
    maxPerMinute: 8,
    maxPerHour: 200,
    maxPerDay: 1500,
    minDelayMs: 1500,
    maxDelayMs: 5000,
    newChatDelayMs: 3000,
    maxIdenticalMessages: 3,
    burstAllowance: 3,
    identicalMessageWindowMs: TIME_CONSTANTS.IDENTICAL_WINDOW_MS
};

class RateLimiter {
    constructor(config = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
        this.messages = [];
        this.identicalCount = new Map();
        this.knownChats = new Set();
        this.burstCount = 0;
        this.lastMessageTime = 0;
    }
    async getDelay(recipient, content) {
        const now = Date.now();
        this.cleanup(now);
        const text = typeof content === 'string' ? content : String(content ?? '');
        const contentHash = this.hashContent(text);
        const dayMessages = this.messages.filter(m => now - m.timestamp < TIME_CONSTANTS.MS_PER_DAY);
        if (dayMessages.length >= this.config.maxPerDay) return -1;
        const hourMessages = this.messages.filter(m => now - m.timestamp < TIME_CONSTANTS.MS_PER_HOUR);
        if (hourMessages.length >= this.config.maxPerHour) {
            hourMessages.sort((a, b) => a.timestamp - b.timestamp);
            const oldestInHour = hourMessages[0];
            const d = oldestInHour ? oldestInHour.timestamp + TIME_CONSTANTS.MS_PER_HOUR - now : TIME_CONSTANTS.MS_PER_HOUR;
            return Math.max(d, TIME_CONSTANTS.MS_PER_MINUTE);
        }
        const minuteMessages = this.messages.filter(m => now - m.timestamp < TIME_CONSTANTS.MS_PER_MINUTE);
        if (minuteMessages.length >= this.config.maxPerMinute) {
            minuteMessages.sort((a, b) => a.timestamp - b.timestamp);
            const oldestInMinute = minuteMessages[0];
            const d = oldestInMinute ? oldestInMinute.timestamp + TIME_CONSTANTS.MS_PER_MINUTE - now : TIME_CONSTANTS.MS_PER_MINUTE;
            return Math.max(d, TIME_CONSTANTS.MS_PER_SECOND);
        }
        const tracker = this.identicalCount.get(contentHash);
        if (tracker && now - tracker.firstSeen < this.config.identicalMessageWindowMs && tracker.count >= this.config.maxIdenticalMessages) {
            return -1;
        }
        let delay = 0;
        if (this.burstCount < this.config.burstAllowance) {
            this.burstCount++;
            delay = this.jitter(this.config.minDelayMs * 0.5, this.config.minDelayMs);
        } else {
            delay = this.jitter(this.config.minDelayMs, this.config.maxDelayMs);
        }
        const isInterop = typeof recipient === 'string' && recipient.endsWith('@interop');
        if (!this.knownChats.has(recipient) || isInterop) {
            delay += this.jitter(this.config.newChatDelayMs * 0.5, this.config.newChatDelayMs);
        }
        const timeSinceLast = now - this.lastMessageTime;
        if (timeSinceLast < this.config.minDelayMs) {
            delay = Math.max(delay, this.config.minDelayMs - timeSinceLast);
        }
        const typingDelay = Math.min(text.length * 30, 3000);
        delay += this.jitter(typingDelay * 0.5, typingDelay);
        return Math.round(delay);
    }
    record(recipient, content) {
        const now = Date.now();
        if (this.messages.length > 0 && now - this.messages[0].timestamp > TIME_CONSTANTS.MS_PER_DAY) {
            this.cleanup(now);
        }
        const text = typeof content === 'string' ? content : String(content ?? '');
        const contentHash = this.hashContent(text);
        const timeSinceLast = now - this.lastMessageTime;
        if (timeSinceLast > TIME_CONSTANTS.BURST_RESET_MS) this.burstCount = 0;
        this.messages.push({ timestamp: now, recipient, contentHash });
        this.knownChats.add(recipient);
        this.lastMessageTime = now;
        const tracker = this.identicalCount.get(contentHash);
        if (tracker) {
            if (now - tracker.firstSeen < this.config.identicalMessageWindowMs) {
                tracker.count++;
                tracker.lastSeen = now;
            } else {
                this.identicalCount.set(contentHash, { count: 1, firstSeen: now, lastSeen: now });
            }
        } else {
            this.identicalCount.set(contentHash, { count: 1, firstSeen: now, lastSeen: now });
        }
    }
    async reserve(recipient, content) {
        const delay = await this.getDelay(recipient, content);
        if (delay === -1) return -1;
        this.record(recipient, content);
        return delay;
    }
    getStats() {
        const now = Date.now();
        this.cleanup(now);
        return {
            lastMinute: this.messages.filter(m => now - m.timestamp < TIME_CONSTANTS.MS_PER_MINUTE).length,
            lastHour: this.messages.filter(m => now - m.timestamp < TIME_CONSTANTS.MS_PER_HOUR).length,
            lastDay: this.messages.filter(m => now - m.timestamp < TIME_CONSTANTS.MS_PER_DAY).length,
            limits: { perMinute: this.config.maxPerMinute, perHour: this.config.maxPerHour, perDay: this.config.maxPerDay },
            knownChats: this.knownChats.size
        };
    }
    getKnownChats() {
        return this.knownChats;
    }
    restoreKnownChats(chats) {
        for (const jid of chats || []) this.knownChats.add(jid);
    }
    cleanup(now) {
        this.messages = this.messages.filter(m => now - m.timestamp < TIME_CONSTANTS.MS_PER_DAY);
        for (const [hash, tracker] of this.identicalCount.entries()) {
            if (now - tracker.lastSeen > this.config.identicalMessageWindowMs) this.identicalCount.delete(hash);
        }
    }
    jitter(min, max) {
        const u1 = Math.random();
        const u2 = Math.random();
        const normal = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        const normalized = (normal + 3) / 6;
        const clamped = Math.max(0, Math.min(1, normalized));
        return Math.round(min + clamped * (max - min));
    }
    hashContent(content) {
        let hash = 0;
        for (let i = 0; i < content.length; i++) {
            const char = content.charCodeAt(i);
            hash = (hash << 5) - hash + char;
            hash |= 0;
        }
        return hash.toString(36);
    }
}
exports.RateLimiter = RateLimiter;
