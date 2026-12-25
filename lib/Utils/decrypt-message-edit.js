"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.decryptMessageEdit = exports.isEncryptedMessageEdit = void 0;
const index_js_1 = require("../../WAProto/index.js");
const crypto_js_1 = require("./crypto.js");
const isEncryptedMessageEdit = (content) => content?.secretEncryptedMessage?.secretEncType === index_js_1.proto.Message.SecretEncryptedMessage.SecretEncType.MESSAGE_EDIT;
exports.isEncryptedMessageEdit = isEncryptedMessageEdit;
const decryptMessageEdit = ({ encPayload, encIv }, { originalSenderJid, originalMsgId, messageSecret, editorJid }) => {
    if (messageSecret.byteLength !== 32) {
        throw new Error(`Invalid MESSAGE_EDIT message secret length: expected 32, got ${messageSecret.byteLength}`);
    }
    if (!encPayload?.length) {
        throw new Error('Invalid MESSAGE_EDIT payload: missing encrypted content');
    }
    if (encIv?.length !== 12) {
        throw new Error(`Invalid MESSAGE_EDIT IV length: expected 12, got ${encIv?.length ?? 0}`);
    }
    const info = Buffer.concat([
        Buffer.from(originalMsgId),
        Buffer.from(originalSenderJid),
        Buffer.from(editorJid),
        Buffer.from('Message Edit'),
        new Uint8Array([1])
    ]);
    const extractedKey = (0, crypto_js_1.hmacSign)(messageSecret, new Uint8Array(32), 'sha256');
    const decryptionKey = (0, crypto_js_1.hmacSign)(info, extractedKey, 'sha256');
    const plaintext = (0, crypto_js_1.aesDecryptGCM)(encPayload, decryptionKey, encIv, new Uint8Array(0));
    return index_js_1.proto.Message.decode(plaintext);
};
exports.decryptMessageEdit = decryptMessageEdit;
