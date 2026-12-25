"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOutboundSendScheduler = void 0;
const boom_1 = require("@hapi/boom");
/*
 * Outbound send scheduler - clean-room implementation for IDAM Baileys.
 * Bounded queueing with per-chat FIFO, cross-chat concurrency, global pacing
 * interval, pause/resume/drain/close, and queue metrics. Direct sock.sendMessage
 * calls are unaffected - this only schedules work enqueued through it.
 */
const DEFAULTS = Object.freeze({ maxConcurrent: 4, minIntervalMs: 0, maxQueueSize: 1000 });
const MAX_CONCURRENCY = 256;
const MAX_TIMER_MS = 2147483647;

const fail = (message) => { throw new boom_1.Boom(`createOutboundSendScheduler: ${message}`, { statusCode: 400 }); };

const validateConfig = (input) => {
    if (!input || typeof input !== 'object' || Array.isArray(input)) fail('options must be an object');
    const allowed = new Set(['maxConcurrent', 'minIntervalMs', 'maxQueueSize', 'onEvent']);
    for (const key of Object.keys(input)) {
        if (!allowed.has(key)) fail(`unknown option "${key}"`);
    }
    const next = { ...DEFAULTS };
    for (const key of ['maxConcurrent', 'minIntervalMs', 'maxQueueSize']) {
        if (!Object.hasOwn(input, key)) continue;
        const value = input[key];
        if (!Number.isSafeInteger(value)) fail(`${key} must be an integer`);
        if (key === 'maxConcurrent' && (value < 1 || value > MAX_CONCURRENCY)) fail(`maxConcurrent must be between 1 and ${MAX_CONCURRENCY}`);
        if (key === 'minIntervalMs' && (value < 0 || value > MAX_TIMER_MS)) fail(`minIntervalMs must be between 0 and ${MAX_TIMER_MS}`);
        if (key === 'maxQueueSize' && value < 1) fail('maxQueueSize must be a positive integer');
        next[key] = value;
    }
    if (Object.hasOwn(input, 'onEvent')) {
        if (input.onEvent !== undefined && typeof input.onEvent !== 'function') fail('onEvent must be a function');
        next.onEvent = input.onEvent;
    }
    return next;
};

const createOutboundSendScheduler = (sock, options = {}) => {
    if (!sock || typeof sock.sendMessage !== 'function') fail('requires a socket with sendMessage()');
    const config = validateConfig(options);
    const queue = [];
    const activeJids = new Set();
    const idleWaiters = new Set();
    const stats = { accepted: 0, started: 0, completed: 0, failed: 0, rejected: 0, discarded: 0 };
    let inFlight = 0;
    let paused = false;
    let closed = false;
    let lastStartedAt = 0;
    let timer = null;
    let seq = 0;

    const emitEvent = (type, job) => {
        try { config.onEvent?.(type, { id: job?.id, jid: job?.jid, stats: { ...stats }, queued: queue.length, inFlight }); } catch { }
    };
    const notifyIdle = () => {
        if (inFlight === 0 && queue.length === 0) {
            for (const resolve of idleWaiters) resolve();
            idleWaiters.clear();
        }
    };
    const schedulePump = () => {
        if (timer || paused || closed) return;
        const wait = config.minIntervalMs > 0 ? Math.max(0, lastStartedAt + config.minIntervalMs - Date.now()) : 0;
        timer = setTimeout(() => { timer = null; pump(); }, wait);
        if (typeof timer.unref === 'function') timer.unref();
    };
    function pump() {
        if (paused || closed) return;
        while (inFlight < config.maxConcurrent && queue.length > 0) {
            const idx = queue.findIndex(job => !activeJids.has(job.jid));
            if (idx === -1) break;
            const job = queue.splice(idx, 1)[0];
            const wait = config.minIntervalMs > 0 ? lastStartedAt + config.minIntervalMs - Date.now() : 0;
            if (wait > 0) {
                queue.unshift(job);
                schedulePump();
                return;
            }
            runJob(job);
        }
    }
    const runJob = (job) => {
        inFlight++;
        activeJids.add(job.jid);
        stats.started++;
        lastStartedAt = Date.now();
        emitEvent('started', job);
        (async () => {
            try {
                const result = await sock.sendMessage(job.jid, job.content, job.options);
                stats.completed++;
                emitEvent('completed', job);
                job.resolve(result);
            } catch (error) {
                stats.failed++;
                emitEvent('failed', job);
                job.reject(error);
            } finally {
                inFlight--;
                activeJids.delete(job.jid);
                pump();
                notifyIdle();
            }
        })();
    };

    const enqueue = (jid, content, opts = {}) => {
        if (closed) {
            stats.rejected++;
            return Promise.reject(new boom_1.Boom('createOutboundSendScheduler: scheduler is closed', { statusCode: 400 }));
        }
        if (queue.length >= config.maxQueueSize) {
            stats.rejected++;
            return Promise.reject(new boom_1.Boom(`createOutboundSendScheduler: queue full (maxQueueSize ${config.maxQueueSize})`, { statusCode: 429 }));
        }
        if (typeof jid !== 'string' || !jid) {
            stats.rejected++;
            return Promise.reject(new boom_1.Boom('createOutboundSendScheduler: jid must be a non-empty string', { statusCode: 400 }));
        }
        stats.accepted++;
        return new Promise((resolve, reject) => {
            const job = { id: `out_${Date.now()}_${++seq}`, jid, content, options: opts, resolve, reject };
            queue.push(job);
            emitEvent('enqueued', job);
            pump();
        });
    };

    return {
        enqueue,
        send: enqueue,
        pause() { paused = true; },
        resume() {
            paused = false;
            pump();
        },
        drain() {
            if (inFlight === 0 && queue.length === 0) return Promise.resolve();
            return new Promise(resolve => idleWaiters.add(resolve));
        },
        close() {
            closed = true;
            if (timer) { clearTimeout(timer); timer = null; }
            const discarded = queue.splice(0, queue.length);
            for (const job of discarded) {
                stats.discarded++;
                job.reject(new boom_1.Boom('createOutboundSendScheduler: scheduler closed before send', { statusCode: 400 }));
            }
            notifyIdle();
        },
        stats: () => ({ ...stats, queued: queue.length, inFlight, paused, closed })
    };
};
exports.createOutboundSendScheduler = createOutboundSendScheduler;
