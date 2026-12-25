"use strict";
/* Ported from toxic-baileys lib/Utils/meta-ai.js (MIT). Meta AI unified-response decode + msmsg bot decrypt. */
Object.defineProperty(exports, "__esModule", { value: true });
exports.decryptMsmsgBotMessage = exports.decodeDecryptedMsmsgMessage = exports.decodeUnifiedResponseInPlace = exports.extractMetaAiText = exports.textFromRichResponse = exports.textFromUnifiedResponse = exports.parseUnifiedResponseData = void 0;
const crypto_1 = require("crypto");
const index_js_1 = require("../../WAProto");
const crypto_js_1 = require("./crypto");
const generics_js_1 = require("./generics");
const BOT_MESSAGE_INFO = 'Bot Message';
const KEY_LENGTH = 32;
const toBuffer = (value) => {
    if (Buffer.isBuffer(value))
        return value;
    if (value instanceof Uint8Array)
        return Buffer.from(value.buffer, value.byteOffset, value.byteLength);
    return Buffer.from(value);
};
const normalizeLidJid = (jid) => {
    if (!jid || !jid.endsWith('@lid') || !jid.includes(':'))
        return jid;
    return `${jid.split(':')[0]}@lid`;
};
const selectMsgIdCandidates = (messageKey) => {
    const seen = new Set();
    const result = [];
    for (const id of [messageKey?.botEditTargetId, messageKey?.stanzaId, messageKey?.metaTargetId]) {
        const s = id ? String(id) : '';
        if (s && !seen.has(s)) {
            seen.add(s);
            result.push(s);
        }
    }
    return result;
};
const selectTargetJidCandidates = (messageKey) => {
    const seen = new Set();
    const result = [];
    for (const jid of [normalizeLidJid(messageKey?.meId), normalizeLidJid(messageKey?.meLid)]) {
        const s = jid ? String(jid) : '';
        if (s && !seen.has(s)) {
            seen.add(s);
            result.push(s);
        }
    }
    return result;
};
const parseUnifiedResponseData = (data) => {
    if (!data)
        return null;
    try {
        let buf;
        if (Buffer.isBuffer(data))
            buf = data;
        else if (data instanceof Uint8Array)
            buf = Buffer.from(data);
        else if (typeof data === 'string')
            buf = Buffer.from(data, 'base64');
        else if (data.type === 'Buffer' && Array.isArray(data.data))
            buf = Buffer.from(data.data);
        else
            return null;
        return JSON.parse(buf.toString('utf8'));
    }
    catch {
        return null;
    }
};
exports.parseUnifiedResponseData = parseUnifiedResponseData;
const textFromUnifiedResponse = (data) => {
    const j = (0, exports.parseUnifiedResponseData)(data);
    if (!j)
        return null;
    const parts = [];
    for (const section of j.sections || []) {
        const t = section?.view_model?.primitive?.text;
        if (t)
            parts.push(t);
    }
    return parts.length ? parts.join('\n') : null;
};
exports.textFromUnifiedResponse = textFromUnifiedResponse;
const textFromRichResponse = (rr) => {
    if (!rr)
        return null;
    if (Array.isArray(rr.submessages)) {
        const parts = rr.submessages.map((sm) => sm?.messageText).filter((t) => typeof t === 'string' && t.length);
        if (parts.length)
            return parts.join('\n');
    }
    return (0, exports.textFromUnifiedResponse)(rr.unifiedResponse?.data);
};
exports.textFromRichResponse = textFromRichResponse;
const extractMetaAiText = (message) => {
    if (!message)
        return null;
    const body = message.protocolMessage?.editedMessage || message;
    return body.extendedTextMessage?.text ?? body.conversation ?? (0, exports.textFromRichResponse)(body.richResponseMessage) ?? null;
};
exports.extractMetaAiText = extractMetaAiText;
const decodeUnifiedResponseInPlace = (message) => {
    if (!message || typeof message !== 'object')
        return message;
    const bodies = [message, message.protocolMessage?.editedMessage, message.editedMessage].filter(Boolean);
    for (const body of bodies) {
        const ur = body.richResponseMessage?.unifiedResponse;
        if (ur && ur.data != null && ur.decodedData === undefined) {
            ur.decodedData = (0, exports.parseUnifiedResponseData)(ur.data);
            const txt = (0, exports.textFromUnifiedResponse)(ur.data);
            if (txt != null)
                ur.text = txt;
        }
    }
    return message;
};
exports.decodeUnifiedResponseInPlace = decodeUnifiedResponseInPlace;
const decodeDecryptedMsmsgMessage = (decrypted) => {
    const buf = toBuffer(decrypted);
    try {
        const unpadded = Buffer.from((0, generics_js_1.unpadRandomMax16)(buf));
        const decoded = index_js_1.proto.Message.decode(unpadded);
        const hasContent = Object.keys(decoded).some(k => k !== 'messageContextInfo' && decoded[k] != null);
        if (hasContent)
            return (0, exports.decodeUnifiedResponseInPlace)(decoded);
    }
    catch { }
    return (0, exports.decodeUnifiedResponseInPlace)(index_js_1.proto.Message.decode(buf));
};
exports.decodeDecryptedMsmsgMessage = decodeDecryptedMsmsgMessage;
const decryptMsmsgBotMessage = async (messageSecret, messageKey, msMsg) => {
    if (!messageSecret || (messageSecret instanceof Uint8Array && !messageSecret.byteLength)) {
        throw new Error('Missing required messageSecret for msmsg decryption');
    }
    if (!messageKey?.participant)
        throw new Error('Missing required participant for msmsg decryption');
    if (!messageKey?.meId)
        throw new Error('Missing required meId for msmsg decryption');
    if (!msMsg?.encIv)
        throw new Error('Missing required encIv for msmsg decryption');
    if (!msMsg?.encPayload)
        throw new Error('Missing required encPayload for msmsg decryption');
    const msgIdCandidates = selectMsgIdCandidates(messageKey);
    if (!msgIdCandidates.length)
        throw new Error('Missing required target message id for msmsg decryption');
    const targetJidCandidates = selectTargetJidCandidates(messageKey);
    if (!targetJidCandidates.length)
        throw new Error('Missing required target JID for msmsg decryption');
    const botJidBuf = Buffer.from(String(messageKey.participant));
    const payload = toBuffer(msMsg.encPayload);
    const iv = toBuffer(msMsg.encIv);
    const baseKey = Buffer.from((0, crypto_js_1.hkdf)(toBuffer(messageSecret), KEY_LENGTH, { info: BOT_MESSAGE_INFO }));
    let lastError;
    for (const msgId of msgIdCandidates) {
        const idBuf = Buffer.from(msgId);
        for (const targetJid of targetJidCandidates) {
            const info = Buffer.concat([idBuf, Buffer.from(targetJid), botJidBuf]);
            const key = Buffer.from((0, crypto_js_1.hkdf)(baseKey, KEY_LENGTH, { info }));
            const aad = Buffer.concat([idBuf, Buffer.from([0x00]), botJidBuf]);
            try {
                const decipher = (0, crypto_1.createDecipheriv)('aes-256-gcm', key, iv);
                decipher.setAAD(aad);
                const tag = payload.subarray(payload.length - 16);
                const data = payload.subarray(0, payload.length - 16);
                decipher.setAuthTag(tag);
                return Buffer.concat([decipher.update(data), decipher.final()]);
            }
            catch (e) {
                lastError = e;
            }
        }
    }
    const err = new Error('msmsg decryption failed: all key derivation candidates exhausted');
    err.cause = lastError;
    throw err;
};
exports.decryptMsmsgBotMessage = decryptMsmsgBotMessage;
//# sourceMappingURL=meta-ai.js.map
