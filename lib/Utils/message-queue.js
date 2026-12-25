'use strict';
// MessageQueue — clean-room implementation of the priority/paced/retry
// queue mechanism documented by baileys-antiban v4.7 (MIT): priority
// ordering, per-message retry with exponential backoff + jitter, queue
// size cap, paced delivery (minimum interval between sends).
const { EventEmitter } = require('events');
const PRIORITY_ORDER = { high: 0, normal: 1, low: 2 };
const DEFAULT_CONFIG = {
    maxAttempts: 3,
    retryBaseDelayMs: 30000,
    maxQueueSize: 1000,
    priorityOrder: true,
    minIntervalMs: 0,
};

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

class MessageQueue extends EventEmitter {
    constructor(config = {}) {
        super();
        this.config = { ...DEFAULT_CONFIG, ...config };
        this.send = config.send;
        this.queue = [];
        this.processing = false;
        this.stopped = false;
        this.seq = 0;
        this.stats = { enqueued: 0, delivered: 0, failed: 0, retries: 0, dropped: 0 };
        this._lastSentAt = 0;
    }

    enqueue(item) {
        // item: { jid, content, priority?, send? } or a send function
        const normalized = typeof item === 'function'
            ? { send: item, priority: 'normal' }
            : { priority: 'normal', ...item };
        normalized.priority = PRIORITY_ORDER[normalized.priority] !== undefined ? normalized.priority : 'normal';
        normalized._seq = this.seq++;
        if (this.queue.length >= this.config.maxQueueSize) {
            this.stats.dropped++;
            const err = new Error('message queue full');
            err.code = 'QUEUE_FULL';
            this.emit('dropped', normalized);
            return Promise.reject(err);
        }
        this.stats.enqueued++;
        return new Promise((resolve, reject) => {
            normalized.resolve = resolve;
            normalized.reject = reject;
            this.queue.push(normalized);
            this._pump();
        });
    }

    size() { return this.queue.length; }
    getStats() { return { ...this.stats, pending: this.queue.length, processing: this.processing }; }

    async _pump() {
        if (this.processing || this.stopped) return;
        this.processing = true;
        try {
            while (this.queue.length && !this.stopped) {
                if (this.config.priorityOrder) {
                    this.queue.sort((a, b) => (PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]) || (a._seq - b._seq));
                }
                const item = this.queue.shift();
                await this._deliver(item);
                if (this.config.minIntervalMs > 0 && this.queue.length) {
                    const wait = this._lastSentAt + this.config.minIntervalMs - Date.now();
                    if (wait > 0) await sleep(wait);
                }
            }
        } finally {
            this.processing = false;
        }
    }

    async _deliver(item) {
        const sendFn = item.send || this.send;
        let attempt = 0;
        while (true) {
            attempt++;
            try {
                if (typeof sendFn !== 'function') throw new Error('message queue: no send function configured or provided');
                const result = await sendFn(item);
                this._lastSentAt = Date.now();
                this.stats.delivered++;
                this.emit('delivered', { item, result, attempts: attempt });
                item.resolve?.(result);
                return;
            } catch (err) {
                if (attempt >= this.config.maxAttempts || this.stopped) {
                    this.stats.failed++;
                    this.emit('failed', { item, error: err, attempts: attempt });
                    item.reject?.(err);
                    return;
                }
                this.stats.retries++;
                const backoff = this.config.retryBaseDelayMs * Math.pow(2, attempt - 1) + Math.random() * 250;
                this.emit('retry', { item, error: err, attempt, backoffMs: backoff });
                await sleep(backoff);
            }
        }
    }

    stop() {
        this.stopped = true;
        const pending = this.queue.splice(0);
        for (const item of pending) {
            const err = new Error('message queue stopped');
            err.code = 'QUEUE_STOPPED';
            item.reject?.(err);
        }
    }
    start() { this.stopped = false; this._pump(); }
}

function createMessageQueue(config) { return new MessageQueue(config); }

module.exports = { MessageQueue, createMessageQueue, DEFAULT_MESSAGE_QUEUE_CONFIG: DEFAULT_CONFIG };
