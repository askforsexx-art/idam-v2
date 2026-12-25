"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCsToken = exports.shouldSendCsToken = void 0;
const index_js_1 = require("../WABinary/index.js");
const crypto_js_1 = require("./crypto.js");
const shouldSendCsToken = (jid) => {
    const normalized = (0, index_js_1.jidNormalizedUser)(jid);
    if (!normalized) {
        return false;
    }
    return Boolean(((0, index_js_1.isPnUser)(normalized) || (0, index_js_1.isLidUser)(normalized)) &&
        normalized !== (0, index_js_1.jidNormalizedUser)(index_js_1.PSA_WID) &&
        !(0, index_js_1.isJidBot)(jid) &&
        !(0, index_js_1.isJidMetaAI)(jid));
};
exports.shouldSendCsToken = shouldSendCsToken;
const generateCsToken = async ({ jid, nctSalt, getLIDForPN }) => {
    if (!nctSalt?.length || !(0, exports.shouldSendCsToken)(jid)) {
        return undefined;
    }
    const normalized = (0, index_js_1.jidNormalizedUser)(jid);
    let recipientLid;
    if ((0, index_js_1.isLidUser)(normalized)) {
        recipientLid = normalized;
    }
    else {
        const lid = await getLIDForPN(normalized);
        recipientLid = lid ? (0, index_js_1.jidNormalizedUser)(lid) : undefined;
    }
    if (!recipientLid || !(0, index_js_1.isLidUser)(recipientLid)) {
        return undefined;
    }
    return (0, crypto_js_1.hmacSign)(Buffer.from(recipientLid), nctSalt, 'sha256');
};
exports.generateCsToken = generateCsToken;
