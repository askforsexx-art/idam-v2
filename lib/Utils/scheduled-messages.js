'use strict';
// Ported from cv3inx scheduled-messages (conditional-reveal protocol) (MIT) — ESM->CJS transpile for IDAM's CommonJS build (batch J-11).
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildScheduledMessageMetaNode = exports.encryptScheduledMessage = exports.getUnschedulableReason = exports.SCHEDULED_MESSAGE_LIMIT_NACK_CODE = exports.cancelledScheduledMessageCacheKey = exports.sentScheduledMessageCacheKey = exports.orphanRevealKeyCacheKey = exports.pendingScheduledMessageCacheKey = exports.decryptConditionalRevealMessage = exports.decodeScheduledMessageRevealKey = exports.parseScheduledMessageMeta = exports.SCHEDULED_MESSAGE_RETENTION_SECONDS = void 0;
const crypto_1 = require("crypto");
const index_js_1 = require("../../WAProto/index");
const index_js_2 = require("../WABinary/index");
const crypto_js_1 = require("./crypto");
const messages_js_1 = require("./messages");
/** WAWebScheduledMsgConstants.SCHEDULED_MSG_REVEAL_KEY_BYTES */
const REVEAL_KEY_BYTES = 32;
/** WAWebScheduledMsgConstants.SCHEDULED_MSG_REVEAL_KEY_IV_BYTES */
const REVEAL_IV_BYTES = 12;
/** WAWebScheduledMsgConstants.SCHEDULED_MSG_REVEAL_KEY_RETENTION_DAYS, in seconds */
exports.SCHEDULED_MESSAGE_RETENTION_SECONDS = 30 * 24 * 60 * 60;
/**
 * Reads `<meta type="scheduled_message" st><key rkid>32 bytes</key></meta>` from a message stanza.
 * Follows the deliver parser in WASmaxMessageDeliverRegularRPC: the key must be exactly 32 raw bytes.
 */
const parseScheduledMessageMeta = (stanza) => {
    for (const meta of (0, index_js_2.getBinaryNodeChildren)(stanza, 'meta')) {
        if (meta.attrs.type !== 'scheduled_message')
            continue;
        const keyNode = (0, index_js_2.getBinaryNodeChild)(meta, 'key');
        const revealKeyId = keyNode?.attrs.rkid;
        if (!revealKeyId)
            return undefined;
        const st = Number(meta.attrs.st);
        const content = keyNode.content;
        const revealKey = content instanceof Uint8Array && content.length === REVEAL_KEY_BYTES ? new Uint8Array(content) : undefined;
        return {
            scheduledTimestamp: Number.isSafeInteger(st) && st > 0 ? st : 0,
            revealKeyId,
            ...(revealKey ? { revealKey } : {})
        };
    }
    return undefined;
};
exports.parseScheduledMessageMeta = parseScheduledMessageMeta;
/** Decodes the `rk` of a reveal notification, which is URL-safe base64 (WAWebScheduledMsgRevealNotificationHandler) */
const decodeScheduledMessageRevealKey = (rk) => {
    if (typeof rk !== 'string' || !rk)
        return undefined;
    const key = Buffer.from(rk.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
    return key.length === REVEAL_KEY_BYTES ? new Uint8Array(key) : undefined;
};
exports.decodeScheduledMessageRevealKey = decodeScheduledMessageRevealKey;
/**
 * Decrypts a scheduled message (`conditionalRevealMessage`) with its 32-byte reveal key.
 *
 * Mirrors WA Web: AES-256-GCM with a 12-byte IV and no additional data (WAWebScheduledMsgCrypto).
 * The decrypted message is unwrapped from `associatedChildMessage` keeping its `messageContextInfo`
 * (WAWebScheduledMsgDecryptInnerProto), and gets the outer message's `messageSecret` when it has none
 * (WAWebConditionalRevealPreProcessor), so reactions, poll votes and edits on it can be decrypted.
 *
 * @param outerMessageSecret `messageContextInfo.messageSecret` of the message that carried the
 * `conditionalRevealMessage`
 */
const decryptConditionalRevealMessage = (message, revealKey, outerMessageSecret) => {
    const { encIv, encPayload } = message;
    if (!encIv || !encPayload)
        throw new Error('conditional reveal message is missing encIv or encPayload');
    if (revealKey.length !== REVEAL_KEY_BYTES)
        throw new Error(`invalid reveal key length ${revealKey.length}`);
    if (encIv.length !== REVEAL_IV_BYTES)
        throw new Error(`invalid conditional reveal IV length ${encIv.length}`);
    const plaintext = (0, crypto_js_1.aesDecryptGCM)(encPayload, revealKey, encIv, new Uint8Array(0));
    let inner = index_js_1.proto.Message.decode(plaintext);
    const child = inner.associatedChildMessage?.message;
    if (child) {
        inner = { ...child, messageContextInfo: inner.messageContextInfo };
    }
    if (outerMessageSecret?.length && !inner.messageContextInfo?.messageSecret?.length) {
        inner = { ...inner, messageContextInfo: { ...inner.messageContextInfo, messageSecret: outerMessageSecret } };
    }
    return inner;
};
exports.decryptConditionalRevealMessage = decryptConditionalRevealMessage;
const pendingScheduledMessageCacheKey = (revealKeyId) => `pending:${revealKeyId}`;
exports.pendingScheduledMessageCacheKey = pendingScheduledMessageCacheKey;
const orphanRevealKeyCacheKey = (revealKeyId) => `orphan:${revealKeyId}`;
exports.orphanRevealKeyCacheKey = orphanRevealKeyCacheKey;
/** maps the ID of a scheduled message you sent to its reveal key ID, kept in `scheduledMessageCache` */
const sentScheduledMessageCacheKey = (chatJid, messageId) => `sent:${(0, index_js_2.jidNormalizedUser)(chatJid)}:${messageId}`;
exports.sentScheduledMessageCacheKey = sentScheduledMessageCacheKey;
/** marks a scheduled message unscheduled while its reveal may still be on the way */
const cancelledScheduledMessageCacheKey = (revealKeyId) => `cancelled:${revealKeyId}`;
exports.cancelledScheduledMessageCacheKey = cancelledScheduledMessageCacheKey;
/** WA Web's NACK code when a chat already has as many scheduled messages as the server allows */
exports.SCHEDULED_MESSAGE_LIMIT_NACK_CODE = 419;
/**
 * Why a message can't be scheduled, or undefined when it can.
 * WA Web schedules text (WAWebSendScheduledMsgAction.sendScheduledTextMsgToChat) and a single image or
 * video that is not view once (sendScheduledMediaMsgToChat, SCHEDULABLE_MEDIA_TYPES)
 */
const getUnschedulableReason = (message) => {
    if (!message)
        return 'the message is empty';
    if (message.viewOnceMessage || message.viewOnceMessageV2 || message.viewOnceMessageV2Extension) {
        return 'view once media cannot be scheduled';
    }
    const content = (0, messages_js_1.normalizeMessageContent)(message);
    if (!content)
        return 'the message is empty';
    if (content.imageMessage?.viewOnce || content.videoMessage?.viewOnce) {
        return 'view once media cannot be scheduled';
    }
    const kinds = Object.keys(content).filter(field => field !== 'messageContextInfo' &&
        content[field] !== null &&
        content[field] !== undefined);
    const [kind] = kinds;
    if (kinds.length !== 1 || !kind)
        return 'only text, one image or one video can be scheduled';
    if (kind === 'conversation') {
        return content.conversation?.trim() ? undefined : 'scheduled text cannot be empty';
    }
    if (kind === 'extendedTextMessage') {
        return content.extendedTextMessage?.text?.trim() ? undefined : 'scheduled text cannot be empty';
    }
    if (kind === 'imageMessage' || kind === 'videoMessage')
        return undefined;
    return 'only text, one image or one video can be scheduled';
};
exports.getUnschedulableReason = getUnschedulableReason;
/**
 * Wraps a message for scheduling, as WAWebScheduledMsgSenderJob.prepareScheduledMessage does:
 * a random 32-byte reveal key and a UUID reveal key ID, the message (with a `messageSecret`, made
 * if it has none) encrypted with AES-256-GCM, and an outer `conditionalRevealMessage` carrying the
 * same `messageSecret`
 */
const encryptScheduledMessage = (message) => {
    const revealKey = new Uint8Array((0, crypto_1.randomBytes)(REVEAL_KEY_BYTES));
    const revealKeyId = (0, crypto_1.randomUUID)();
    const messageSecret = message.messageContextInfo?.messageSecret?.length
        ? message.messageContextInfo.messageSecret
        : new Uint8Array((0, crypto_1.randomBytes)(32));
    const inner = { ...message, messageContextInfo: { ...message.messageContextInfo, messageSecret } };
    const encIv = new Uint8Array((0, crypto_1.randomBytes)(REVEAL_IV_BYTES));
    const encPayload = new Uint8Array((0, crypto_js_1.aesEncryptGCM)(index_js_1.proto.Message.encode(inner).finish(), revealKey, encIv, new Uint8Array(0)));
    const wrapped = {
        conditionalRevealMessage: {
            conditionalRevealMessageType: index_js_1.proto.Message.ConditionalRevealMessage.ConditionalRevealMessageType.SCHEDULED_MESSAGE,
            encIv,
            encPayload,
            revealKeyId
        },
        messageContextInfo: { messageSecret }
    };
    return { revealKey, revealKeyId, encIv, encPayload, messageSecret, wrapped };
};
exports.encryptScheduledMessage = encryptScheduledMessage;
/**
 * `<meta type="scheduled_message">` for a send: `st` and the key for scheduling
 * (WASmaxOutMessagePublishMetaScheduledMessageMixin), only the key ID for unscheduling
 * (WASmaxOutMessagePublishMetaUnscheduleMessageMixin)
 */
const buildScheduledMessageMetaNode = (revealKeyId, schedule) => ({
    tag: 'meta',
    attrs: schedule
        ? { type: 'scheduled_message', st: String(schedule.scheduledTimestamp) }
        : { type: 'scheduled_message' },
    content: [{ tag: 'key', attrs: { rkid: revealKeyId }, ...(schedule ? { content: schedule.revealKey } : {}) }]
});
exports.buildScheduledMessageMetaNode = buildScheduledMessageMetaNode;
