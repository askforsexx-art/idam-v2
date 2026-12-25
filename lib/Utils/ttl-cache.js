'use strict';

Object.defineProperty(exports, "__esModule", { value: true });
exports.TTLCache = exports.TtlCache = exports.startExpiring = exports.stopExpiring = void 0;
 
const lru_cache_1 = require("lru-cache");
const index_js_1 = require("../Defaults/index");
const asKey = (key) => (typeof key === 'string' ? key : String(key));
const toMilliseconds = (seconds) => {
    const value = Number(seconds);
    return Number.isFinite(value) && value > 0 ? Math.round(value * 1000) : 0;
};
class TTLCache {
    #store;
    #ttl;
    #hits = 0;
    #misses = 0;
    constructor({ stdTTL = 0, maxKeys, max, ttl } = {}) {
        this.#ttl = ttl !== undefined ? Number(ttl) || 0 : toMilliseconds(stdTTL);
        const limit = Number(max ?? maxKeys);
        this.#store = new lru_cache_1.LRUCache({
            max: Number.isFinite(limit) && limit > 0 ? limit : index_js_1.DEFAULT_CACHE_MAX_KEYS,
            ...(this.#ttl ? { ttl: this.#ttl, ttlAutopurge: true } : {})
        });
    }
    get(key) {
        const value = this.#store.get(asKey(key));
        if (value === undefined) {
            this.#misses += 1;
        }
        else {
            this.#hits += 1;
        }
        return value;
    }
    set(key, value, ttl) {
        const override = toMilliseconds(ttl);
        this.#store.set(asKey(key), value, override ? { ttl: override } : undefined);
        return true;
    }
    has(key) {
        return this.#store.has(asKey(key));
    }
    del(keys) {
        const list = Array.isArray(keys) ? keys : [keys];
        let removed = 0;
        for (const key of list) {
            if (this.#store.delete(asKey(key))) {
                removed += 1;
            }
        }
        return removed;
    }
    take(key) {
        const value = this.get(key);
        this.del(key);
        return value;
    }
    mget(keys) {
        const found = {};
        for (const key of Array.isArray(keys) ? keys : [keys]) {
            const value = this.get(key);
            if (value !== undefined) {
                found[key] = value;
            }
        }
        return found;
    }
    mset(list) {
        for (const item of list ?? []) {
            this.set(item.key, item.value ?? item.val, item.ttl);
        }
        return true;
    }
    keys() {
        return [...this.#store.keys()];
    }
    flushAll() {
        this.#store.clear();
        this.#hits = 0;
        this.#misses = 0;
    }
    getStats() {
        return { hits: this.#hits, misses: this.#misses, keys: this.#store.size, ksize: 0, vsize: 0 };
    }
    close() {
        this.#store.clear();
    }
    on() {
        return this;
    }
    off() {
        return this;
    }
    removeAllListeners() {
        return this;
    }
    get size() {
        return this.#store.size;
    }
}
exports.TTLCache = TTLCache;
exports.default = TTLCache;


const { AsyncLocalStorage } = require('async_hooks');
const SWEEP_INTERVAL_MS = 30000;
const SWEEP_BATCH_SIZE = 2000;
const expiring = new Set();
const references = new WeakMap();
let sweepTimer;
let sweeping = false;
const runDetached = typeof AsyncLocalStorage.snapshot === 'function' ? AsyncLocalStorage.snapshot() : (fn) => fn();
const forgetRef = (reference) => {
    expiring.delete(reference);
    if (!expiring.size) {
        clearInterval(sweepTimer);
        sweepTimer = undefined;
    }
};
function* expireAll() {
    const now = performance.now();
    const budget = { remaining: SWEEP_BATCH_SIZE };
    for (const reference of expiring) {
        const cache = reference.deref();
        if (!cache) {
            forgetRef(reference);
            continue;
        }
        const steps = cache.expire(now, budget);
        if (steps) {
            while (!steps.next().done) {
                yield;
                budget.remaining = SWEEP_BATCH_SIZE;
            }
        }
        else if (budget.remaining <= 0) {
            yield;
            budget.remaining = SWEEP_BATCH_SIZE;
        }
    }
}
const runSweep = (sweep) => {
    sweeping = !sweep.next().done;
    if (sweeping) {
        const imm = setImmediate(runSweep, sweep);
        imm.unref?.();
    }
};
const startExpiring = (cache) => {
    if (references.has(cache))
        return;
    const reference = new WeakRef(cache);
    references.set(cache, reference);
    expiring.add(reference);
    if (!sweepTimer) {
        runDetached(() => {
            sweepTimer = setInterval(() => {
                if (!sweeping)
                    runSweep(expireAll());
            }, SWEEP_INTERVAL_MS);
            sweepTimer.unref?.();
        });
    }
};
exports.startExpiring = startExpiring;
const stopExpiring = (cache) => {
    const reference = references.get(cache);
    if (!reference)
        return;
    references.delete(cache);
    forgetRef(reference);
};
exports.stopExpiring = stopExpiring;
class TtlCache {
    constructor(options) {
        this.options = options;
        this._entries = undefined;
        this._canExpire = false;
    }
    get size() {
        return this._entries?.size ?? 0;
    }
    get(key) {
        const entry = this._entries?.get(key);
        if (!entry)
            return;
        const now = performance.now();
        if (entry.expiresAt > now) {
            if (this.options.updateAgeOnGet && entry.ttl > 0) {
                entry.expiresAt = now + entry.ttl * 1000;
            }
            return entry.value;
        }
        this.del(key);
    }
    set(key, value, ttl = this.options.stdTTL) {
        this._entries ??= new Map();
        this._entries.set(key, {
            value,
            expiresAt: ttl > 0 ? performance.now() + ttl * 1000 : Infinity,
            ttl
        });
        if (ttl > 0) {
            this._canExpire = true;
            startExpiring(this);
        }
        return true;
    }
    del(key) {
        const deleted = this._entries?.delete(key) ? 1 : 0;
        this._releaseIfEmpty();
        return deleted;
    }
    async mget(keys) {
        const found = Object.create(null);
        for (const key of keys) {
            const value = this.get(key);
            if (value !== undefined)
                found[key] = value;
        }
        return found;
    }
    mset(entries) {
        for (const { key, value } of entries)
            this.set(key, value);
        return true;
    }
    mdel(keys) {
        let deleted = 0;
        for (const key of keys)
            deleted += this.del(key);
        return deleted;
    }
    flushAll() {
        this._entries?.clear();
        this._releaseIfEmpty();
    }
    close() {
        this.flushAll();
    }
    expire(now, budget = { remaining: SWEEP_BATCH_SIZE }) {
        const entries = this._entries;
        if (!entries)
            return;
        const count = entries.size;
        this._canExpire = false;
        if (count <= budget.remaining) {
            entries.forEach(({ expiresAt }, key) => {
                if (expiresAt <= now)
                    entries.delete(key);
                else if (expiresAt !== Infinity)
                    this._canExpire = true;
            });
            budget.remaining -= count;
            this._stopIfDone();
            return;
        }
        return this._expireChunked(now, budget);
    }
    *_expireChunked(now, budget) {
        const entries = this._entries;
        if (entries) {
            for (const [key, { expiresAt }] of entries) {
                if (expiresAt <= now)
                    entries.delete(key);
                else if (expiresAt !== Infinity)
                    this._canExpire = true;
                if (--budget.remaining <= 0)
                    yield;
            }
        }
        this._stopIfDone();
    }
    _stopIfDone() {
        this._releaseIfEmpty();
        if (!this._canExpire)
            stopExpiring(this);
    }
    _releaseIfEmpty() {
        if (this._entries?.size)
            return;
        this._entries = undefined;
        stopExpiring(this);
    }
}
exports.TtlCache = TtlCache;
