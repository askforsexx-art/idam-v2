"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHistoryMsg = exports.downloadAndProcessHistorySyncNotification = exports.processHistoryMessage = exports.downloadHistory = void 0;
const util_1 = require("util");
const zlib_1 = require("zlib");
const WAProto_1 = require("../../WAProto");
const Types_1 = require("../Types");
const WABinary_1 = require("../WABinary");
const generics_1 = require("./generics");
const messages_1 = require("./messages");
const messages_media_1 = require("./messages-media");
const Defaults_1 = require("../Defaults");
const group_status_1 = require("./group-status");
const inflatePromise = (0, util_1.promisify)(zlib_1.inflate);
const downloadHistory = async (msg, options) => {
    const stream = await (0, messages_media_1.downloadContentFromMessage)(msg, 'md-msg-hist', { options });
    const bufferArray = [];
    for await (const chunk of stream) {
        bufferArray.push(chunk);
    }
    let buffer = Buffer.concat(bufferArray);
    

    buffer = await inflatePromise(buffer);
    const syncData = WAProto_1.proto.HistorySync.decode(buffer);
    return syncData;
};
exports.downloadHistory = downloadHistory;
const personalStatuses = (posts) => {
    const cutoff = (0, generics_1.unixTimestampSeconds)() - Defaults_1.STATUS_EXPIRY_SECONDS;
    const unique = new Map();
    for (const post of posts) {
        const { key, participant } = post;
        const timestamp = (0, generics_1.toNumber)(post.messageTimestamp);
        if (!(key === null || key === void 0 ? void 0 : key.id) ||
            !Number.isFinite(timestamp) ||
            timestamp <= cutoff ||
            (0, WABinary_1.jidDecode)(participant ?? undefined)?.user === '0')
            continue;
        const author = (0, WABinary_1.jidNormalizedUser)(participant ?? undefined);
        if (!key.fromMe && (!(0, WABinary_1.jidDecode)(author)?.user || !((0, WABinary_1.isLidUser)(author) || (0, WABinary_1.isPnUser)(author))))
            continue;
        const content = (0, messages_1.normalizeMessageContent)(post.message);
        if (!post.message || !content || !(0, messages_1.getContentType)(content) || (0, group_status_1.isGroupStatusAddon)(post.message))
            continue;
        const groupStatus = Object.values(content).some(value => {
            var _a;
            const context = value?.contextInfo;
            return (context === null || context === void 0 ? void 0 : context.isGroupStatus) ||
                ((_a = context === null || context === void 0 ? void 0 : context.statusAttributions) === null || _a === void 0 ? void 0 : _a.some(entry => entry.type === WAProto_1.proto.StatusAttribution.Type.GROUP_STATUS));
        });
        if (groupStatus)
            continue;
        unique.set(`${key.fromMe ? 'me' : author}:${key.id}`, {
            ...post,
            statusKind: 'personal',
            key: { ...key, remoteJid: WABinary_1.STORIES_JID, participant: author || undefined },
            userReceipt: key.fromMe ? post.userReceipt?.filter(receipt => (0, generics_1.toNumber)(receipt.readTimestamp) > 0) : undefined,
            ...(post.ignore ? { status: WAProto_1.proto.WebMessageInfo.Status.READ } : {})
        });
    }
    return [...unique.values()].sort((a, b) => (0, generics_1.toNumber)(a.messageTimestamp) - (0, generics_1.toNumber)(b.messageTimestamp));
};
const processHistoryMessage = (item) => {
    var _a, _b, _c;
    const messages = [];
    const contacts = [];
    const chats = [];
    let statuses;
    switch (item.syncType) {
        case WAProto_1.proto.HistorySync.HistorySyncType.INITIAL_STATUS_V3:
            if (item.statusV3Messages?.length)
                statuses = personalStatuses(item.statusV3Messages);
            break;
        case WAProto_1.proto.HistorySync.HistorySyncType.INITIAL_BOOTSTRAP:
        case WAProto_1.proto.HistorySync.HistorySyncType.RECENT:
        case WAProto_1.proto.HistorySync.HistorySyncType.FULL:
            for (const chat of item.conversations) {
                contacts.push({ 
                    id: chat.id,
                    name: chat.name || undefined,
                    lid: chat.lidJid || undefined,
                    jid: (0, WABinary_1.isJidUser)(chat.id) ? chat.id : undefined
                });
                const msgs = chat.messages || [];
                delete chat.messages;
                delete chat.archived;
                delete chat.muteEndTime;
                delete chat.pinned;
                for (const item of msgs) {
                    const message = item.message;
                    messages.push(message);
                    if (!((_a = chat.messages) === null || _a === void 0 ? void 0 : _a.length)) {
                        

                        chat.messages = [{ message }];
                    }
                    if (!message.key.fromMe && !chat.lastMessageRecvTimestamp) {
                        chat.lastMessageRecvTimestamp = (0, generics_1.toNumber)(message.messageTimestamp);
                    }
                    if ((message.messageStubType === Types_1.WAMessageStubType.BIZ_PRIVACY_MODE_TO_BSP
                        || message.messageStubType === Types_1.WAMessageStubType.BIZ_PRIVACY_MODE_TO_FB)
                        && ((_b = message.messageStubParameters) === null || _b === void 0 ? void 0 : _b[0])) {
                        contacts.push({
                            id: message.key.participant || message.key.remoteJid,
                            verifiedName: (_c = message.messageStubParameters) === null || _c === void 0 ? void 0 : _c[0],
                        });
                    }
                }
                if ((0, WABinary_1.isJidUser)(chat.id) && chat.readOnly && chat.archived) {
                    delete chat.readOnly;
                }
                chats.push({ ...chat });
            }
            break;
        case WAProto_1.proto.HistorySync.HistorySyncType.PUSH_NAME:
            for (const c of item.pushnames) {
                contacts.push({ id: c.id, notify: c.pushname });
            }
            break;
    }
    const lidPnMappings = (item.phoneNumberToLidMappings || [])
        .filter((m) => m.pnJid && m.lidJid)
        .map((m) => ({ lid: m.lidJid, pn: m.pnJid }));
    return {
        chats,
        contacts,
        messages,
        ...(statuses?.length ? { statuses } : {}),
        lidPnMappings,
    };
};
exports.processHistoryMessage = processHistoryMessage;
const downloadAndProcessHistorySyncNotification = async (msg, options) => {
    const historyMsg = await (0, exports.downloadHistory)(msg, options);
    return (0, exports.processHistoryMessage)(historyMsg);
};
exports.downloadAndProcessHistorySyncNotification = downloadAndProcessHistorySyncNotification;
const getHistoryMsg = (message) => {
    var _a;
    const normalizedContent = !!message ? (0, messages_1.normalizeMessageContent)(message) : undefined;
    const anyHistoryMsg = (_a = normalizedContent === null || normalizedContent === void 0 ? void 0 : normalizedContent.protocolMessage) === null || _a === void 0 ? void 0 : _a.historySyncNotification;
    return anyHistoryMsg;
};
exports.getHistoryMsg = getHistoryMsg;
