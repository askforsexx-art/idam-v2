"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultReconnectPolicy = void 0;
const Types_1 = require("../Types");

const FATAL_STATUS_CODES = new Set([
    Types_1.DisconnectReason.loggedOut,
    Types_1.DisconnectReason.forbidden,
    Types_1.DisconnectReason.connectionReplaced,
    Types_1.DisconnectReason.multideviceMismatch
]);

const MAX_BACKOFF_MS = 30000;

const defaultReconnectPolicy = ({ statusCode, initiatedBy, attempt, isLoggedIn }) => {
    if (statusCode === Types_1.DisconnectReason.restartRequired) {
        return 0;
    }
    if (initiatedBy === 'local' || (statusCode !== undefined && FATAL_STATUS_CODES.has(statusCode))) {
        return false;
    }
    if (!isLoggedIn) {
        return false;
    }
    const backoff = Math.min(MAX_BACKOFF_MS, 1000 * 2 ** Math.min(Math.max(attempt - 1, 0), 5));
    return backoff + Math.floor(Math.random() * 250);
};
exports.defaultReconnectPolicy = defaultReconnectPolicy;
