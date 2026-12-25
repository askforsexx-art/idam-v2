"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.expandAppStateKeys = expandAppStateKeys;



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
