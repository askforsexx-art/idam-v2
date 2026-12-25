"use strict";
/* Ported from toxic-baileys Utils/sync-key-auto-resolve.js (MIT). */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeSyncKeyAutoResolver = void 0;
const logger_js_1 = __importDefault(require("./logger"));
const makeSyncKeyAutoResolver = (deps) => {
    const { authState, requestKey } = deps;
    const log = deps.logger ?? logger_js_1.default;
    const asked = new Set();
    return async () => {
        try {
            const keyId = authState.creds.myAppStateKeyId;
            if (!keyId) {
                return 'no-id';
            }
            const stored = await authState.keys.get('app-state-sync-key', [keyId]);
            if (stored[keyId]) {
                return 'present';
            }
            if (asked.has(keyId)) {
                return 'already-asked';
            }
            await requestKey([keyId]);
            asked.add(keyId);
            return 'requested';
        }
        catch (error) {
            log.warn({ error }, 'failed to resolve the missing sync value');
            return 'failed';
        }
    };
};
exports.makeSyncKeyAutoResolver = makeSyncKeyAutoResolver;
//# sourceMappingURL=sync-key-auto-resolve.js.map
