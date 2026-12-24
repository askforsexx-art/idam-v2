"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeLockManager = void 0;
const make_mutex_1 = require("./make-mutex");

const refKey = (r) => `${r.namespace}\u0000${r.id}`;

const makeLockManager = () => {
    const km = (0, make_mutex_1.makeKeyedMutex)();
    const heldCounts = new Map();
    const noteHeld = (key) => heldCounts.set(key, (heldCounts.get(key) ?? 0) + 1);
    const noteReleased = (key) => {
        const next = (heldCounts.get(key) ?? 1) - 1;
        if (next <= 0) heldCounts.delete(key);
        else heldCounts.set(key, next);
    };
    const withSingleLock = (key, work) => {
        return km.mutex(key, async () => {
            noteHeld(key);
            try {
                return await work();
            }
            finally {
                noteReleased(key);
            }
        });
    };
    return {
        withLock: (ref, work) => withSingleLock(refKey(ref), work),
        withLocks(refs, work) {
            if (refs.length === 0) return Promise.resolve().then(work);
            const keys = [...new Set(refs.map(refKey))].sort();
            const acquire = (i) => {
                const key = keys[i];
                return withSingleLock(key, i === keys.length - 1 ? work : () => acquire(i + 1));
            };
            return acquire(0);
        },
        isLocked(ref) {
            return heldCounts.has(refKey(ref));
        }
    };
};
exports.makeLockManager = makeLockManager;
