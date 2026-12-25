"use strict";
 
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSenderLid = exports.toJid = exports.getPollCorrectAnswer = exports.getMessageAddOns = exports.getMessageCommentMetadata = exports.getMessagePaymentInfo = exports.getScheduledMessageTime = exports.isScheduledMessage = void 0;
const index_js_1 = require("../../WAProto");
const index_js_2 = require("../WABinary");





 
const isScheduledMessage = (msg) => !!msg?.scheduledMessageMetadata?.scheduledTime;
exports.isScheduledMessage = isScheduledMessage;
 
const getScheduledMessageTime = (msg) => {
    const t = msg?.scheduledMessageMetadata?.scheduledTime;
    if (!t)
        return null;
    return new Date(Number(t) * 1000);
};
exports.getScheduledMessageTime = getScheduledMessageTime;
 
const getMessagePaymentInfo = (msg) => msg?.paymentInfo || msg?.quotedPaymentInfo || null;
exports.getMessagePaymentInfo = getMessagePaymentInfo;
 
const getMessageCommentMetadata = (msg) => msg?.commentMetadata || null;
exports.getMessageCommentMetadata = getMessageCommentMetadata;
 
const getMessageAddOns = (msg) => msg?.messageAddOns || [];
exports.getMessageAddOns = getMessageAddOns;
 
const getPollCorrectAnswer = (pollMsg) => {
    const poll = pollMsg?.pollCreationMessage ||
        pollMsg?.pollCreationMessageV2 ||
        pollMsg?.pollCreationMessageV3 ||
        pollMsg?.pollCreationMessageV5 ||
        pollMsg?.pollCreationMessageV6;
    if (!poll)
        return null;
    const isQuiz = poll.pollType === index_js_1.proto.Message.PollType?.QUIZ || poll.pollType === 1;
    return isQuiz ? poll.correctAnswer?.optionName || null : null;
};
exports.getPollCorrectAnswer = getPollCorrectAnswer;
 
const toJid = (id) => {
    if (!id)
        return '';
    if (id.includes('@'))
        return id;
    return `${id}@s.whatsapp.net`;
};
exports.toJid = toJid;
/** Returns the peer LID JID when the key is LID-primary (decode sets remoteJid/participant to @lid when WA sends LID). */
const getSenderLid = (message) => {
    const k = message.key;
    if (!k) {
        return { jid: '', lid: '' };
    }
    const jid = k.participant || k.remoteJid || '';
    if (jid.endsWith('@lid') || jid.endsWith('@hosted.lid')) {
        return { jid, lid: jid };
    }
    if (k.lid && typeof k.lid === 'string') {
        const lid = k.lid.includes('@') ? k.lid : (0, index_js_2.jidEncode)(k.lid, 'lid');
        return { jid, lid };
    }
    if (k.participantLid && (0, index_js_2.isLidUser)(k.participantLid)) {
        return { jid, lid: k.participantLid };
    }
    return { jid, lid: '' };
};
exports.getSenderLid = getSenderLid;
