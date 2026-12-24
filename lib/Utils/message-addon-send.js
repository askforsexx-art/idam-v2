"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAddonMetaAttrs = exports.getPollAddOptionMetaNode = exports.buildPollAddOptionMessage = exports.encodePollAddOptionMessage = exports.buildEventEditMessage = exports.buildEventResponseMessage = exports.buildPollVoteMessage = void 0;
const boom_1 = require("@hapi/boom");
const { randomBytes } = require('crypto');
const WAProto_1 = require("../../WAProto");
const WABinary_1 = require("../WABinary");
const crypto_1 = require("./crypto");
const message_addon_1 = require("./message-addon");
const message_secret_crypto_1 = require("./message-secret-crypto");
const messages_1 = require("./messages");
const proto_wire_1 = require("./proto-wire");

const proto = WAProto_1.proto;
const { EventResponseType } = proto.Message.EventResponseMessage;

const EVENT_RESPONSES = {
    going: EventResponseType.GOING,
    notGoing: EventResponseType.NOT_GOING,
    maybe: EventResponseType.MAYBE
};

const toWireKey = ({ remoteJid, fromMe, id, participant }) => ({
    remoteJid,
    fromMe: !!fromMe,
    id,
    ...(participant ? { participant } : {})
});

const encryptAddon = (plaintext, key, messageSecret, { originalSender, addonSender }, useCase) => {
    if (!key.id) {
        throw new boom_1.Boom(`${useCase} requires the ID of the message it answers`, { statusCode: 400 });
    }
    const encIv = randomBytes(12);
    const encPayload = message_secret_crypto_1.messageSecretCrypto.encryptAddon(plaintext, messageSecret, encIv, key.id, { originalSender: (0, WABinary_1.jidNormalizedUser)(originalSender), addonSender: (0, WABinary_1.jidNormalizedUser)(addonSender) }, useCase);
    return { encPayload, encIv };
};

const buildPollVoteMessage = ({ key, selectedOptions }, messageSecret, jids) => {
    if (!Array.isArray(selectedOptions)) {
        throw new boom_1.Boom('pollVote.selectedOptions must be an array; pass an empty one to remove the vote', { statusCode: 400 });
    }
    const hashes = new Map();
    for (const option of selectedOptions) {
        if (typeof option === 'string' ? !option : option?.length !== 32) {
            throw new boom_1.Boom('Each poll vote option must be an option name or its 32 byte hash', { statusCode: 400 });
        }
        const hash = typeof option === 'string' ? (0, crypto_1.sha256)(Buffer.from(option)) : option;
        hashes.set(Buffer.from(hash).toString('base64'), hash);
    }
    const plaintext = proto.Message.PollVoteMessage.encode({ selectedOptions: [...hashes.values()] }).finish();
    return {
        pollUpdateMessage: {
            pollCreationMessageKey: toWireKey(key),
            vote: encryptAddon(plaintext, key, messageSecret, jids, 'Poll Vote'),
            senderTimestampMs: Date.now()
        }
    };
};
exports.buildPollVoteMessage = buildPollVoteMessage;

const buildEventResponseMessage = ({ key, response, extraGuestCount }, messageSecret, jids) => {
    if (!Object.prototype.hasOwnProperty.call(EVENT_RESPONSES, response)) {
        throw new boom_1.Boom('eventResponse.response must be going, notGoing or maybe', { statusCode: 400 });
    }
    if (extraGuestCount !== undefined && (!Number.isInteger(extraGuestCount) || extraGuestCount < 0)) {
        throw new boom_1.Boom('eventResponse.extraGuestCount must be a whole number, 0 or more', { statusCode: 400 });
    }
    const plaintext = proto.Message.EventResponseMessage.encode({
        response: EVENT_RESPONSES[response],
        timestampMs: Date.now(),
        extraGuestCount
    }).finish();
    return {
        encEventResponseMessage: {
            eventCreationMessageKey: toWireKey(key),
            ...encryptAddon(plaintext, key, messageSecret, jids, 'Event Response')
        }
    };
};
exports.buildEventResponseMessage = buildEventResponseMessage;

const buildEventEditMessage = (options, messageSecret, jids) => {
    const name = options.name?.trim();
    if (!name) {
        throw new boom_1.Boom('eventEdit.name is required', { statusCode: 400 });
    }
    const startTime = Math.floor(options.startDate.getTime() / 1000);
    const endTime = options.endDate ? Math.floor(options.endDate.getTime() / 1000) : undefined;
    if (!options.isCancelled && endTime !== undefined && endTime < startTime) {
        throw new boom_1.Boom('eventEdit.endDate cannot be before startDate', { statusCode: 400 });
    }
    if (options.reminderOffsetSec !== undefined &&
        (!Number.isInteger(options.reminderOffsetSec) || options.reminderOffsetSec < 0)) {
        throw new boom_1.Boom('eventEdit.reminderOffsetSec must be a whole number of seconds, 0 or more', { statusCode: 400 });
    }
    const wireKey = toWireKey(options.key);
    const eventMessage = {
        name,
        description: options.description,
        startTime,
        endTime,
        isCanceled: options.isCancelled ?? false,
        location: options.location,
        joinLink: options.joinLink,
        extraGuestsAllowed: options.extraGuestsAllowed,
        ...(options.isScheduleCall !== undefined ? { isScheduleCall: options.isScheduleCall } : {}),
        ...(options.reminderOffsetSec !== undefined
            ? { hasReminder: true, reminderOffsetSec: options.reminderOffsetSec }
            : {})
    };
    const plaintext = proto.Message.encode({
        protocolMessage: {
            key: wireKey,
            type: proto.Message.ProtocolMessage.Type.MESSAGE_EDIT,
            timestampMs: Date.now(),
            editedMessage: { eventMessage }
        }
    }).finish();
    return {
        secretEncryptedMessage: {
            targetMessageKey: wireKey,
            ...encryptAddon(plaintext, options.key, messageSecret, jids, 'Event Edit'),
            secretEncType: proto.Message.SecretEncryptedMessage.SecretEncType.EVENT_EDIT
        }
    };
};
exports.buildEventEditMessage = buildEventEditMessage;

const POLL_ADD_OPTION_MESSAGE_FIELD = 121;

const encodePollAddOptionMessage = ({ pollCreationMessageKey, addOption, metadata }) => {
    const parts = [];
    if (pollCreationMessageKey) {
        parts.push((0, proto_wire_1.bytesField)(1, proto.MessageKey.encode(pollCreationMessageKey).finish()));
    }
    if (addOption) {
        const option = [];
        if (addOption.optionName !== undefined) option.push((0, proto_wire_1.stringField)(1, addOption.optionName));
        if (addOption.optionHash !== undefined) option.push((0, proto_wire_1.bytesField)(2, addOption.optionHash));
        if (addOption.optionDatetime !== undefined) option.push((0, proto_wire_1.varintField)(3, addOption.optionDatetime));
        parts.push((0, proto_wire_1.bytesField)(2, Buffer.concat(option)));
    }
    if (metadata) {
        const meta = [];
        if (metadata.pollNameHash) meta.push((0, proto_wire_1.bytesField)(1, metadata.pollNameHash));
        if (metadata.lastEditStanzaId !== undefined) meta.push((0, proto_wire_1.stringField)(2, metadata.lastEditStanzaId));
        parts.push((0, proto_wire_1.bytesField)(3, Buffer.concat(meta)));
    }
    return Buffer.concat(parts);
};
exports.encodePollAddOptionMessage = encodePollAddOptionMessage;

const buildPollAddOptionMessage = (key, optionName, messageSecret, originalSender, addonSender) => {
    if (!key.id) {
        throw new boom_1.Boom('Poll add-option requires the poll message ID', { statusCode: 400 });
    }
    if (!optionName) {
        throw new boom_1.Boom('Poll add-option requires an option name', { statusCode: 400 });
    }
    const plaintext = (0, proto_wire_1.bytesField)(POLL_ADD_OPTION_MESSAGE_FIELD, encodePollAddOptionMessage({ pollCreationMessageKey: key, addOption: { optionName } }));
    const encIv = randomBytes(12);
    const encPayload = message_secret_crypto_1.messageSecretCrypto.encryptAddon(plaintext, messageSecret, encIv, key.id, { originalSender: (0, WABinary_1.jidNormalizedUser)(originalSender), addonSender: (0, WABinary_1.jidNormalizedUser)(addonSender) }, 'Poll Add Option');
    return {
        secretEncryptedMessage: {
            targetMessageKey: key,
            secretEncType: message_addon_1.SECRET_ENC_TYPE.POLL_ADD_OPTION,
            encPayload,
            encIv
        },
        messageContextInfo: {
            messageSecret: randomBytes(32),
            messageAssociation: {
                associationType: 20,
                parentMessageKey: key
            }
        }
    };
};
exports.buildPollAddOptionMessage = buildPollAddOptionMessage;

const getPollAddOptionMetaNode = (message) => {
    const content = (0, messages_1.normalizeMessageContent)(message);
    if (Number(content?.secretEncryptedMessage?.secretEncType) !== message_addon_1.SECRET_ENC_TYPE.POLL_ADD_OPTION) {
        return undefined;
    }
    return {
        tag: 'meta',
        attrs: {
            message_association_type: 'poll_add_option',
            polltype: 'add_option'
        }
    };
};
exports.getPollAddOptionMetaNode = getPollAddOptionMetaNode;

const getAddonMetaAttrs = (message) => {
    const content = (0, messages_1.normalizeMessageContent)(message);
    if (content?.pollUpdateMessage?.vote) {
        return { polltype: 'vote', content_type: 'add_on' };
    }
    if (content?.eventMessage) {
        return { event_type: 'creation' };
    }
    if (content?.encEventResponseMessage) {
        return { event_type: 'response' };
    }
    if (Number(content?.secretEncryptedMessage?.secretEncType) === message_addon_1.SECRET_ENC_TYPE.EVENT_EDIT) {
        return { event_type: 'edit' };
    }
    if (Number(content?.secretEncryptedMessage?.secretEncType) === message_addon_1.SECRET_ENC_TYPE.POLL_EDIT) {
        return { polltype: 'edit' };
    }
    if (content?.eventInviteMessage) {
        return { context_source: 'event_invitation' };
    }
    return undefined;
};
exports.getAddonMetaAttrs = getAddonMetaAttrs;
