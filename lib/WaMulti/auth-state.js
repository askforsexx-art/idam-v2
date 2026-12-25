// Ported from wa-multi (MIT) for IDAM-Baileys. Batch J-13 leftover integration.
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.serialize = serialize;
exports.deserialize = deserialize;
exports.isPaired = isPaired;
exports.readCreds = readCreds;
exports.isUserPairedInStore = isUserPairedInStore;
exports.loadAuthState = loadAuthState;
exports.serializeCreds = serializeCreds;
const baileys_1 = { initAuthCreds: require("../Utils/auth-utils").initAuthCreds, proto: require("../../WAProto").proto };
const logger_js_1 = __importDefault(require("./logger.js"));
const isRecord = (value) => value !== null && typeof value === 'object';
/**
 * JSON with binary support. Bytes are stored as base64 (much smaller than number arrays).
 * The replacer reads the RAW value via `this[key]`, because JSON.stringify calls
 * Buffer#toJSON first and would otherwise turn every Buffer into a huge number array.
 */
function serialize(value) {
    return JSON.stringify(value, function (key, current) {
        const raw = this[key];
        if (raw instanceof Uint8Array) {
            return {
                __waB64: Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength).toString('base64'),
                __waBuffer: Buffer.isBuffer(raw),
            };
        }
        return current;
    });
}
/** Reads the new format and the older formats (number arrays, Baileys BufferJSON). */
function deserialize(value) {
    return JSON.parse(value, (_key, current) => {
        if (!isRecord(current))
            return current;
        if (typeof current.__waB64 === 'string') {
            const buffer = Buffer.from(current.__waB64, 'base64');
            return current.__waBuffer ? buffer : new Uint8Array(buffer);
        }
        if (Array.isArray(current.__waBytes)) {
            const bytes = Uint8Array.from(current.__waBytes);
            return current.__waBuffer ? Buffer.from(bytes) : bytes;
        }
        if (current.type === 'Buffer' && typeof current.data === 'string') {
            return Buffer.from(current.data, 'base64');
        }
        if (current.type === 'Buffer' && Array.isArray(current.data)) {
            return Buffer.from(current.data);
        }
        return current;
    });
}
/**
 * True once the account is really linked. `registered` alone is not reliable for
 * multi-device pairing, so `me + account` (set at pair-success) also counts.
 */
function isPaired(creds) {
    return creds.registered === true || Boolean(creds.me?.id && creds.account);
}
/** Stops a half-empty creds object from silently being used (would break the session). */
function assertCredsShape(creds, userId) {
    if (!creds.noiseKey || !creds.signedIdentityKey || !creds.signedPreKey) {
        throw new Error(`Saved credentials for "${userId}" are incomplete or corrupted.`);
    }
}
async function readCreds(store, userId) {
    const saved = await store.get(userId, 'creds');
    return saved ? deserialize(saved) : undefined;
}
async function isUserPairedInStore(store, userId) {
    const creds = await readCreds(store, userId);
    return creds !== undefined && isPaired(creds);
}
async function readMany(store, userId, recordKeys) {
    if (store.getMany)
        return store.getMany(userId, recordKeys);
    const entries = await Promise.all(recordKeys.map(async (key) => [key, await store.get(userId, key)]));
    return new Map(entries.filter((e) => e[1] !== undefined));
}
async function loadAuthState(store, userId) {
    const saved = await readCreds(store, userId);
    if (saved)
        assertCredsShape(saved, userId);
    const creds = saved ?? (0, baileys_1.initAuthCreds)();
    if (!saved)
        await store.setMany(userId, [{ key: 'creds', value: serialize(creds) }]);
    const keys = {
        get: async (type, ids) => {
            const result = {};
            if (ids.length === 0)
                return result;
            const recordKeys = ids.map((id) => `key:${type}:${id}`);
            const stored = await readMany(store, userId, recordKeys);
            ids.forEach((id, index) => {
                const raw = stored.get(recordKeys[index]);
                if (raw === undefined)
                    return;
                try {
                    let value = deserialize(raw);
                    // Baileys expects a protobuf instance here (same as useMultiFileAuthState).
                    if (type === 'app-state-sync-key' && value) {
                        value = baileys_1.proto.Message.AppStateSyncKeyData.fromObject(value);
                    }
                    result[id] = value;
                }
                catch {
                    // One unreadable key must not break the whole batch; Baileys treats it as missing.
                    logger_js_1.default.warn(`Skipping unreadable key ${type}:${id}`, userId);
                }
            });
            return result;
        },
        set: async (data) => {
            const records = Object.entries(data)
                .flatMap(([type, values]) => Object.entries(values ?? {}).map(([id, value]) => ({
                key: `key:${type}:${id}`,
                value: value === null || value === undefined ? null : serialize(value),
            })));
            if (records.length > 0)
                await store.setMany(userId, records);
        },
        clear: async () => {
            await store.deleteKeys(userId, 'key:');
        },
    };
    return { creds, keys };
}
function serializeCreds(creds) {
    return serialize(creds);
}
