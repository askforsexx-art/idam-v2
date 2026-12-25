"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReconnectionSupervisor = exports.calculateReconnectBackoff = exports.evaluateDisconnect = void 0;
const boom_1 = require("@hapi/boom");
const index_js_1 = require("../Types/index.js");
const generics_js_1 = require("./generics.js");
const FATAL_STATUS_CODES = new Set([
    index_js_1.DisconnectReason.loggedOut,
    index_js_1.DisconnectReason.forbidden,
    index_js_1.DisconnectReason.badSession,
    index_js_1.DisconnectReason.connectionReplaced,
    index_js_1.DisconnectReason.multideviceMismatch
]);
const evaluateDisconnect = (error) => {
    const errorMsg = String(error?.message || error?.toString?.() || '').toLowerCase();
    if (errorMsg.includes('logged out') || errorMsg.includes('intentional logout')) {
        return {
            statusCode: index_js_1.DisconnectReason.loggedOut,
            shouldReconnect: false,
            isFatal: true,
            isLoggedOut: true,
            reason: 'logged_out'
        };
    }
    if (errorMsg.includes('forbidden') || errorMsg.includes('banned') || errorMsg.includes('not-authorized')) {
        return {
            statusCode: index_js_1.DisconnectReason.forbidden,
            shouldReconnect: false,
            isFatal: true,
            isLoggedOut: false,
            reason: 'forbidden'
        };
    }
    if (errorMsg.includes('bad-mac') || errorMsg.includes('bad session')) {
        return {
            statusCode: index_js_1.DisconnectReason.badSession,
            shouldReconnect: false,
            isFatal: true,
            isLoggedOut: false,
            reason: 'bad_session'
        };
    }
    if (errorMsg.includes('conflict') || errorMsg.includes('replaced') || errorMsg.includes('connection replaced')) {
        return {
            statusCode: index_js_1.DisconnectReason.connectionReplaced,
            shouldReconnect: false,
            isFatal: true,
            isLoggedOut: false,
            reason: 'connection_replaced'
        };
    }
    if (errorMsg.includes('econnreset') ||
        errorMsg.includes('enotfound') ||
        errorMsg.includes('connection terminated') ||
        errorMsg.includes('connection closed') ||
        errorMsg.includes('connection was lost') ||
        errorMsg.includes('connection lost') ||
        error?.code === 'ECONNRESET' ||
        error?.code === 'ENOTFOUND') {
        return {
            statusCode: index_js_1.DisconnectReason.connectionClosed,
            shouldReconnect: true,
            isFatal: false,
            isLoggedOut: false,
            reason: 'temporary_disconnect'
        };
    }
    if (errorMsg.includes('etimedout') || errorMsg.includes('timed out') || error?.code === 'ETIMEDOUT') {
        return {
            statusCode: index_js_1.DisconnectReason.timedOut,
            shouldReconnect: true,
            isFatal: false,
            isLoggedOut: false,
            reason: 'timeout'
        };
    }
    let statusCode;
    if (error instanceof boom_1.Boom) {
        statusCode = error.output?.statusCode;
    }
    else if (typeof error === 'object' && error !== null) {
        const anyErr = error;
        statusCode = anyErr.output?.statusCode || anyErr.statusCode || anyErr.status;
        if (typeof statusCode !== 'number' && anyErr instanceof Error) {
            const wsCode = (0, generics_js_1.getCodeFromWSError)(anyErr);
            if (wsCode && wsCode !== 500) {
                statusCode = wsCode;
            }
        }
    }
    if (typeof statusCode === 'number') {
        if (statusCode === index_js_1.DisconnectReason.loggedOut) {
            return { statusCode, shouldReconnect: false, isFatal: true, isLoggedOut: true, reason: 'logged_out' };
        }
        if (statusCode === index_js_1.DisconnectReason.forbidden) {
            return { statusCode, shouldReconnect: false, isFatal: true, isLoggedOut: false, reason: 'forbidden' };
        }
        if (statusCode === index_js_1.DisconnectReason.badSession) {
            return { statusCode, shouldReconnect: false, isFatal: true, isLoggedOut: false, reason: 'bad_session' };
        }
        if (statusCode === index_js_1.DisconnectReason.connectionReplaced) {
            return { statusCode, shouldReconnect: false, isFatal: true, isLoggedOut: false, reason: 'connection_replaced' };
        }
        if (statusCode === index_js_1.DisconnectReason.multideviceMismatch) {
            return { statusCode, shouldReconnect: false, isFatal: true, isLoggedOut: false, reason: 'bad_session' };
        }
        if (statusCode === index_js_1.DisconnectReason.connectionClosed ||
            statusCode === index_js_1.DisconnectReason.restartRequired ||
            statusCode === index_js_1.DisconnectReason.unavailableService) {
            return { statusCode, shouldReconnect: true, isFatal: false, isLoggedOut: false, reason: 'temporary_disconnect' };
        }
        if (statusCode === index_js_1.DisconnectReason.timedOut) {
            return { statusCode, shouldReconnect: true, isFatal: false, isLoggedOut: false, reason: 'timeout' };
        }
    }
    const isFatal = typeof statusCode === 'number' ? FATAL_STATUS_CODES.has(statusCode) : false;
    return {
        statusCode,
        shouldReconnect: !isFatal,
        isFatal,
        isLoggedOut: false,
        reason: isFatal ? 'forbidden' : 'unknown'
    };
};
exports.evaluateDisconnect = evaluateDisconnect;
const calculateReconnectBackoff = (attempt, options = {}) => {
    const baseDelayMs = options.baseDelayMs ?? 2000;
    const maxDelayMs = options.maxDelayMs ?? 30000;
    const withJitter = options.jitter ?? true;
    const exponential = Math.min(maxDelayMs, baseDelayMs * Math.pow(1.5, Math.max(0, attempt - 1)));
    const jitter = withJitter ? Math.floor(Math.random() * 1000) : 0;
    return Math.min(maxDelayMs, Math.round(exponential + jitter));
};
exports.calculateReconnectBackoff = calculateReconnectBackoff;
class ReconnectionSupervisor {
    constructor(options = {}) {
        this.attempt = 0;
        this.isReconnecting = false;
        this.reconnectTimer = null;
        this.options = {
            maxRetries: options.maxRetries ?? 10,
            baseDelayMs: options.baseDelayMs ?? 2000,
            maxDelayMs: options.maxDelayMs ?? 30000,
            jitter: options.jitter ?? true
        };
    }
    getAttempts() {
        return this.attempt;
    }
    getIsReconnecting() {
        return this.isReconnecting;
    }
    hasPendingTimer() {
        return this.reconnectTimer !== null;
    }
    onConnected() {
        this.attempt = 0;
        this.isReconnecting = false;
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
    }
    handleDisconnect(error, onExecuteReconnect) {
        const decision = (0, exports.evaluateDisconnect)(error);
        if (!decision.shouldReconnect) {
            this.isReconnecting = false;
            if (this.reconnectTimer) {
                clearTimeout(this.reconnectTimer);
                this.reconnectTimer = null;
            }
            return { decision, scheduled: false, delayMs: 0 };
        }
        if (this.attempt >= this.options.maxRetries) {
            this.isReconnecting = false;
            if (this.reconnectTimer) {
                clearTimeout(this.reconnectTimer);
                this.reconnectTimer = null;
            }
            return {
                decision: { ...decision, shouldReconnect: false, isFatal: true },
                scheduled: false,
                delayMs: 0
            };
        }
        if (this.reconnectTimer !== null) {
            return { decision, scheduled: false, delayMs: 0 };
        }
        this.attempt++;
        this.isReconnecting = true;
        const delayMs = (0, exports.calculateReconnectBackoff)(this.attempt, this.options);
        this.reconnectTimer = setTimeout(async () => {
            this.reconnectTimer = null;
            try {
                await onExecuteReconnect();
            }
            finally {
            }
        }, delayMs);
        return { decision, scheduled: true, delayMs };
    }
    abort() {
        this.isReconnecting = false;
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
    }
    clear() {
        this.abort();
    }
}
exports.ReconnectionSupervisor = ReconnectionSupervisor;
