"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeNonAdminMessageCheck = void 0;
const WAProto_1 = require("../../WAProto");
const WABinary_1 = require("../WABinary");

const MEMBER_CONTENT = new Set([
    'senderKeyDistributionMessage',
    'fastRatchetKeySenderKeyDistributionMessage',
    'groupRootKeyShare',
    'rootSecretDistributeMessage',
    'messageContextInfo',
    'reactionMessage',
    'encReactionMessage',
    'pollUpdateMessage',
    'encEventResponseMessage'
]);

const { Type } = WAProto_1.proto.Message.ProtocolMessage;

const MEMBER_PROTOCOL_TYPES = new Set([
    Type.REVOKE,
    Type.MESSAGE_UNSCHEDULE,
    Type.GROUP_MEMBER_LABEL_CHANGE,
    Type.GROUP_ROOT_KEY_REQUEST,
    Type.GROUP_ROOT_KEY_SHARE
]);

const isMemberProtocolMessage = ({ type, editedMessage }) => !editedMessage && MEMBER_PROTOCOL_TYPES.has(type ?? Type.REVOKE);

const COMMENT_CONTENT = new Set(['commentMessage', 'encCommentMessage']);

const WRAPPERS = new Set([
    'ephemeralMessage',
    'viewOnceMessage',
    'documentWithCaptionMessage',
    'viewOnceMessageV2',
    'viewOnceMessageV2Extension',
    'editedMessage',
    'associatedChildMessage',
    'pollCreationOptionImageMessage',
    'groupStatusMessage',
    'groupStatusMessageV2',
    'audioStickerMessage'
]);

const MAX_WRAPPERS = 5;

const isMemberContent = (content, metadata, wrappersLeft = MAX_WRAPPERS) => {
    if (!content) return true;
    return Object.entries(content).every(([key, value]) => !value ||
        MEMBER_CONTENT.has(key) ||
        (key === 'protocolMessage' && isMemberProtocolMessage(value)) ||
        (metadata.isCommunityAnnounce && COMMENT_CONTENT.has(key)) ||
        (wrappersLeft > 0 &&
            WRAPPERS.has(key) &&
            isMemberContent(value.message, metadata, wrappersLeft - 1)));
};

const collectUserIds = (...jids) => {
    const ids = {};
    for (const jid of jids) {
        if (!jid) continue;
        if ((0, WABinary_1.isLidUser)(jid) || (0, WABinary_1.isHostedLidUser)(jid)) {
            ids.lid ||= (0, WABinary_1.jidDecode)(jid)?.user;
        }
        else if ((0, WABinary_1.isPnUser)(jid) || (0, WABinary_1.isHostedPnUser)(jid)) {
            ids.pn ||= (0, WABinary_1.jidDecode)(jid)?.user;
        }
    }
    return ids;
};

const isAdmin = ({ admin, isAdmin: ia, isSuperAdmin }) => !!(admin || ia || isSuperAdmin);

const isSameUser = (a, b) => (!!a.lid && a.lid === b.lid) || (!!a.pn && a.pn === b.pn);

const canCompare = (a, b) => (!!a.lid && !!b.lid) || (!!a.pn && !!b.pn);

const makeNonAdminMessageCheck = ({ dropNonAdminMessages, cachedGroupMetadata }, lidMapping, logger) => {
    return async (message) => {
        const { remoteJid, participant, participantAlt, fromMe } = message.key;
        if (!dropNonAdminMessages || fromMe || !participant || !remoteJid || !(0, WABinary_1.isJidGroup)(remoteJid)) {
            return false;
        }
        try {
            const metadata = await cachedGroupMetadata(remoteJid);
            if (!metadata?.announce || isMemberContent(message.message, metadata)) {
                return false;
            }
            const admins = metadata.participants.filter(isAdmin).map(p => collectUserIds(p.id, p.lid, p.phoneNumber));
            if (!admins.length) return false;
            let sender = collectUserIds(participant, participantAlt);
            if (!admins.every(admin => canCompare(admin, sender))) {
                const alt = sender.lid
                    ? await lidMapping.getPNForLID(participant)
                    : await lidMapping.getLIDForPN(participant, { useUSync: false });
                sender = collectUserIds(participant, participantAlt, alt);
            }
            return admins.every(admin => canCompare(admin, sender) && !isSameUser(admin, sender));
        }
        catch (error) {
            logger.warn({ error, key: message.key }, 'failed to check the sender against the cached group admins');
            return false;
        }
    };
};
exports.makeNonAdminMessageCheck = makeNonAdminMessageCheck;
