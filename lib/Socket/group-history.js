"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeGroupHistorySocket = exports.attachGroupHistory = void 0;
const boom_1 = require("@hapi/boom");
const crypto_1 = require("crypto");
const fs_1 = require("fs");
const { LRUCache } = require("lru-cache");
const Utils_1 = require("../Utils");
const GH = require("../Utils/group-history");
const WABinary_1 = require("../WABinary");
const communities_1 = require("./communities");

/*
 * Group history bundles ("Send message history" to new members).
 * Ported from upstream Baileys PR #3033 (purpshell) wire logic:
 * selection window (30d/100 msgs), zlib GroupHistory, group-history media
 * upload, per-message reporting tokens, MessageHistoryNotice after the
 * bundle, receiver-side import with 14-day validity + messaging-history.set.
 * Deviation: delivery uses a normal group relay (skmsg) instead of PR's
 * pairwise direct-send fanout; the bundle proto still names historyReceivers
 * and conforming clients only import when addressed.
 */

const resolveGroupDirectRecipients = (receivers, participants) => {
    const result = new Set();
    for (const receiver of receivers) {
        const participant = participants.find(p =>
            (0, WABinary_1.areJidsSameUser)(p.id, receiver) ||
            (!!p.lid && (0, WABinary_1.areJidsSameUser)(p.lid, receiver)) ||
            (!!p.phoneNumber && (0, WABinary_1.areJidsSameUser)(p.phoneNumber, receiver)));
        if (participant) result.add((0, WABinary_1.jidNormalizedUser)(participant.id));
    }
    return [...result];
};

const attachGroupHistory = (sock, deps = {}) => {
    const logger = deps.logger || sock.logger;
    const encryptedStream = deps.encryptedStream || Utils_1.encryptedStream;
    const upload = deps.upload || null; // injected by Socket/index with media-conn bound uploader
    const nowSeconds = deps.nowSeconds || (() => Utils_1.unixTimestampSeconds());

    const sendGroupHistory = async (groupJid, receivers, messages, options = {}) => {
        if (!(0, WABinary_1.isJidGroup)(groupJid)) throw new boom_1.Boom('group history can only be sent to a group', { statusCode: 400 });
        if (!Array.isArray(receivers) || !receivers.length) throw new boom_1.Boom('no history receivers given', { statusCode: 400 });
        const groupData = await sock.groupMetadata(groupJid);
        const historyReceivers = resolveGroupDirectRecipients(receivers, groupData?.participants || []);
        if (!historyReceivers.length) throw new boom_1.Boom('none of the receivers is a participant of the group', { statusCode: 400 });
        if (options.timeLimitSeconds !== undefined && !(Number.isFinite(options.timeLimitSeconds) && options.timeLimitSeconds > 0)) {
            throw new boom_1.Boom('timeLimitSeconds must be a positive number', { statusCode: 400 });
        }
        const timeLimitSeconds = Math.min(options.timeLimitSeconds ?? GH.GROUP_HISTORY_TIME_LIMIT_SECONDS, GH.GROUP_HISTORY_TIME_LIMIT_SECONDS);
        const selectionNow = nowSeconds();
        const selected = GH.selectGroupHistoryMessages(groupJid, messages, { now: selectionNow, limit: options.limit, timeLimitSeconds });
        if (!selected.length) throw new boom_1.Boom('none of the messages can be shared as group history', { statusCode: 400 });
        const pins = GH.selectOutOfWindowPinnedMessages(groupJid, options.pinnedMessages || [], selected, { now: selectionNow, timeLimitSeconds });
        const bundledById = new Map();
        for (const { key } of [...selected, ...pins]) {
            if (!key.id) continue;
            const sameId = bundledById.get(key.id);
            if (sameId) sameId.push(key); else bundledById.set(key.id, [key]);
        }
        const sameAuthor = (a, b) => a.fromMe || b.fromMe
            ? !!a.fromMe === !!b.fromMe
            : !!a.participant && (0, WABinary_1.areJidsSameUser)(a.participant, b.participant || undefined);
        const hasBundledParent = (parent) => {
            const candidates = parent?.id ? bundledById.get(parent.id) : undefined;
            if (!parent || !candidates) return false;
            if (parent.fromMe || parent.participant) return candidates.some(key => sameAuthor(key, parent));
            return candidates.length === 1;
        };
        const comments = (options.commentMessages || []).filter(msg =>
            !!msg.key?.id &&
            !!msg.key.remoteJid &&
            (0, WABinary_1.jidNormalizedUser)(msg.key.remoteJid) === (0, WABinary_1.jidNormalizedUser)(groupJid) &&
            !GH.isExpiredDisappearingMessage(msg, selectionNow) &&
            hasBundledParent(msg.commentMetadata?.commentParentKey));
        const theme = options.themeMessage?.key?.remoteJid &&
            (0, WABinary_1.jidNormalizedUser)(options.themeMessage.key.remoteJid) === (0, WABinary_1.jidNormalizedUser)(groupJid) &&
            !GH.isExpiredDisappearingMessage(options.themeMessage, selectionNow)
            ? options.themeMessage : undefined;
        const pollLists = GH.buildPollAddOptionLists(selected, options.pollAddOptionMessages || [], selectionNow);
        const recordCount = selected.length + pins.length + comments.length + (theme ? 1 : 0) +
            pollLists.reduce((total, list) => total + 1 + list.messages.length, 0);
        if (recordCount > GH.GROUP_HISTORY_MAX_RECORDS) throw new boom_1.Boom('group history bundle has too many records', { statusCode: 413 });
        const encodedHistory = GH.encodeGroupHistory({
            messages: selected.map(GH.toGroupHistoryWebMessageInfo),
            ...(pins.length ? { outOfWindowPinnedMessages: pins.map(GH.toGroupHistoryWebMessageInfo) } : {}),
            ...(comments.length ? { commentMessages: comments.map(GH.toGroupHistoryWebMessageInfo) } : {}),
            ...(theme ? { themeMessage: GH.toGroupHistoryWebMessageInfo(theme) } : {}),
            ...(pollLists.length ? { uncountedAssociatedMessageLists: pollLists } : {})
        });
        if (encodedHistory.length > GH.GROUP_HISTORY_MAX_INFLATED_BYTES) throw new boom_1.Boom('group history bundle is too large', { statusCode: 413 });
        const plaintext = GH.compressGroupHistory(encodedHistory);
        if (plaintext.length + 26 > GH.GROUP_HISTORY_MAX_DOWNLOAD_BYTES) throw new boom_1.Boom('group history bundle is too large', { statusCode: 413 });
        const { mediaKey, encFilePath, fileSha256, fileEncSha256 } = await encryptedStream(plaintext, 'group-history', { logger });
        let directPath;
        try {
            const uploadNow = nowSeconds();
            const bundledRecords = [...selected, ...pins, ...comments, ...(theme ? [theme] : []), ...pollLists.flatMap(list => list.messages)];
            if (bundledRecords.some(msg => GH.isExpiredDisappearingMessage(msg, uploadNow))) {
                throw new boom_1.Boom('a bundled message expired while the bundle was built', { statusCode: 409 });
            }
            if (!upload) throw new boom_1.Boom('group history upload function unavailable on this socket', { statusCode: 501 });
            ({ directPath } = await upload(encFilePath, {
                mediaType: 'group-history',
                fileEncSha256B64: fileEncSha256.toString('base64'),
                timeoutMs: options.mediaUploadTimeoutMs
            }));
        } finally {
            await fs_1.promises.unlink(encFilePath).catch(() => { });
        }
        if (!directPath) throw new boom_1.Boom('group history upload returned no direct path', { statusCode: 502 });
        const metadata = {
            historyReceivers,
            oldestMessageTimestamp: Utils_1.toNumber(selected[selected.length - 1].messageTimestamp),
            messageCount: selected.length
        };
        const userJid = sock.authState.creds.me.id;
        const bundleSecret = (0, crypto_1.randomBytes)(32);
        const reportingNode = GH.buildGroupHistoryReportingNode(GH.generateGroupHistoryReportingTokens(
            encodedHistory, bundleSecret, (0, WABinary_1.jidNormalizedUser)(sock.authState.creds.me?.lid || userJid), groupJid));
        const bundle = await sock.sendMessage(groupJid, {
            messageHistoryBundle: {
                mimetype: GH.GROUP_HISTORY_MIMETYPE,
                fileSha256,
                fileEncSha256,
                mediaKey,
                directPath,
                mediaKeyTimestamp: nowSeconds(),
                messageHistoryMetadata: metadata
            },
            messageContextInfo: { messageSecret: bundleSecret }
        }, { additionalNodes: reportingNode ? [reportingNode] : undefined });
        const result = { bundle, sharedMessageKeys: selected.map(msg => msg.key) };
        if (options.sendNotice === false) return result;
        try {
            result.notice = await sock.sendMessage(groupJid, { messageHistoryNotice: { messageHistoryMetadata: metadata } });
        } catch (err) {
            logger?.warn?.({ err, group: groupJid }, 'failed to send the group history notice');
            result.noticeError = err instanceof Error ? err : new Error(String(err));
        }
        return result;
    };

    const importGroupHistoryBundle = async (message) => {
        const bundle = Utils_1.normalizeMessageContent(message.message)?.messageHistoryBundle;
        if (!bundle) throw new boom_1.Boom('message is not a group history bundle', { statusCode: 400 });
        const groupJid = message.key.remoteJid;
        if (!groupJid || !(0, WABinary_1.isJidGroup)(groupJid) || message.key.fromMe) {
            throw new boom_1.Boom('only bundles received from others in a group can be imported', { statusCode: 400 });
        }
        const { id: meId, lid: meLid } = sock.authState.creds.me;
        if (!GH.isGroupHistoryReceiver(bundle.messageHistoryMetadata, [meId, meLid])) {
            throw new boom_1.Boom('this bundle is not addressed to me', { statusCode: 403 });
        }
        const sentAt = Utils_1.toNumber(message.messageTimestamp);
        if (!(sentAt > 0) || sentAt + GH.GROUP_HISTORY_BUNDLE_TIME_LIMIT_SECONDS < nowSeconds()) {
            throw new boom_1.Boom('group history bundle expired', { statusCode: 410 });
        }
        const downloadBundle = deps.downloadBundle || GH.downloadGroupHistoryBundle;
        const history = await downloadBundle(bundle, { host: sock.getMediaHost?.(), options: deps.options });
        const messages = GH.processGroupHistoryBundle(message, history, { meId, meLid });
        try { sock.messageSecretStore?.rememberMessages?.(messages); } catch { }
        logger?.info?.({ bundle: message.key.id, group: groupJid, count: messages.length }, 'imported group history bundle');
        if (messages.length) sock.ev.emit('messaging-history.set', { chats: [], contacts: [], messages });
        return messages;
    };

    let importedBundles = null;
    if (deps.config?.autoImportGroupHistory && sock.ev?.on) {
        importedBundles = new LRUCache({ max: 256 });
        const { id: meId0, lid: meLid0 } = sock.authState.creds.me || {};
        sock.ev.on('messages.upsert', (upsert) => {
            if (!upsert || upsert.type !== 'notify') return;
            for (const msg of upsert.messages || []) {
                try {
                    const bundle = Utils_1.normalizeMessageContent(msg.message)?.messageHistoryBundle;
                    if (!bundle || msg.key?.fromMe || !msg.key?.id) continue;
                    if (!GH.isGroupHistoryReceiver(bundle.messageHistoryMetadata, [meId0, meLid0])) continue;
                    const dedupeKey = `${msg.key.remoteJid}:${msg.key.id}`;
                    if (importedBundles.has(dedupeKey)) continue;
                    importedBundles.set(dedupeKey, true);
                    importGroupHistoryBundle(msg).catch(err => {
                        importedBundles.delete(dedupeKey);
                        logger?.warn?.({ err, msgId: msg.key.id }, '[autoImportGroupHistory] import failed');
                    });
                } catch { }
            }
        });
    }

    return { sendGroupHistory, importGroupHistoryBundle };
};
exports.attachGroupHistory = attachGroupHistory;

const makeGroupHistorySocket = (config, deps = {}) => {
    const sock = (0, communities_1.makeCommunitiesSocket)(config);
    const upload = deps.upload || (0, Utils_1.getWAUploadToServer)(config, () => sock.refreshMediaConn?.());
    return { ...sock, ...attachGroupHistory(sock, { ...deps, config, upload }) };
};
exports.makeGroupHistorySocket = makeGroupHistorySocket;
