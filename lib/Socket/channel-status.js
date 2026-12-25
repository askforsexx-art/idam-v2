"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeChannelStatusSocket = exports.attachChannelStatus = exports.decodeChannelStatus = void 0;
const WAProto_1 = require("../../WAProto");
const Utils_1 = require("../Utils");
const WABinary_1 = require("../WABinary");
const communities_1 = require("./communities");

/*
 * Channel (newsletter) status posts via plaintext <status> stanzas.
 * Ported from toxic-baileys lib/Socket/channelStatus.js (MIT):
 * decodeChannelStatus parses an incoming <status from="x@newsletter">
 * stanza into an event payload; sendChannelStatus encodes content with
 * generateWAMessageContent and posts it as a plaintext node.
 * The recv listener only claims @newsletter stanzas (emits
 * 'newsletter.status' + acks); group status posts keep flowing through
 * the normal CB:message path.
 */

const decodeChannelStatus = (node) => {
    const from = node?.attrs?.from;
    if (!from?.endsWith('@newsletter')) {
        return undefined;
    }
    const plaintextNode = (0, WABinary_1.getBinaryNodeChild)(node, 'plaintext');
    if (!plaintextNode?.content) {
        return undefined;
    }
    const contentBuf = typeof plaintextNode.content === 'string'
        ? Buffer.from(plaintextNode.content, 'binary')
        : Buffer.from(plaintextNode.content);
    let message;
    try {
        message = WAProto_1.proto.Message.decode(contentBuf);
    }
    catch {
        return undefined;
    }
    const extendedText = message.extendedTextMessage;
    return {
        id: node.attrs.id || '',
        channelJid: from,
        type: node.attrs.type || 'text',
        serverId: node.attrs.server_id,
        messageTimestamp: +(node.attrs.t || 0),
        offline: !!node.attrs.offline,
        text: extendedText?.text || message.conversation || undefined,
        backgroundArgb: extendedText?.backgroundArgb ?? undefined,
        font: extendedText?.font ?? undefined,
        message
    };
};
exports.decodeChannelStatus = decodeChannelStatus;

const attachChannelStatus = (sock, deps = {}) => {
    const logger = deps.logger || sock.logger;
    const sendChannelStatus = async (jid, content, options = {}) => {
        const upload = deps.upload || options.upload;
        const inner = await (0, Utils_1.generateWAMessageContent)(content, {
            logger,
            getUrlInfo: deps.getUrlInfo || Utils_1.getUrlInfo,
            ...(upload ? { upload } : {}),
            ...options
        });
        const userJid = sock.authState.creds.me?.id;
        const id = (0, Utils_1.generateMessageIDV2)(userJid);
        const bytes = WAProto_1.proto.Message.encode(inner).finish();
        await sock.sendNode({
            tag: 'status',
            attrs: {
                to: jid,
                id,
                type: 'text'
            },
            content: [{ tag: 'plaintext', attrs: {}, content: bytes }]
        });
        return { id, channelJid: jid, message: inner };
    };

    if (sock.ws?.on && sock.ev?.emit) {
        sock.ws.on('CB:status', async (node) => {
            try {
                const status = decodeChannelStatus(node);
                if (!status) return;
                sock.ev.emit('newsletter.status', status);
                try {
                    const { buildAckStanza } = require('../Utils/stanza-ack');
                    await sock.sendNode(buildAckStanza(node, undefined, sock.authState.creds.me?.id));
                } catch (err) {
                    logger?.warn?.({ err }, 'failed to ack channel status stanza');
                }
            } catch (err) {
                logger?.warn?.({ err }, 'channel status handling failed');
            }
        });
    }

    return { sendChannelStatus, decodeChannelStatus };
};
exports.attachChannelStatus = attachChannelStatus;

const makeChannelStatusSocket = (config, deps = {}) => {
    const sock = (0, communities_1.makeCommunitiesSocket)(config);
    const upload = deps.upload || (0, Utils_1.getWAUploadToServer)(config, () => sock.refreshMediaConn?.());
    return { ...sock, ...attachChannelStatus(sock, { ...deps, upload }) };
};
exports.makeChannelStatusSocket = makeChannelStatusSocket;
