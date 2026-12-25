'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
exports.getKeepUpdate = exports.getPinUpdate = exports.WEB_PIN_DURATION = void 0;
const WAProto_1 = require('../../WAProto');
const WABinary_1 = require('../WABinary');
const generics_1 = require('./generics');
const messages_1 = require('./messages');
function parentUpdate(message, me, parent, senderTimestampMs, previous) {
    const { key } = message;
    const remoteJid = (0, WABinary_1.jidNormalizedUser)(key.remoteJid ?? undefined);
    if (!key.id || !remoteJid || !parent?.id || !Number.isSafeInteger(senderTimestampMs) || senderTimestampMs <= 0)
        return;
    const group = (0, WABinary_1.isJidGroup)(remoteJid);
    const mine = (jid) => !!jid && [(0, WABinary_1.jidNormalizedUser)(me.id), (0, WABinary_1.jidNormalizedUser)(me.lid)].includes(jid);
    const actor = (0, WABinary_1.jidNormalizedUser)(key.fromMe ? (group ? (me.lid ?? me.id) : me.id) : group ? (key.participant ?? undefined) : remoteJid);
    if (!actor)
        return;
    const chat = (0, WABinary_1.jidNormalizedUser)(parent.remoteJid ?? undefined);
    if (parent.remoteJid && !chat)
        return;
    if (chat && ![remoteJid, (0, WABinary_1.jidNormalizedUser)(key.remoteJidAlt)].includes(chat) && (group || key.fromMe || !mine(chat)))
        return;
    const author = (0, WABinary_1.jidNormalizedUser)(parent.participant ?? undefined);
    if (parent.participant && !author)
        return;
    const fromMe = key.fromMe ? !!parent.fromMe : !parent.fromMe && (!author || mine(author));
    const participant = parent.fromMe ? actor : author || (fromMe ? (0, WABinary_1.jidNormalizedUser)(me.lid ?? me.id) : '');
    if (group && !participant)
        return;
    const target = { remoteJid, id: parent.id, fromMe, ...(group ? { participant } : {}) };
    if (previous) {
        if (previous.key.id !== target.id ||
            ![remoteJid, (0, WABinary_1.jidNormalizedUser)(key.remoteJidAlt)].includes(previous.key.remoteJid ?? ''))
            return;
        if (senderTimestampMs < previous.senderTimestampMs ||
            (senderTimestampMs === previous.senderTimestampMs && key.id <= previous.id))
            return;
    }
    return { key: target, actor, id: key.id, senderTimestampMs };
}
function getKeepUpdate(message, me, previous) {
    var _a;
    const keep = (_a = (0, messages_1.normalizeMessageContent)(message.message)) === null || _a === void 0 ? void 0 : _a.keepInChatMessage;
    if ((keep === null || keep === void 0 ? void 0 : keep.keepType) !== WAProto_1.proto.KeepType.KEEP_FOR_ALL && (keep === null || keep === void 0 ? void 0 : keep.keepType) !== WAProto_1.proto.KeepType.UNDO_KEEP_FOR_ALL)
        return;
    const update = parentUpdate(message, me, keep.key, (0, generics_1.toNumber)(keep.timestampMs), previous);
    if (!update)
        return;
    const byAuthor = !!keep.key?.fromMe ||
        (!!update.key.participant &&
            [update.actor, (0, WABinary_1.jidNormalizedUser)(message.key.participantAlt)].includes(update.key.participant));
    if (previous?.authorVeto &&
        (!byAuthor ||
            ![update.actor, (0, WABinary_1.jidNormalizedUser)(message.key.participantAlt), (0, WABinary_1.jidNormalizedUser)(message.key.remoteJidAlt)].includes(previous.actor)))
        return;
    const action = keep.keepType === WAProto_1.proto.KeepType.KEEP_FOR_ALL ? 'keep' : 'undo';
    return { ...update, action, authorVeto: action === 'undo' && byAuthor };
}
exports.getKeepUpdate = getKeepUpdate;
exports.WEB_PIN_DURATION = 604800;
function getPinUpdate(message, me, previous) {
    var _a, _b;
    const content = (0, messages_1.normalizeMessageContent)(message.message);
    const pin = content?.pinInChatMessage;
    const { PIN_FOR_ALL, UNPIN_FOR_ALL } = WAProto_1.proto.Message.PinInChatMessage.Type;
    if ((pin === null || pin === void 0 ? void 0 : pin.type) !== PIN_FOR_ALL && (pin === null || pin === void 0 ? void 0 : pin.type) !== UNPIN_FOR_ALL)
        return;
    const update = parentUpdate(message, me, pin.key, (0, generics_1.toNumber)(pin.senderTimestampMs), previous);
    if (!update)
        return;
    const duration = content?.messageContextInfo?.messageAddOnDurationInSecs ??
        ((_b = (_a = message.message) === null || _a === void 0 ? void 0 : _a.messageContextInfo) === null || _b === void 0 ? void 0 : _b.messageAddOnDurationInSecs) ??
        0;
    if (!Number.isSafeInteger(duration) || duration < 0)
        return;
    if (pin.type === UNPIN_FOR_ALL)
        return { ...update, action: 'unpin', duration: 0 };
    if (!duration)
        return;
    const start = (0, generics_1.toNumber)(message.messageTimestamp) || Math.floor(update.senderTimestampMs / 1000);
    if (start < 0 || !Number.isSafeInteger(start + duration))
        return;
    return { ...update, action: 'pin', duration, expiresAt: start + duration };
}
exports.getPinUpdate = getPinUpdate;
