"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachChatTheme = exports.makeChatThemeSocket = void 0;
const WAProto_1 = require("../../WAProto");
const Utils_1 = require("../Utils");
const communities_1 = require("./communities");

/* Chat themes & wallpapers + group member labels.
   Wire semantics from modded forks (toxic-baileys lineage, MIT): themes are
   CHAT_THEME_SETTING protocol messages; member labels ride
   GROUP_MEMBER_LABEL_CHANGE. Implementation written for IDAM's relay. */

const toArgb = (value) => {
    if (value === undefined || value === null) return undefined;
    if (typeof value === 'number') return value >>> 0;
    const cleaned = String(value).trim().replace(/^#/, '');
    const parsed = parseInt(cleaned, 16);
    if (Number.isNaN(parsed)) return undefined;
    return (cleaned.length <= 6 ? 0xff000000 | parsed : parsed) >>> 0;
};

const attachChatTheme = (sock, deps = {}) => {
    const relayMessage = deps.relayMessage || ((jid, msg, opts) => sock.relayMessage(jid, msg, opts));
    const logger = deps.logger || sock.logger;
    const themeRelay = (jid, chatThemeSetting, options = {}) => relayMessage(jid, {
        protocolMessage: {
            type: WAProto_1.proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING,
            chatThemeSetting
        }
    }, {
        ...options,
        additionalAttributes: { type: 'media', ...(options.additionalAttributes || {}) }
    });

    const setChatTheme = (jid, theme, options = {}) => {
        const themeSetting = typeof theme === 'string' ? { colorSchemeId: theme } : theme;
        if (!themeSetting || typeof themeSetting !== 'object') throw new Error('setChatTheme: theme must be a colorSchemeId string or a settings object');
        return themeRelay(jid, { settingTimestampMs: Date.now(), ...themeSetting }, options);
    };

    const setChatThemeColor = (jid, colorOptions = {}, options = {}) => {
        const backgroundLightArgb = toArgb(colorOptions.backgroundLightArgb ?? colorOptions.colorLight) ?? 0xffff0000;
        const backgroundDarkArgb = toArgb(colorOptions.backgroundDarkArgb ?? colorOptions.colorDark) ?? backgroundLightArgb;
        return themeRelay(jid, {
            settingTimestampMs: Date.now(),
            solidColor: {
                backgroundLightArgb,
                backgroundDarkArgb,
                isDoodleEnabled: colorOptions.isDoodleEnabled ?? false
            }
        }, options);
    };

    const clearChatTheme = (jid, options = {}) => themeRelay(jid, { settingTimestampMs: Date.now(), clearTheme: true }, options);

    const setChatWallpaper = async (jid, image, options = {}) => {
        let customImage;
        if (Buffer.isBuffer(image) || (typeof image === 'object' && image !== null && 'url' in image)) {
            const encryptedStream = deps.encryptedStream || Utils_1.encryptedStream;
            const upload = deps.upload || Utils_1.getWAUploadToServer({ logger }, options.refreshMediaConn);
            const { mediaKey, encFilePath, fileSha256, fileEncSha256 } = await encryptedStream(image, 'chat-wallpaper-image', { logger });
            let directPath;
            try {
                const uploaded = await upload(encFilePath, {
                    mediaType: 'chat-wallpaper-image',
                    fileEncSha256B64: fileEncSha256.toString('base64'),
                    timeoutMs: options.mediaUploadTimeoutMs
                });
                directPath = uploaded.directPath;
            } finally {
                try { await (deps.unlink || require('fs/promises').unlink)(encFilePath); } catch { }
            }
            if (!directPath) throw new Error('setChatWallpaper: upload returned no directPath');
            customImage = { directPath, mediaKey, fileEncSha256, fileSha256, dimLevel: options.dimLevel ?? 0 };
        } else {
            customImage = { dimLevel: 0, ...image };
        }
        return themeRelay(jid, { settingTimestampMs: options.settingTimestampMs ?? Date.now(), customImage }, options);
    };

    const updateMemberLabel = (jid, memberLabel, options = {}) => relayMessage(jid, {
        protocolMessage: {
            type: WAProto_1.proto.Message.ProtocolMessage.Type.GROUP_MEMBER_LABEL_CHANGE,
            memberLabel: {
                label: memberLabel?.slice(0, 30),
                labelTimestamp: Utils_1.unixTimestampSeconds()
            }
        }
    }, {
        ...options,
        additionalNodes: [
            { tag: 'meta', attrs: { tag_reason: 'user_update', appdata: 'member_tag' }, content: undefined },
            ...(options.additionalNodes || [])
        ]
    });

    return { setChatTheme, setChatThemeColor, clearChatTheme, setChatWallpaper, updateMemberLabel };
};
exports.attachChatTheme = attachChatTheme;

const makeChatThemeSocket = (config) => {
    const sock = (0, communities_1.makeCommunitiesSocket)(config);
    return { ...sock, ...attachChatTheme(sock) };
};
exports.makeChatThemeSocket = makeChatThemeSocket;
