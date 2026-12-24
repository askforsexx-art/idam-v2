"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildInlineBotNode = exports.buildDirectBotNode = exports.getBotPersonaType = exports.buildBotInvokeCopy = exports.getInvokedBotJid = exports.prepareMessageForBot = exports.deriveBotMessageSecret = exports.isBotJid = exports.META_AI_PERSONA_ID = exports.META_AI_BOT_JID = void 0;
const { hkdfSync, randomBytes } = require('crypto');
const WAProto_1 = require("../../WAProto");
const WABinary_1 = require("../WABinary");
const messages_1 = require("./messages");

const META_AI_BOT_JID = '867051314767696@bot';
exports.META_AI_BOT_JID = META_AI_BOT_JID;
const META_AI_PERSONA_ID = '867051314767696$760019659443059';
exports.META_AI_PERSONA_ID = META_AI_PERSONA_ID;
let META_AI_BOT_USER;
const getMetaAiBotUser = () => {
    if (META_AI_BOT_USER === undefined) {
        META_AI_BOT_USER = (0, WABinary_1.jidDecode)(META_AI_BOT_JID).user;
    }
    return META_AI_BOT_USER;
};
const BUSINESS_ASSISTANT_BOT_JID = '718584497008509@bot';
const MUSE_JID = '1807055946647697@bot';
const MUSE_PERSONA_ID = '1807055946647697$1';
const MAIBA_AI_HUB_BOT_JID = '1807055946647698@bot';
const SIDECHAT_BOT_JIDS = new Set(['2942131436135992@bot', '867051314767696555@bot']);
const PN_BOT_USER_REGEXP = /^1313555\d{4}$|^131655500\d{2}$/;
const BOT_MESSAGE_HKDF_INFO = Buffer.from('Bot Message');
const ZERO_SALT_32 = Buffer.alloc(32);

const isBotJid = (jid) => {
    if (!jid) return false;
    if ((0, WABinary_1.isJidMetaAI)(jid) || (0, WABinary_1.isJidBot)(jid)) return true;
    if ((0, WABinary_1.isPnUser)(jid)) {
        const user = (0, WABinary_1.jidDecode)(jid)?.user;
        return !!user && PN_BOT_USER_REGEXP.test(user);
    }
    return false;
};
exports.isBotJid = isBotJid;

const deriveBotMessageSecret = (messageSecret) => {
    if (messageSecret.length !== 32) {
        throw new Error(`invalid messageSecret size: expected 32, got ${messageSecret.length}`);
    }
    return new Uint8Array(hkdfSync('sha256', messageSecret, ZERO_SALT_32, BOT_MESSAGE_HKDF_INFO, 32));
};
exports.deriveBotMessageSecret = deriveBotMessageSecret;

const prepareMessageForBot = (message, botJid) => {
    const context = (message.messageContextInfo ||= {});
    if (!context.messageSecret?.length) {
        context.messageSecret = randomBytes(32);
    }
    const botMetadata = (context.botMetadata ||= {});
    if (!botMetadata.personaId) {
        botMetadata.personaId = (0, WABinary_1.jidNormalizedUser)(botJid) === MUSE_JID ? MUSE_PERSONA_ID : META_AI_PERSONA_ID;
    }
};
exports.prepareMessageForBot = prepareMessageForBot;

const getInvokedBotJid = (message) => {
    const content = (0, messages_1.normalizeMessageContent)(message);
    if (!content) return undefined;
    const contentType = (0, messages_1.getContentType)(content);
    if (!contentType) return undefined;
    const inner = content[contentType];
    if (!inner || typeof inner !== 'object' || !('contextInfo' in inner)) {
        return undefined;
    }
    const mentionedJid = inner.contextInfo?.mentionedJid;
    if (!Array.isArray(mentionedJid)) {
        return undefined;
    }
    const botJid = mentionedJid.find(jid => (0, WABinary_1.isJidMetaAI)(jid));
    return botJid ? (0, WABinary_1.jidNormalizedUser)(botJid) : undefined;
};
exports.getInvokedBotJid = getInvokedBotJid;

const stripNonBotQuotedContext = (contextInfo) => {
    if (!contextInfo?.quotedMessage) return;
    if (contextInfo.participant && isBotJid(contextInfo.participant)) return;
    delete contextInfo.quotedMessage;
    delete contextInfo.stanzaId;
    delete contextInfo.remoteJid;
    delete contextInfo.participant;
};

const replaceMetaAiMentionText = (text) => text.replace(new RegExp(`@${getMetaAiBotUser()}(?!\\d)`, 'g'), '@Meta AI');

const sanitizeBotCopyLayer = (layer, replaceMetaAi) => {
    for (const content of Object.values(layer)) {
        if (content && typeof content === 'object') {
            stripNonBotQuotedContext(content.contextInfo);
        }
    }
    if (!replaceMetaAi) {
        return;
    }
    if (typeof layer.extendedTextMessage?.text === 'string') {
        layer.extendedTextMessage.text = replaceMetaAiMentionText(layer.extendedTextMessage.text);
    }
    for (const key of ['imageMessage', 'videoMessage', 'documentMessage']) {
        const media = layer[key];
        if (typeof media?.caption === 'string') {
            media.caption = replaceMetaAiMentionText(media.caption);
        }
    }
};

const buildBotInvokeCopy = (message, botJid) => {
    const clone = WAProto_1.proto.Message.toObject(WAProto_1.proto.Message.decode(WAProto_1.proto.Message.encode(message).finish()));
    const messageSecret = clone.messageContextInfo?.messageSecret;
    const context = (clone.messageContextInfo ||= {});
    delete context.messageSecret;
    if (messageSecret?.length === 32) {
        context.botMessageSecret = deriveBotMessageSecret(messageSecret);
    }
    const replaceMetaAi = (0, WABinary_1.jidNormalizedUser)(botJid) === META_AI_BOT_JID;
    sanitizeBotCopyLayer(clone, replaceMetaAi);
    const inner = (0, messages_1.normalizeMessageContent)(clone);
    if (inner && inner !== clone) {
        sanitizeBotCopyLayer(inner, replaceMetaAi);
    }
    if (clone.protocolMessage?.key) {
        delete clone.protocolMessage.key.remoteJid;
        delete clone.protocolMessage.key.participant;
    }
    return clone;
};
exports.buildBotInvokeCopy = buildBotInvokeCopy;

const getBotPersonaType = (botJid) => {
    if (!(0, WABinary_1.isJidMetaAI)(botJid)) return undefined;
    const normalized = (0, WABinary_1.jidNormalizedUser)(botJid);
    if (normalized === MUSE_JID || SIDECHAT_BOT_JIDS.has(normalized)) {
        return undefined;
    }
    if (normalized === META_AI_BOT_JID || normalized === BUSINESS_ASSISTANT_BOT_JID) {
        return 'default';
    }
    if (normalized === MAIBA_AI_HUB_BOT_JID) {
        return '1p';
    }
    return 'ugc';
};
exports.getBotPersonaType = getBotPersonaType;

const buildDirectBotNode = (botJid) => {
    const personaType = getBotPersonaType(botJid);
    return {
        tag: 'bot',
        attrs: {
            ...(personaType ? { persona_type: personaType } : {}),
            agent_engagement_type: 'direct_chat'
        }
    };
};
exports.buildDirectBotNode = buildDirectBotNode;

const buildInlineBotNode = (botJid, encNode) => ({
    tag: 'bot',
    attrs: {
        agent_engagement_type: 'invoked'
    },
    content: [
        {
            tag: 'to',
            attrs: { jid: (0, WABinary_1.jidNormalizedUser)(botJid) },
            content: [encNode]
        }
    ]
});
exports.buildInlineBotNode = buildInlineBotNode;
