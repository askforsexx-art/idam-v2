"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.expandAppStateKeys = expandAppStateKeys;
/* Ported from toxic-baileys lib/Utils/app-state-keys.js (MIT).
 * Standalone HKDF expansion of an app-state sync key into the five
 * mutation keys (same info string as chat-utils uses internally). */
const { hkdf } = require("./crypto");
function expandAppStateKeys(keydata) {
    const expanded = hkdf(keydata, 160, { info: 'WhatsApp Mutation Keys' });
    return {
        indexKey: expanded.slice(0, 32),
        valueEncryptionKey: expanded.slice(32, 64),
        valueMacKey: expanded.slice(64, 96),
        snapshotMacKey: expanded.slice(96, 128),
        patchMacKey: expanded.slice(128, 160)
    };
}
