"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { makeAuthStateFromStore } = require('./auth-store');

const useInMemoryAuthState = async () => {
    const data = new Map();
    const keyOf = (type, id) => `${type}:${id}`;
    const store = {
        read: async (type, id) => data.get(keyOf(type, id)) ?? null,
        readMany: async (type, ids) => {
            const out = {};
            for (const id of ids) out[id] = data.get(keyOf(type, id)) ?? null;
            return out;
        },
        write: async (type, id, value) => {
            if (value === null || value === undefined) data.delete(keyOf(type, id));
            else data.set(keyOf(type, id), value);
        },
        apply: async (writes, removals) => {
            for (const { type, id, value } of writes) data.set(keyOf(type, id), value);
            for (const { type, id } of removals) data.delete(keyOf(type, id));
        },
        clear: async () => data.clear(),
        close: async () => {},
        dump: () => Object.fromEntries(data)
    };
    const { state, saveCreds, clearAuth, close } = await makeAuthStateFromStore(store);
    return { state, saveCreds, clearAuthState: clearAuth, close, store };
};
const useMemoryAuthState = useInMemoryAuthState;

exports.useInMemoryAuthState = useInMemoryAuthState;
exports.useMemoryAuthState = useMemoryAuthState;
