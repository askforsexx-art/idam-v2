"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasKeyvAuth = exports.useKeyvAuthState = void 0;
const index_js_1 = require("../../WAProto/index.js");
const auth_utils_js_1 = require("./auth-utils.js");
const generics_js_1 = require("./generics.js");
const logger_js_1 = __importDefault(require("./logger.js"));
const loadKeyv = async () => {
    try {
        return (await Promise.resolve().then(() => __importStar(require('keyv')))).Keyv;
    }
    catch (cause) {
        throw new Error('useKeyvAuthState requires the optional "keyv" package: npm i keyv', { cause });
    }
};
const makeKeyv = (Keyv, backend, namespace) => {
    if (backend instanceof Keyv)
        return backend;
    if (backend && typeof backend === 'object' && typeof backend.get === 'function' && typeof backend.set === 'function') {
        return new Keyv({ store: backend, namespace });
    }
    throw new Error('useKeyvAuthState: backend must be a Keyv instance or a Keyv store adapter');
};
const useKeyvAuthState = async (sessionId, backend, options = {}) => {
    const { namespace = sessionId } = options;
    const Keyv = await loadKeyv();
    const keyv = makeKeyv(Keyv, backend, namespace);
    keyv.on?.('error', err => logger_js_1.default.warn({ err: err?.message, namespace }, '[Auth] keyv store error'));
    const key = (type, id) => `${type}:${id}`;
    const credsKey = 'creds';
    const storedCreds = await keyv.get(credsKey).catch(() => undefined);
    const creds = storedCreds ? JSON.parse(storedCreds, generics_js_1.BufferJSON.reviver) : (0, auth_utils_js_1.initAuthCreds)();
    const state = {
        creds,
        keys: {
            get: async (type, ids) => {
                if (!ids.length)
                    return {};
                const raws = await Promise.all(ids.map(id => keyv.get(key(type, id)).catch(() => undefined)));
                const data = {};
                for (let i = 0; i < ids.length; i++) {
                    if (raws[i] == null)
                        continue;
                    const value = JSON.parse(raws[i], generics_js_1.BufferJSON.reviver);
                    data[ids[i]] = type === 'app-state-sync-key' ? index_js_1.proto.Message.AppStateSyncKeyData.fromObject(value) : value;
                }
                return data;
            },
            set: async (data) => {
                const jobs = [];
                for (const type in data) {
                    for (const id in data[type]) {
                        const value = data[type][id];
                        const k = key(type, id);
                        if (value == null)
                            jobs.push(keyv.delete(k));
                        else
                            jobs.push(keyv.set(k, JSON.stringify(value, generics_js_1.BufferJSON.replacer)));
                    }
                }
                await Promise.all(jobs);
            }
        }
    };
    const saveCreds = async () => {
        await keyv.set(credsKey, JSON.stringify(creds, generics_js_1.BufferJSON.replacer));
    };
    const clearSession = async () => {
        await keyv.clear().catch(err => logger_js_1.default.warn({ err: err?.message }, '[Auth] keyv clear failed'));
    };
    return { state, saveCreds, clearSession };
};
exports.useKeyvAuthState = useKeyvAuthState;
const hasKeyvAuth = async (sessionId, backend, options = {}) => {
    try {
        const Keyv = await loadKeyv();
        const keyv = makeKeyv(Keyv, backend, options.namespace ?? sessionId);
        const stored = await keyv.get('creds');
        if (!stored)
            return false;
        const parsed = JSON.parse(stored, generics_js_1.BufferJSON.reviver);
        return !!(parsed?.noiseKey && parsed?.signedIdentityKey);
    }
    catch {
        return false;
    }
};
exports.hasKeyvAuth = hasKeyvAuth;
