'use strict';
// Minimal async Mutex/Semaphore + keyed mutex (clean-room; replaces the
// `async-mutex` dependency used by xbaileys' internal mutex helpers).
class Mutex {
    constructor() { this._locked = false; this._queue = []; }
    isLocked() { return this._locked; }
    acquire() {
        return new Promise((resolve) => {
            const grant = () => { this._locked = true; resolve(() => this.release()); };
            if (!this._locked) grant(); else this._queue.push(grant);
        });
    }
    release() {
        this._locked = false;
        const next = this._queue.shift();
        if (next) next();
    }
    async waitForUnlock() { if (this._locked) await this.acquire().then(r => r()); }
    async runExclusive(fn) {
        const release = await this.acquire();
        try { return await fn(); } finally { release(); }
    }
    withLock(fn) { return this.runExclusive(fn); }
}

class Semaphore {
    constructor(count = 1) { this._permits = count; this._queue = []; }
    acquire() {
        return new Promise((resolve) => {
            const grant = () => { this._permits--; resolve(() => this.release()); };
            if (this._permits > 0) grant(); else this._queue.push(grant);
        });
    }
    release() {
        this._permits++;
        const next = this._queue.shift();
        if (next) next();
    }
    async runExclusive(fn) {
        const release = await this.acquire();
        try { return await fn(); } finally { release(); }
    }
}

function makeMutex() { return new Mutex(); }
function makeKeyedMutex() {
    const map = new Map();
    const mutexFor = (key) => {
        if (!map.has(key)) map.set(key, new Mutex());
        return map.get(key);
    };
    return {
        mutexFor,
        run: (key, fn) => mutexFor(key).runExclusive(fn),
        withLock: (key, fn) => mutexFor(key).runExclusive(fn),
        delete: (key) => map.delete(key),
        size: () => map.size,
    };
}

module.exports = { Mutex, Semaphore, makeMutex, makeKeyedMutex };
