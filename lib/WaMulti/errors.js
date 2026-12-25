// Ported from wa-multi (MIT) for IDAM-Baileys. Batch J-13 leftover integration.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WaManagerError = exports.WA_MANAGER_ERROR_CODES = void 0;
 
exports.WA_MANAGER_ERROR_CODES = [
    'CLOSED',
    'INVALID_ARGUMENT',
    'ALREADY_PAIRED',
    'PAIRING_IN_PROGRESS',
    'PAIRING_TIMEOUT',
    'NOT_AVAILABLE',
    'NOT_CONNECTED',
    'CONNECTION_TIMEOUT',
    'QUEUE_FULL',
    'TIMEOUT',
];
 
class WaManagerError extends Error {
    code;
    userId;
    constructor(code, message, options = {}) {
        super(message, options.cause === undefined ? undefined : { cause: options.cause });
        this.name = 'WaManagerError';
        this.code = code;
        if (options.userId !== undefined)
            this.userId = options.userId;
        
        Error.captureStackTrace?.(this, WaManagerError);
    }
    



    static is(error, ...codes) {
        if (!(error instanceof WaManagerError))
            return false;
        return codes.length === 0 || codes.includes(error.code);
    }
     
    toJSON() {
        const cause = this.cause === undefined
            ? undefined
            : this.cause instanceof Error
                ? this.cause.message
                : String(this.cause);
        return {
            name: this.name,
            code: this.code,
            message: this.message,
            ...(this.userId !== undefined && { userId: this.userId }),
            ...(cause !== undefined && { cause }),
        };
    }
}
exports.WaManagerError = WaManagerError;
