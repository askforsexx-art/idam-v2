"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.decryptPollVote = exports.getChatId = exports.shouldIncrementChatUnread = exports.isRealMessage = exports.cleanMessage = exports.storeTcTokensFromHistorySync = void 0;
const WAProto_1 = require("../../WAProto");
const Types_1 = require("../Types");
const messages_1 = require("../Utils/messages");
const WABinary_1 = require("../WABinary");
const crypto_1 = require("./crypto");
const generics_1 = require("./generics");
const message_addon_1 = require("./message-addon");
const history_1 = require("./history");
const tc_token_utils_1 = require("./tc-token-utils");
const REAL_MSG_STUB_TYPES = new Set([
    Types_1.WAMessageStubType.CALL_MISSED_GROUP_VIDEO,
    Types_1.WAMessageStubType.CALL_MISSED_GROUP_VOICE,
    Types_1.WAMessageStubType.CALL_MISSED_VIDEO,
    Types_1.WAMessageStubType.CALL_MISSED_VOICE
]);
const REAL_MSG_REQ_ME_STUB_TYPES = new Set([
    Types_1.WAMessageStubType.GROUP_PARTICIPANT_ADD
]);
 
const cleanMessage = (message, meId, { bypassViewOnce = false } = {}) => {
    if (bypassViewOnce && message?.message) {
        let inner = message.message;
        let changed = false;
        while (inner && (inner.viewOnceMessage || inner.viewOnceMessageV2 || inner.viewOnceMessageV2Extension)) {
            inner = (inner.viewOnceMessage || inner.viewOnceMessageV2 || inner.viewOnceMessageV2Extension)?.message;
            changed = true;
            if (!inner) break;
        }
        if (changed && inner) message.message = inner;
    }
    

    message.key.remoteJid = (0, WABinary_1.jidNormalizedUser)(message.key.remoteJid);
    message.key.participant = message.key.participant ? (0, WABinary_1.jidNormalizedUser)(message.key.participant) : undefined;
    const content = (0, messages_1.normalizeMessageContent)(message.message);
    

    if (content === null || content === void 0 ? void 0 : content.reactionMessage) {
        normaliseKey(content.reactionMessage.key);
    }
    if (content === null || content === void 0 ? void 0 : content.pollUpdateMessage) {
        normaliseKey(content.pollUpdateMessage.pollCreationMessageKey);
    }
    function normaliseKey(msgKey) {
        

        

        if (!message.key.fromMe) {
            

            

            msgKey.fromMe = !msgKey.fromMe
                ? (0, WABinary_1.areJidsSameUser)(msgKey.participant || msgKey.remoteJid, meId)
                

                

                : false;
            

            msgKey.remoteJid = message.key.remoteJid;
            

            msgKey.participant = msgKey.participant || message.key.participant;
        }
    }
};
exports.cleanMessage = cleanMessage;
const isRealMessage = (message, meId) => {
    var _a;
    const normalizedContent = (0, messages_1.normalizeMessageContent)(message.message);
    const hasSomeContent = !!(0, messages_1.getContentType)(normalizedContent);
    return (!!normalizedContent
        || REAL_MSG_STUB_TYPES.has(message.messageStubType)
        || (REAL_MSG_REQ_ME_STUB_TYPES.has(message.messageStubType)
            && ((_a = message.messageStubParameters) === null || _a === void 0 ? void 0 : _a.some(p => (0, WABinary_1.areJidsSameUser)(meId, p)))))
        && hasSomeContent
        && !(normalizedContent === null || normalizedContent === void 0 ? void 0 : normalizedContent.protocolMessage)
        && !(normalizedContent === null || normalizedContent === void 0 ? void 0 : normalizedContent.reactionMessage)
        && !(normalizedContent === null || normalizedContent === void 0 ? void 0 : normalizedContent.pollUpdateMessage);
};
exports.isRealMessage = isRealMessage;
const shouldIncrementChatUnread = (message) => (!message.key.fromMe && !message.messageStubType);
exports.shouldIncrementChatUnread = shouldIncrementChatUnread;
 
const getChatId = ({ remoteJid, participant, fromMe }) => {
    if ((0, WABinary_1.isJidBroadcast)(remoteJid)
        && !(0, WABinary_1.isJidStatusBroadcast)(remoteJid)
        && !fromMe) {
        return participant;
    }
    return remoteJid;
};
exports.getChatId = getChatId;
 
function decryptPollVote({ encPayload, encIv }, { pollCreatorJid, pollMsgId, pollEncKey, voterJid, }) {
    const sign = Buffer.concat([
        toBinary(pollMsgId),
        toBinary(pollCreatorJid),
        toBinary(voterJid),
        toBinary('Poll Vote'),
        new Uint8Array([1])
    ]);
    const key0 = (0, crypto_1.hmacSign)(pollEncKey, new Uint8Array(32), 'sha256');
    const decKey = (0, crypto_1.hmacSign)(sign, key0, 'sha256');
    const aad = toBinary(`${pollMsgId}\u0000${voterJid}`);
    const decrypted = (0, crypto_1.aesDecryptGCM)(encPayload, decKey, encIv, aad);
    return WAProto_1.proto.Message.PollVoteMessage.decode(decrypted);
    function toBinary(txt) {
        return Buffer.from(txt);
    }
}
exports.decryptPollVote = decryptPollVote;
const getAddonParentMessage = async (targetKey, getMessage, lidMapping, logger) => {
    const primary = await getMessage(targetKey).catch(() => undefined);
    if (primary) {
        return primary;
    }
    const field = (0, WABinary_1.isJidGroup)(targetKey.remoteJid) ? 'participant' : 'remoteJid';
    const altField = field === 'participant' ? 'participantAlt' : 'remoteJidAlt';
    let alt = targetKey[altField] ?? undefined;
    const fieldValue = targetKey[field];
    if (!alt && fieldValue) {
        const jid = fieldValue;
        const decoded = (0, WABinary_1.jidDecode)(jid);
        const plain = decoded
            ? (0, WABinary_1.isHostedLidUser)(jid)
                ? (0, WABinary_1.jidEncode)(decoded.user, 'lid')
                : (0, WABinary_1.isHostedPnUser)(jid)
                    ? (0, WABinary_1.jidEncode)(decoded.user, 's.whatsapp.net')
                    : (0, WABinary_1.jidNormalizedUser)(jid)
            : '';
        try {
            alt = ((0, WABinary_1.isLidUser)(plain)
                ? await lidMapping?.getPNForLID(plain)
                : (0, WABinary_1.isPnUser)(plain)
                    ? await lidMapping?.getLIDForPN(plain)
                    : undefined) ?? undefined;
        }
        catch (err) {
            logger?.debug({ err, jid }, 'poll add-option: LID/PN lookup failed');
        }
    }
    return alt ? getMessage({ ...targetKey, [field]: (0, WABinary_1.jidNormalizedUser)(alt) }).catch(() => undefined) : undefined;
};

const isSamePollActor = async (original, addonForms, me, lidMapping) => {
    const isAddon = (jid) => addonForms.some(form => !!form && (0, WABinary_1.areJidsSameUser)(jid, form));
    if (isAddon(original)) {
        return true;
    }
    const isMe = (jid) => (!!me?.id && (0, WABinary_1.areJidsSameUser)(jid, me.id)) || (!!me?.lid && (0, WABinary_1.areJidsSameUser)(jid, me.lid));
    if (isMe(original) && addonForms.some(form => !!form && isMe(form))) {
        return true;
    }
    const plainOriginal = (0, WABinary_1.jidNormalizedUser)(original);
    try {
        const alt = (0, WABinary_1.isLidUser)(plainOriginal)
            ? await lidMapping?.getPNForLID(plainOriginal)
            : (0, WABinary_1.isPnUser)(plainOriginal)
                ? await lidMapping?.getLIDForPN(plainOriginal)
                : undefined;
        return !!alt && isAddon(alt);
    }
    catch {
        return false;
    }
};

const legacyPollVoteEmit = async (message, content, { ev, getMessage, meId, logger }) => {
    const creationMsgKey = content.pollUpdateMessage.pollCreationMessageKey;
    const pollMsg = await getMessage(creationMsgKey);
    if (pollMsg) {
        const meIdNormalised = (0, WABinary_1.jidNormalizedUser)(meId);
        const pollCreatorJid = (0, generics_1.getKeyAuthor)(creationMsgKey, meIdNormalised);
        const voterJid = (0, generics_1.getKeyAuthor)(message.key, meIdNormalised);
        const pollEncKey = pollMsg.messageContextInfo?.messageSecret;
        try {
            const voteMsg = decryptPollVote(content.pollUpdateMessage.vote, {
                pollEncKey,
                pollCreatorJid,
                pollMsgId: creationMsgKey.id,
                voterJid,
            });
            ev.emit('polls.vote', { pollId: creationMsgKey.id, pollCreationMessageKey: creationMsgKey, pollUpdateMessageKey: message.key, voterJid, vote: voteMsg, senderTimestampMs: content.pollUpdateMessage.senderTimestampMs?.toNumber ? content.pollUpdateMessage.senderTimestampMs.toNumber() : content.pollUpdateMessage.senderTimestampMs });
            ev.emit('messages.update', [
                {
                    key: creationMsgKey,
                    update: {
                        pollUpdates: [
                            {
                                pollUpdateMessageKey: message.key,
                                vote: voteMsg,
                                senderTimestampMs: content.pollUpdateMessage.senderTimestampMs.toNumber(),
                            }
                        ]
                    }
                }
            ]);
        }
        catch (err) {
            logger?.warn({ err, creationMsgKey }, 'failed to decrypt poll vote');
        }
    }
    else {
        logger?.warn({ creationMsgKey }, 'poll creation message not found, cannot decrypt update');
    }
};

const legacyEventResponseEmit = async (message, content, { ev, getMessage, meId, logger, signalRepository }) => {
    const encEventResponse = content.encEventResponseMessage;
    const creationMsgKey = encEventResponse.eventCreationMessageKey;
    const eventMsg = await getMessage(creationMsgKey);
    if (eventMsg) {
        try {
            const meIdNormalised = (0, WABinary_1.jidNormalizedUser)(meId);
            const eventCreatorKey = creationMsgKey.participant || creationMsgKey.remoteJid;
            const eventCreatorPn = (0, WABinary_1.isLidUser)(eventCreatorKey) && signalRepository && signalRepository.lidMapping
                ? (await signalRepository.lidMapping.getPNForLID(eventCreatorKey)) || eventCreatorKey
                : eventCreatorKey;
            const eventCreatorJid = (0, generics_1.getKeyAuthor)({ remoteJid: (0, WABinary_1.jidNormalizedUser)(eventCreatorPn), fromMe: meIdNormalised === eventCreatorPn }, meIdNormalised);
            const responderJid = (0, generics_1.getKeyAuthor)(message.key, meIdNormalised);
            const eventEncKey = eventMsg.messageContextInfo && eventMsg.messageContextInfo.messageSecret;
            if (!eventEncKey) {
                logger?.warn({ creationMsgKey }, 'event response: missing messageSecret for decryption');
            }
            else {
                const responseMsg = decryptEventResponse(encEventResponse, {
                    eventEncKey,
                    eventCreatorJid,
                    eventMsgId: creationMsgKey.id,
                    responderJid
                });
                ev.emit('messages.update', [
                    {
                        key: creationMsgKey,
                        update: {
                            eventResponses: [
                                {
                                    eventResponseMessageKey: message.key,
                                    senderTimestampMs: responseMsg.timestampMs,
                                    response: responseMsg
                                }
                            ]
                        }
                    }
                ]);
            }
        }
        catch (err) {
            logger?.warn({ err, creationMsgKey }, 'failed to decrypt event response');
        }
    }
    else {
        logger?.warn({ creationMsgKey }, 'event creation message not found, cannot decrypt response');
    }
};

async function processMessageAddon(message, { ev, creds, signalRepository, getMessage, logger, messageSecretStore }) {
    const result = await (0, message_addon_1.decryptMessageAddon)({ key: message.key, message: message.message, messageTimestamp: message.messageTimestamp }, {
        me: { id: creds.me.id, lid: creds.me.lid },
        getParent: (0, message_addon_1.makeAddonParentLookup)(getMessage),
        getStoredParent: messageSecretStore && (key => messageSecretStore.get(key)),
        lidMapping: signalRepository?.lidMapping,
        logger
    });
    if (!result.ok) {
        const quiet = result.reason === 'parent-missing' || result.reason === 'secret-missing';
        if (quiet && result.kind === 'pollAddOption') {
            logger?.debug({ key: message.key, reason: result.reason }, 'poll add-option parent not available yet, will retry on redelivery');
            return false;
        }
        logger?.[quiet ? 'debug' : 'warn']({ key: message.key, kind: result.kind, reason: result.reason, targetKey: result.targetKey, err: result.error }, 'could not decrypt message addon');
        const content = (0, messages_1.normalizeMessageContent)(message.message);
        if (content && result.kind === 'pollVote') {
            await legacyPollVoteEmit(message, content, { ev, getMessage, meId: creds.me.id, logger });
        }
        else if (content && result.kind === 'eventResponse') {
            await legacyEventResponseEmit(message, content, { ev, getMessage, meId: creds.me.id, logger, signalRepository });
        }
        return;
    }
    const content = (0, messages_1.normalizeMessageContent)(message.message);
    switch (result.kind) {
        case 'pollVote':
            ev.emit('messages.update', [
                {
                    key: result.targetKey,
                    update: {
                        pollUpdates: [
                            {
                                pollUpdateMessageKey: message.key,
                                vote: result.message,
                                senderTimestampMs: content?.pollUpdateMessage?.senderTimestampMs
                                    ? (0, generics_1.toNumber)(content.pollUpdateMessage.senderTimestampMs)
                                    : undefined
                            }
                        ]
                    }
                }
            ]);
            break;
        case 'eventResponse': {
            const eventResponse = {
                eventResponseMessageKey: message.key,
                senderTimestampMs: result.message.timestampMs,
                response: result.message
            };
            ev.emit('messages.update', [{ key: result.targetKey, update: { eventResponses: [eventResponse] } }]);
            break;
        }
        case 'encReaction':
            ev.emit('messages.reaction', [{ key: result.targetKey, reaction: { ...result.message, key: message.key } }]);
            break;
        case 'eventEdit':
        case 'messageEdit':
        case 'pollEdit': {
            const edit = result.message.protocolMessage;
            if (!edit?.editedMessage) {
                logger?.warn({ key: message.key, kind: result.kind }, 'decrypted edit carries no edited message');
                break;
            }
            ev.emit('messages.update', [
                {
                    key: { ...message.key, id: result.targetKey.id },
                    update: {
                        message: { editedMessage: { message: edit.editedMessage } },
                        messageTimestamp: edit.timestampMs
                            ? Math.floor((0, generics_1.toNumber)(edit.timestampMs) / 1000)
                            : message.messageTimestamp
                    }
                }
            ]);
            break;
        }
        case 'encComment': {
            const comment = { ...message, message: result.message, commentMetadata: { commentParentKey: result.targetKey } };
            messageSecretStore?.rememberMessages([comment]);
            ev.emit('messages.upsert', { messages: [comment], type: 'notify' });
            break;
        }
        case 'pollAddOption': {
            const pollAddOption = result.message.pollAddOptionMessage;
            if (!pollAddOption?.addOption?.optionName) {
                logger?.warn({ key: message.key }, 'decrypted poll add-option carries no option');
                break;
            }
            const parent = await getAddonParentMessage(result.targetKey, getMessage, signalRepository?.lidMapping, logger);
            if (parent) {
                const creation = (0, messages_1.getPollCreationMessage)(parent);
                if (!creation) {
                    logger?.warn({ key: message.key, targetKey: result.targetKey }, 'dropping poll add-option: parent is not a poll');
                    break;
                }
                const creatorAdded = (!!result.targetKey.fromMe && !!message.key.fromMe) ||
                    (await isSamePollActor(result.usedJids.original, [result.usedJids.addon, message.key.participant, message.key.participantAlt], creds.me, signalRepository?.lidMapping));
                if (creation.allowAddOption !== true && !creatorAdded) {
                    logger?.warn({ key: message.key, targetKey: result.targetKey }, 'dropping poll add-option: parent poll does not allow additions');
                    break;
                }
            }
            ev.emit('messages.update', [
                {
                    key: result.targetKey,
                    update: {
                        pollAddOption: {
                            pollCreationMessageKey: result.targetKey,
                            addOption: {
                                optionName: pollAddOption.addOption.optionName,
                                optionHash: pollAddOption.addOption.optionHash ?? undefined,
                                optionDatetime: pollAddOption.addOption.optionDatetime
                                    ? (0, generics_1.toNumber)(pollAddOption.addOption.optionDatetime)
                                    : undefined
                            },
                            metadata: pollAddOption.metadata
                                ? {
                                    pollNameHash: pollAddOption.metadata.pollNameHash ?? undefined,
                                    lastEditStanzaId: pollAddOption.metadata.lastEditStanzaId ?? undefined
                                }
                                : undefined
                        }
                    }
                }
            ]);
            break;
        }
        default:
            logger?.debug({ key: message.key, kind: result.kind }, 'decrypted message addon has no event mapping');
    }
    return true;
}


const storeTcTokensFromHistorySync = async (chats, signalRepository, keyStore, logger) => {
    const lidMapping = (signalRepository === null || signalRepository === void 0 ? void 0 : signalRepository.lidMapping) || signalRepository;
    const getLIDForPN = (lidMapping === null || lidMapping === void 0 ? void 0 : lidMapping.getLIDForPN)?.bind(lidMapping) || (async () => null);
    const candidates = [];
    for (const chat of chats || []) {
        const ts = chat.tcTokenTimestamp ? (0, generics_1.toNumber)(chat.tcTokenTimestamp) : 0;
        if (chat.tcToken?.length && ts > 0) {
            const jid = (0, WABinary_1.jidNormalizedUser)(chat.id);
            const storageJid = await (0, tc_token_utils_1.resolveTcTokenJid)(jid, getLIDForPN);
            candidates.push({
                storageJid,
                token: Buffer.from(chat.tcToken),
                ts,
                senderTs: chat.tcTokenSenderTimestamp ? (0, generics_1.toNumber)(chat.tcTokenSenderTimestamp) : undefined
            });
        }
    }
    if (!candidates.length) {
        return;
    }
    const jids = candidates.map(c => c.storageJid);
    const existing = await keyStore.get('tctoken', jids);
    const entries = {};
    for (const c of candidates) {
        const existingEntry = existing[c.storageJid];
        const existingTs = existingEntry?.timestamp ? Number(existingEntry.timestamp) : 0;
        if (existingTs > 0 && existingTs >= c.ts) {
            continue;
        }
        entries[c.storageJid] = {
            ...existingEntry,
            token: c.token,
            timestamp: String(c.ts),
            ...(c.senderTs !== undefined ? { senderTimestamp: c.senderTs } : {})
        };
    }
    if (Object.keys(entries).length) {
        logger?.debug({ count: Object.keys(entries).length }, 'storing tctokens from history sync');
        try {
            const indexWrite = await (0, tc_token_utils_1.buildMergedTcTokenIndexWrite)(keyStore, Object.keys(entries));
            await keyStore.set({ tctoken: { ...entries, ...indexWrite } });
        }
        catch (err) {
            logger?.warn({ err }, 'failed to store tctokens from history sync');
        }
    }
};
exports.storeTcTokensFromHistorySync = storeTcTokensFromHistorySync;
const processMessage = async (message, { shouldProcessHistoryMsg, ev, creds, keyStore, signalRepository, logger, options, getMessage, messageSecretStore, isBlockedNonAdminMessage, enqueueHistoryChunk }) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    const meId = creds.me.id;
    const { accountSettings } = creds;
    messageSecretStore?.rememberMessages([message]);
    const chat = { id: (0, WABinary_1.jidNormalizedUser)((0, exports.getChatId)(message.key)) };
    const isRealMsg = (0, exports.isRealMessage)(message, meId);
    if (isRealMsg) {
        chat.conversationTimestamp = (0, generics_1.toNumber)(message.messageTimestamp);
        

        if ((0, exports.shouldIncrementChatUnread)(message)) {
            chat.unreadCount = (chat.unreadCount || 0) + 1;
        }
    }
    const content = (0, messages_1.normalizeMessageContent)(message.message);
    

    

    if ((isRealMsg || ((_b = (_a = content === null || content === void 0 ? void 0 : content.reactionMessage) === null || _a === void 0 ? void 0 : _a.key) === null || _b === void 0 ? void 0 : _b.fromMe))
        && (accountSettings === null || accountSettings === void 0 ? void 0 : accountSettings.unarchiveChats)) {
        chat.archived = false;
        chat.readOnly = false;
    }
    const protocolMsg = content === null || content === void 0 ? void 0 : content.protocolMessage;
    if (protocolMsg) {
        const SELF_ONLY_TYPES = new Set([
            WAProto_1.proto.Message.ProtocolMessage.Type.HISTORY_SYNC_NOTIFICATION,
            WAProto_1.proto.Message.ProtocolMessage.Type.APP_STATE_SYNC_KEY_SHARE,
            WAProto_1.proto.Message.ProtocolMessage.Type.LID_MIGRATION_MAPPING_SYNC,
            WAProto_1.proto.Message.ProtocolMessage.Type.PEER_DATA_OPERATION_REQUEST_RESPONSE_MESSAGE
        ]);
        if (protocolMsg.type !== null &&
            protocolMsg.type !== undefined &&
            SELF_ONLY_TYPES.has(protocolMsg.type) &&
            !message.key.fromMe) {
            logger === null || logger === void 0 ? void 0 : logger.warn({ msgId: message.key.id, type: protocolMsg.type, from: message.key.participant || message.key.remoteJid }, 'dropping spoofed self-only protocolMessage from non-self origin');
            return;
        }
        switch (protocolMsg.type) {
            case WAProto_1.proto.Message.ProtocolMessage.Type.HISTORY_SYNC_NOTIFICATION:
                const histNotification = protocolMsg.historySyncNotification;
                const process = shouldProcessHistoryMsg;
                const isLatest = !((_c = creds.processedHistoryMessages) === null || _c === void 0 ? void 0 : _c.length);
                logger === null || logger === void 0 ? void 0 : logger.info({
                    histNotification,
                    process,
                    id: message.key.id,
                    isLatest,
                }, 'got history notification');
                if (process) {
                    if (enqueueHistoryChunk) {
                        await enqueueHistoryChunk(histNotification, message.key, message.messageTimestamp);
                    }
                    else {
                        if (histNotification.syncType !== WAProto_1.proto.HistorySync.HistorySyncType.ON_DEMAND) {
                            ev.emit('creds.update', {
                                processedHistoryMessages: [
                                    ...(creds.processedHistoryMessages || []),
                                    { key: message.key, messageTimestamp: message.messageTimestamp }
                                ]
                            });
                        }
                        const data = await (0, history_1.downloadAndProcessHistorySyncNotification)(histNotification, options);
                        if (data.statuses)
                            messageSecretStore?.rememberMessages(data.statuses);
                        if (signalRepository && data.lidPnMappings && data.lidPnMappings.length) {
                            await signalRepository.storeLIDPNMappings(data.lidPnMappings);
                        }
                        await storeTcTokensFromHistorySync(data.chats, signalRepository, keyStore, logger).catch(err => logger === null || logger === void 0 ? void 0 : logger.warn({ err }, 'failed to store tctokens from history sync'));
                        ev.emit('messaging-history.set', {
                            ...data,
                            isLatest: histNotification.syncType !== WAProto_1.proto.HistorySync.HistorySyncType.ON_DEMAND ? isLatest : undefined,
                            chunkOrder: histNotification.chunkOrder,
                            peerDataRequestSessionId: histNotification.peerDataRequestSessionId
                        });
                    }
                }
                break;
            case WAProto_1.proto.Message.ProtocolMessage.Type.LID_MIGRATION_MAPPING_SYNC: {
                const encoded = protocolMsg.lidMigrationMappingSyncMessage && protocolMsg.lidMigrationMappingSyncMessage.encodedMappingPayload;
                if (encoded && signalRepository) {
                    const { pnToLidMappings } = WAProto_1.proto.LIDMigrationMappingSyncPayload.decode(encoded);
                    const pairs = [];
                    for (const m of pnToLidMappings || []) {
                        const lid = m.latestLid || m.assignedLid;
                        if (m.pn && lid) {
                            pairs.push({ lid: `${lid.toString()}@lid`, pn: `${m.pn.toString()}@s.whatsapp.net` });
                        }
                    }
                    if (pairs.length) {
                        await signalRepository.storeLIDPNMappings(pairs);
                    }
                }
                break;
            }
            case WAProto_1.proto.Message.ProtocolMessage.Type.APP_STATE_SYNC_KEY_SHARE:
                const keys = protocolMsg.appStateSyncKeyShare.keys;
                if (keys === null || keys === void 0 ? void 0 : keys.length) {
                    let newAppStateSyncKeyId = '';
                    await keyStore.transaction(async () => {
                        const newKeys = [];
                        for (const { keyData, keyId } of keys) {
                            const strKeyId = Buffer.from(keyId.keyId).toString('base64');
                            newKeys.push(strKeyId);
                            await keyStore.set({ 'app-state-sync-key': { [strKeyId]: keyData } });
                            newAppStateSyncKeyId = strKeyId;
                        }
                        logger === null || logger === void 0 ? void 0 : logger.info({ newAppStateSyncKeyId, newKeys }, 'injecting new app state sync keys');
                    }, meId);
                    ev.emit('creds.update', { myAppStateKeyId: newAppStateSyncKeyId });
                }
                else {
                    logger === null || logger === void 0 ? void 0 : logger.info({ protocolMsg }, 'recv app state sync with 0 keys');
                }
                break;
            case WAProto_1.proto.Message.ProtocolMessage.Type.REVOKE:
                ev.emit('messages.update', [
                    {
                        key: {
                            ...message.key,
                            id: protocolMsg.key.id
                        },
                        update: { message: null, messageStubType: Types_1.WAMessageStubType.REVOKE, key: message.key }
                    }
                ]);
                break;
            case WAProto_1.proto.Message.ProtocolMessage.Type.EPHEMERAL_SETTING:
                Object.assign(chat, {
                    ephemeralSettingTimestamp: (0, generics_1.toNumber)(message.messageTimestamp),
                    ephemeralExpiration: protocolMsg.ephemeralExpiration || null,
                    ...(protocolMsg.disappearingMode ? { disappearingMode: protocolMsg.disappearingMode } : {})
                });
                break;
            case WAProto_1.proto.Message.ProtocolMessage.Type.PEER_DATA_OPERATION_REQUEST_RESPONSE_MESSAGE:
                const response = protocolMsg.peerDataOperationRequestResponseMessage;
                if (response) {
                    const { peerDataOperationResult } = response;
                    for (const result of peerDataOperationResult) {
                        const { placeholderMessageResendResponse: retryResponse } = result;
                        if (retryResponse) {
                            const webMessageInfo = WAProto_1.proto.WebMessageInfo.decode(retryResponse.webMessageInfoBytes);
                            if (isBlockedNonAdminMessage && (await isBlockedNonAdminMessage(webMessageInfo))) {
                                logger.debug({ key: webMessageInfo.key }, 'dropped resent non-admin message in admin-only group');
                                continue;
                            }
                            ev.emit('messages.update', [
                                { key: webMessageInfo.key, update: { message: webMessageInfo.message } }
                            ]);
                        }
                    }
                }
                break;
        }
    }
    else if (content === null || content === void 0 ? void 0 : content.reactionMessage) {
        const reaction = {
            ...content.reactionMessage,
            key: message.key,
        };
        ev.emit('messages.reaction', [{
                reaction,
                key: content.reactionMessage.key,
            }]);
    }
    else if ((0, message_addon_1.getMessageAddonKind)(content)) {
        const processed = await processMessageAddon(message, { ev, creds, signalRepository, getMessage, logger, messageSecretStore });
        if (processed === false) {
            return;
        }
    }
    else if (message.messageStubType) {
        const jid = message.key.remoteJid;
        

        let participants;
        const emitParticipantsUpdate = (action) => (ev.emit('group-participants.update', { id: jid, author: message.participant, participants, action }));
        const emitGroupUpdate = (update) => {
            var _a;
            ev.emit('groups.update', [{ id: jid, ...update, author: (_a = message.participant) !== null && _a !== void 0 ? _a : undefined }]);
        };
        const emitGroupRequestJoin = (participant, action, method) => {
            ev.emit('group.join-request', { id: jid, author: message.participant, participant, action, method });
        };
        const participantsIncludesMe = () => participants.find(jid => (0, WABinary_1.areJidsSameUser)(meId, jid));
        switch (message.messageStubType) {
            case Types_1.WAMessageStubType.GROUP_PARTICIPANT_LEAVE:
            case Types_1.WAMessageStubType.GROUP_PARTICIPANT_REMOVE:
                participants = message.messageStubParameters || [];
                emitParticipantsUpdate('remove');
                

                if (participantsIncludesMe()) {
                    chat.readOnly = true;
                }
                break;
            case Types_1.WAMessageStubType.GROUP_PARTICIPANT_ADD:
            case Types_1.WAMessageStubType.GROUP_PARTICIPANT_INVITE:
            case Types_1.WAMessageStubType.GROUP_PARTICIPANT_ADD_REQUEST_JOIN:
                participants = message.messageStubParameters || [];
                if (participantsIncludesMe()) {
                    chat.readOnly = false;
                }
                emitParticipantsUpdate('add');
                break;
            case Types_1.WAMessageStubType.GROUP_PARTICIPANT_DEMOTE:
                participants = message.messageStubParameters || [];
                emitParticipantsUpdate('demote');
                break;
            case Types_1.WAMessageStubType.GROUP_PARTICIPANT_PROMOTE:
                participants = message.messageStubParameters || [];
                emitParticipantsUpdate('promote');
                break;
            case Types_1.WAMessageStubType.GROUP_CHANGE_ANNOUNCE:
                const announceValue = (_d = message.messageStubParameters) === null || _d === void 0 ? void 0 : _d[0];
                emitGroupUpdate({ announce: announceValue === 'true' || announceValue === 'on' });
                break;
            case Types_1.WAMessageStubType.GROUP_CHANGE_RESTRICT:
                const restrictValue = (_e = message.messageStubParameters) === null || _e === void 0 ? void 0 : _e[0];
                emitGroupUpdate({ restrict: restrictValue === 'true' || restrictValue === 'on' });
                break;
            case Types_1.WAMessageStubType.GROUP_CHANGE_SUBJECT:
                const name = (_f = message.messageStubParameters) === null || _f === void 0 ? void 0 : _f[0];
                chat.name = name;
                emitGroupUpdate({ subject: name });
                break;
            case Types_1.WAMessageStubType.GROUP_CHANGE_INVITE_LINK:
                const code = (_g = message.messageStubParameters) === null || _g === void 0 ? void 0 : _g[0];
                emitGroupUpdate({ inviteCode: code });
                break;
            case Types_1.WAMessageStubType.GROUP_MEMBER_ADD_MODE:
                const memberAddValue = (_h = message.messageStubParameters) === null || _h === void 0 ? void 0 : _h[0];
                emitGroupUpdate({ memberAddMode: memberAddValue === 'all_member_add' });
                break;
            case Types_1.WAMessageStubType.GROUP_MEMBERSHIP_JOIN_APPROVAL_MODE:
                const approvalMode = (_j = message.messageStubParameters) === null || _j === void 0 ? void 0 : _j[0];
                emitGroupUpdate({ joinApprovalMode: approvalMode === 'on' });
                break;
            case Types_1.WAMessageStubType.GROUP_MEMBERSHIP_JOIN_APPROVAL_REQUEST_NON_ADMIN_ADD: {
                const params = message.messageStubParameters || [];
                emitGroupRequestJoin(params[0], params[1], params[2]);
                break;
            }
        }
    }
    else if (content === null || content === void 0 ? void 0 : content.pollUpdateMessage) {
        const creationMsgKey = content.pollUpdateMessage.pollCreationMessageKey;
        

        const pollMsg = await getMessage(creationMsgKey);
        if (pollMsg) {
            const meIdNormalised = (0, WABinary_1.jidNormalizedUser)(meId);
            const pollCreatorJid = (0, generics_1.getKeyAuthor)(creationMsgKey, meIdNormalised);
            const voterJid = (0, generics_1.getKeyAuthor)(message.key, meIdNormalised);
            const pollEncKey = (_k = pollMsg.messageContextInfo) === null || _k === void 0 ? void 0 : _k.messageSecret;
            try {
                const voteMsg = decryptPollVote(content.pollUpdateMessage.vote, {
                    pollEncKey,
                    pollCreatorJid,
                    pollMsgId: creationMsgKey.id,
                    voterJid,
                });
                ev.emit('polls.vote', { pollId: creationMsgKey.id, pollCreationMessageKey: creationMsgKey, pollUpdateMessageKey: message.key, voterJid, vote: voteMsg, senderTimestampMs: content.pollUpdateMessage.senderTimestampMs?.toNumber ? content.pollUpdateMessage.senderTimestampMs.toNumber() : content.pollUpdateMessage.senderTimestampMs });
                ev.emit('messages.update', [
                    {
                        key: creationMsgKey,
                        update: {
                            pollUpdates: [
                                {
                                    pollUpdateMessageKey: message.key,
                                    vote: voteMsg,
                                    senderTimestampMs: content.pollUpdateMessage.senderTimestampMs.toNumber(),
                                }
                            ]
                        }
                    }
                ]);
            }
            catch (err) {
                logger === null || logger === void 0 ? void 0 : logger.warn({ err, creationMsgKey }, 'failed to decrypt poll vote');
            }
        }
        else {
            logger === null || logger === void 0 ? void 0 : logger.warn({ creationMsgKey }, 'poll creation message not found, cannot decrypt update');
        }
    }
    else if (content && content.encEventResponseMessage) {
        

        const encEventResponse = content.encEventResponseMessage;
        const creationMsgKey = encEventResponse.eventCreationMessageKey;
        const eventMsg = await getMessage(creationMsgKey);
        if (eventMsg) {
            try {
                const meIdNormalised = (0, WABinary_1.jidNormalizedUser)(meId);
                const eventCreatorKey = creationMsgKey.participant || creationMsgKey.remoteJid;
                const eventCreatorPn = (0, WABinary_1.isLidUser)(eventCreatorKey) && signalRepository && signalRepository.lidMapping
                    ? (await signalRepository.lidMapping.getPNForLID(eventCreatorKey)) || eventCreatorKey
                    : eventCreatorKey;
                const eventCreatorJid = (0, generics_1.getKeyAuthor)({ remoteJid: (0, WABinary_1.jidNormalizedUser)(eventCreatorPn), fromMe: meIdNormalised === eventCreatorPn }, meIdNormalised);
                const responderJid = (0, generics_1.getKeyAuthor)(message.key, meIdNormalised);
                const eventEncKey = eventMsg.messageContextInfo && eventMsg.messageContextInfo.messageSecret;
                if (!eventEncKey) {
                    logger === null || logger === void 0 ? void 0 : logger.warn({ creationMsgKey }, 'event response: missing messageSecret for decryption');
                }
                else {
                    const responseMsg = decryptEventResponse(encEventResponse, {
                        eventEncKey,
                        eventCreatorJid,
                        eventMsgId: creationMsgKey.id,
                        responderJid
                    });
                    ev.emit('messages.update', [
                        {
                            key: creationMsgKey,
                            update: {
                                eventResponses: [
                                    {
                                        eventResponseMessageKey: message.key,
                                        senderTimestampMs: responseMsg.timestampMs,
                                        response: responseMsg
                                    }
                                ]
                            }
                        }
                    ]);
                }
            }
            catch (err) {
                logger === null || logger === void 0 ? void 0 : logger.warn({ err, creationMsgKey }, 'failed to decrypt event response');
            }
        }
        else {
            logger === null || logger === void 0 ? void 0 : logger.warn({ creationMsgKey }, 'event creation message not found, cannot decrypt response');
        }
    }
    if (Object.keys(chat).length > 1) {
        ev.emit('chats.update', [chat]);
    }
};
exports.default = processMessage;

 
function decryptEventResponse({ encPayload, encIv }, { eventCreatorJid, eventMsgId, eventEncKey, responderJid }) {
    const toBinary = (txt) => Buffer.from(txt);
    const sign = Buffer.concat([
        toBinary(eventMsgId),
        toBinary(eventCreatorJid),
        toBinary(responderJid),
        toBinary('Event Response'),
        new Uint8Array([1])
    ]);
    const key0 = (0, crypto_1.hmacSign)(eventEncKey, new Uint8Array(32), 'sha256');
    const decKey = (0, crypto_1.hmacSign)(sign, key0, 'sha256');
    const aad = toBinary(`${eventMsgId}\u0000${responderJid}`);
    const decrypted = (0, crypto_1.aesDecryptGCM)(encPayload, decKey, encIv, aad);
    return WAProto_1.proto.Message.EventResponseMessage.decode(decrypted);
}
exports.decryptEventResponse = decryptEventResponse;
