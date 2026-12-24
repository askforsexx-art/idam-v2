"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStatusMention = exports.getStatusMentionMetaAttrs = exports.generateStatusMentionMessage = exports.isGroupStatusMessage = exports.isGroupStatusStanza = exports.hasGroupStatusWrapper = exports.wrapGroupStatusMessage = exports.isGroupStatusAddon = exports.MAX_STATUS_MENTIONS = void 0;
const boom_1 = require("@hapi/boom");
const WAProto_1 = require("../../WAProto");
const WABinary_1 = require("../WABinary");

const MAX_STATUS_MENTIONS = 5;
exports.MAX_STATUS_MENTIONS = MAX_STATUS_MENTIONS;

const UNWRAPPED_GROUP_STATUS_KEYS = new Set([
    'reactionMessage',
    'encReactionMessage',
    'protocolMessage',
    'pollUpdateMessage',
    'encCommentMessage',
    'commentMessage',
    'encEventResponseMessage',
    'secretEncryptedMessage',
    'keepInChatMessage',
    'pinInChatMessage',
    'senderKeyDistributionMessage',
    'groupStatusMessageV2',
    'groupStatusMessage'
]);

const FUTURE_PROOF_KEYS = new Set([
    'ephemeralMessage',
    'viewOnceMessage',
    'viewOnceMessageV2',
    'viewOnceMessageV2Extension',
    'documentWithCaptionMessage',
    'limitSharingMessage'
]);

const isGroupStatusAddon = (message) => {
    if (!message) return false;
    return Object.keys(message).some(key => {
        const content = message[key];
        if (!content) return false;
        if (UNWRAPPED_GROUP_STATUS_KEYS.has(key)) return true;
        const inner = FUTURE_PROOF_KEYS.has(key) ? content.message : undefined;
        return !!inner && isGroupStatusAddon(inner);
    });
};
exports.isGroupStatusAddon = isGroupStatusAddon;

const markGroupStatusContent = (message) => {
    for (const key of Object.keys(message)) {
        const content = message[key];
        if (key === 'conversation' || !content || typeof content !== 'object') continue;
        if (FUTURE_PROOF_KEYS.has(key)) {
            const wrapper = content;
            if (wrapper.message) {
                return { ...message, [key]: { ...wrapper, message: markGroupStatusContent(wrapper.message) } };
            }
            continue;
        }
        const withContext = content;
        return {
            ...message,
            [key]: { ...withContext, contextInfo: { ...(withContext.contextInfo || {}), isGroupStatus: true } }
        };
    }
    return message;
};

const wrapGroupStatusMessage = (message) => {
    if (isGroupStatusAddon(message)) return message;
    const { messageContextInfo, ...rest } = message;
    let inner = rest;
    if (typeof inner.conversation === 'string') {
        inner.extendedTextMessage = { text: inner.conversation };
        delete inner.conversation;
    }
    inner = markGroupStatusContent(inner);
    return {
        groupStatusMessageV2: { message: inner },
        ...(messageContextInfo ? { messageContextInfo } : {})
    };
};
exports.wrapGroupStatusMessage = wrapGroupStatusMessage;

const hasGroupStatusWrapper = (message) => !!message?.groupStatusMessageV2?.message || !!message?.groupStatusMessage?.message;
exports.hasGroupStatusWrapper = hasGroupStatusWrapper;

const isGroupStatusStanza = (node) => {
    if (!node?.attrs?.from || !(0, WABinary_1.isJidGroup)(node.attrs.from)) return false;
    return node.tag === 'status' || (0, WABinary_1.getBinaryNodeChild)(node, 'meta')?.attrs.is_group_status === 'true';
};
exports.isGroupStatusStanza = isGroupStatusStanza;

const isGroupStatusMessage = (msg) => msg.isGroupStatus === true || hasGroupStatusWrapper(msg.message);
exports.isGroupStatusMessage = isGroupStatusMessage;

const generateStatusMentionMessage = (statusKey, target) => {
    if (!statusKey.id) {
        throw new boom_1.Boom('Status mention needs the status message ID', { statusCode: 400 });
    }
    const inner = {
        message: {
            protocolMessage: {
                key: { remoteJid: statusKey.remoteJid, fromMe: statusKey.fromMe, id: statusKey.id },
                type: WAProto_1.proto.Message.ProtocolMessage.Type.STATUS_MENTION_MESSAGE
            }
        }
    };
    return (0, WABinary_1.isJidGroup)(target) ? { groupStatusMentionMessage: inner } : { statusMentionMessage: inner };
};
exports.generateStatusMentionMessage = generateStatusMentionMessage;

const getStatusMentionMetaAttrs = (target) => (0, WABinary_1.isJidGroup)(target) ? { is_group_status_mention: 'true' } : { is_status_mention: 'true' };
exports.getStatusMentionMetaAttrs = getStatusMentionMetaAttrs;

const getStatusMention = (message) => {
    const group = message?.groupStatusMentionMessage?.message?.protocolMessage;
    const user = message?.statusMentionMessage?.message?.protocolMessage;
    const protocol = group || user;
    if (!protocol || protocol.type !== WAProto_1.proto.Message.ProtocolMessage.Type.STATUS_MENTION_MESSAGE) return undefined;
    return { statusId: protocol.key?.id ?? undefined, statusKey: protocol.key ?? undefined, isGroupMention: !!group };
};
exports.getStatusMention = getStatusMention;
