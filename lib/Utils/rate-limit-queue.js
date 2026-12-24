"use strict";
// IDAM-Baileys — internal send queue (pattern ported from Khyz-Baileys anti
// rate-limit: opt-in config.rateLimit + lazy queueing of sendMessage calls).
// Implemented dependency-free (no p-queue) so it works in this CJS package:
// concurrency slots + interval cap (messagesPerSecond) + optional jitter.
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitQueue = void 0;
exports.createRateLimitQueue = createRateLimitQueue;

class RateLimitQueue {
    constructor({ messagesPerSecond = 1, concurrency = 1, jitterMs = 0, maxQueue = 0 } = {}) {
        this.messagesPerSecond = Math.max(1, messagesPerSecond || 1);
        this.concurrency = Math.max(1, concurrency || 1);
        this.jitterMs = Math.max(0, jitterMs || 0);
        this.maxQueue = Math.max(0, maxQueue || 0); // 0 = unbounded
        this._queue = [];
        this._running = 0;
        this._windowStart = Date.now();
        this._windowCount = 0;
        this._timer = null;
        this._idleResolvers = [];
    }
    get pending() { return this._queue.length; }
    get size() { return this._queue.length + this._running; }
    add(fn) {
        if (this.maxQueue > 0 && this._queue.length >= this.maxQueue) {
            const err = new Error(`rate-limit queue full (max ${this.maxQueue} waiting)`);
            err.code = 'QUEUE_FULL';
            return Promise.reject(err);
        }
        return new Promise((resolve, reject) => {
            this._queue.push({ fn, resolve, reject });
            this._pump();
        });
    }
    onIdle() {
        if (this.size === 0) return Promise.resolve();
        return new Promise(resolve => this._idleResolvers.push(resolve));
    }
    clear() {
        const err = new Error('rate-limit queue cleared');
        err.code = 'QUEUE_CLEARED';
        for (const job of this._queue.splice(0)) job.reject(err);
        this._checkIdle();
    }
    _checkIdle() {
        if (this.size === 0 && this._idleResolvers.length) {
            const rs = this._idleResolvers.splice(0);
            for (const r of rs) r();
        }
    }
    _pump() {
        while (this._running < this.concurrency && this._queue.length) {
            const now = Date.now();
            if (now - this._windowStart >= 1000) { this._windowStart = now; this._windowCount = 0; }
            if (this._windowCount >= this.messagesPerSecond) {
                if (!this._timer) {
                    const wait = Math.max(1, 1000 - (now - this._windowStart));
                    this._timer = setTimeout(() => { this._timer = null; this._windowStart = Date.now(); this._windowCount = 0; this._pump(); }, wait);
                }
                return;
            }
            const job = this._queue.shift();
            this._windowCount++;
            this._running++;
            const run = async () => {
                try { job.resolve(await job.fn()); }
                catch (e) { job.reject(e); }
                finally {
                    this._running--;
                    this._pump();
                    this._checkIdle();
                }
            };
            if (this.jitterMs > 0) {
                setTimeout(run, Math.floor(Math.random() * this.jitterMs));
            } else run();
        }
        this._checkIdle();
    }
}
exports.RateLimitQueue = RateLimitQueue;
function createRateLimitQueue(options) { return new RateLimitQueue(options); }
