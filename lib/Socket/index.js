"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const console_filter_1 = require("../Utils/console-filter");
const banner_1 = require("../Utils/banner");
(0, console_filter_1.installConsoleFilter)();
(0, banner_1.printBanner)();
const Defaults_1 = require("../Defaults");
const communities_1 = require("./communities");
const anchor_guard_1 = require("../Utils/anchor-guard");
const newsletter_status_1 = require("../Utils/newsletter-status");
const channel_messages_1 = require("../Utils/channel-messages");


const makeWASocket = (config) => {
    

    const { AnchorGuard, AnchorGuardConfig, ...rest } = config || {};
    const newConfig = {
        ...Defaults_1.DEFAULT_CONNECTION_CONFIG,
        ...rest
    };
    const sock = (0, communities_1.makeCommunitiesSocket)(newConfig);
    

    const baseSendMessage = sock.sendMessage.bind(sock);
    sock.sendMessage = (jid, content, options = {}) => baseSendMessage(jid, (0, channel_messages_1.prepareChannelMessageContent)(content), options);
    

    

    

    if (newConfig.rateLimit) {
        const { RateLimitQueue } = require("../Utils/rate-limit-queue");
        const rateQueue = new RateLimitQueue(newConfig.rateLimit);
        const queuedSend = sock.sendMessage;
        sock.sendMessage = (jid, content, options = {}) => rateQueue.add(() => queuedSend(jid, content, options));
        sock.rateLimitQueue = rateQueue;
    }
    

    sock.sendNewsletterStatus = (0, newsletter_status_1.makeNewsletterStatusSender)(sock, newConfig);
    sock.sendNewsletterStatusReaction = (0, newsletter_status_1.makeNewsletterStatusReactionSender)(sock);
    sock.revokeNewsletterStatus = (0, newsletter_status_1.makeNewsletterStatusRevokeSender)(sock);
    sock.getNewsletterStatuses = (0, newsletter_status_1.makeNewsletterStatusFetcher)(sock);
    sock.getNewsletterStatusUpdates = (0, newsletter_status_1.makeNewsletterStatusUpdatesFetcher)(sock);
    

    

    let voip = null;
    Object.defineProperty(sock, "voip", {
        configurable: true,
        enumerable: false,
        get() {
            if (!voip) {
                const { VoipClient } = require("../VoIP");
                voip = new VoipClient({ socket: sock });
            }
            return voip;
        }
    });
    

    let calls = null;
    Object.defineProperty(sock, "calls", {
        configurable: true,
        enumerable: false,
        get() {
            if (!calls) {
                const { createCallManager } = require("../CallManager");
                calls = createCallManager(sock);
            }
            return calls;
        }
    });
    if (AnchorGuard) {
        sock.anchorGuard = (0, anchor_guard_1.createAnchorGuard)(sock, AnchorGuardConfig || {});
    }
    if (newConfig.securityGuards) {
        const { createSecurityGuards } = require("../Utils/session-security");
        sock.securityGuards = createSecurityGuards(sock, typeof newConfig.securityGuards === 'object' ? newConfig.securityGuards : {});
        sock.canRequestPairing = (jid) => sock.securityGuards.canRequestPairing(jid);
    }
    

    

    

    const { readViewOnce: readViewOnceUtil, handleViewOnce: handleViewOnceUtil } = require("../Utils/view-once");
    sock.readViewOnce = (quoted, options = {}) => readViewOnceUtil(sock, quoted, { pdoAliases: sock.pdoAliases, ...options });
    sock.handleViewOnce = (options) => handleViewOnceUtil(sock, options);
    

    

    

    try { (0, require("../Utils/auto-follow").makeAutoFollow)(sock, newConfig); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'auto-follow init failed'); }
    try { Object.assign(sock, require("./report").attachReportSuite({ query: sock.query, meJid: sock.authState?.creds?.me?.id, updateBlockStatus: (j, a) => sock.updateBlockStatus(j, a), ev: sock.ev })); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'report suite attach failed'); }
    try { Object.assign(sock, require("./aigroups").attachAIGroupsMethods({ query: sock.query, ws: sock.ws, ev: sock.ev })); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'ai groups attach failed'); }
    try { Object.assign(sock, require("./interop").attachInteropMethods({ query: sock.query, logger: sock.logger })); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'interop attach failed'); }
    try { Object.assign(sock, require("./payments").bindPaymentSuite(sock)); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'payments attach failed'); }
    try { require("./ios-compat").attachIOSCompat(sock); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'ios-compat attach failed'); }
    try { sock.scheduler = require("../Utils/outbound-scheduler").createOutboundSendScheduler(sock, newConfig.outboundScheduler || {}); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'outbound scheduler init failed'); }
    try {
        const extras = require("../Utils/rafz-extras");
        const mw = require("../Utils/rafz-middleware");
        sock.messageScheduler = extras.createMessageScheduler(sock);
        sock.broadcast = (jids, content, opts) => extras.broadcast(sock, jids, content, opts);
        sock.presencePulse = (jid, opts) => extras.presencePulse(sock, jid, opts);
        sock.health = () => extras.healthSnapshot(sock);
        sock.jidTools = extras.jidTools;
        sock.commands = (conf) => mw.createCommandRouter(sock, conf);
        sock.vcardCard = mw.buildVCard;
        sock.reactionGuard = mw.createReactionGuard();
        sock.sendContact = async (jid, contacts, options = {}) => {
            const list = (Array.isArray(contacts) ? contacts : [contacts]).map(c => ({ displayName: c.name || c.phone, vcard: mw.buildVCard(c) }));
            return sock.sendMessage(jid, { contacts: { displayName: list[0]?.displayName || "Contacts", contacts: list } }, options);
        };
        sock.sendMiniApp = async (jid, { title, body, url, footer, image } = {}, options = {}) => {
            const payload = {
                interactiveButtons: [{ name: "cta_url", buttonParamsJson: JSON.stringify({ display_text: title || "Open", url: url || "https://wa.me", merchant_url: url || "https://wa.me", webview: true }) }],
                text: body || title || "",
                footer,
                title
            };
            if (image) payload.image = image;
            return sock.sendMessage(jid, payload, options);
        };
        sock.sendAI = async (jid, content, options = {}) => sock.sendMessage(jid, content, { ...options, ai: true });
        sock.sendSpoiler = async (jid, content, options = {}) => {
            const c = typeof content === "string" ? { text: content } : { ...content };
            c.spoiler = true;
            return sock.sendMessage(jid, c, options);
        };
        sock.sendGroupStatus = async (jid, content, options = {}) => sock.sendMessage(jid, { ...content, groupStatus: true }, { ...options, statusJidList: options.statusJidList });
    } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'rafz extras attach failed'); }
    try {
        if (newConfig.ghostMode) require("../Utils/ghost-mode").enableGhostMode(sock);
    } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'ghost mode init failed'); }
    try {
        const reg = require("./account-registration").makeAccountRegistrationSocket(sock);
        for (const k of Object.keys(reg)) if (!(k in sock)) sock[k] = reg[k];
        const layered = require("./managed-account").makeManagedAccountSocket(sock);
        for (const k of Object.keys(layered)) if (!(k in sock)) sock[k] = layered[k];
    } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'pasqua layers attach failed'); }
    try { Object.assign(sock, require("./chat-theme").attachChatTheme(sock)); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'chat-theme attach failed'); }
    try {
        const ghUpload = require("../Utils").getWAUploadToServer(newConfig, () => sock.refreshMediaConn?.());
        Object.assign(sock, require("./group-history").attachGroupHistory(sock, { config: newConfig, upload: ghUpload }));
    } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'group-history attach failed'); }
    try { Object.assign(sock, require("./voip").attachVoip(sock, newConfig.voip || {})); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'voip attach failed'); }
    try { Object.assign(sock, require("./privacy").attachPrivacy(sock)); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'privacy attach failed'); }
    try {
        const csUpload = require("../Utils").getWAUploadToServer(newConfig, () => sock.refreshMediaConn?.());
        Object.assign(sock, require("./channel-status").attachChannelStatus(sock, { upload: csUpload }));
    } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'channel-status attach failed'); }
    try { Object.assign(sock, require("./account-guardian").attachGuardian(sock, newConfig)); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'account-guardian attach failed'); }
    if (newConfig.humanEntropy) { try { require("./human-entropy").attachHumanEntropy(sock, newConfig.humanEntropy === true ? {} : newConfig.humanEntropy); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'human-entropy attach failed'); } }
    if (newConfig.bugPayloadShield) { try { require("../Utils/bug-payload-shield").attachBugPayloadShield(sock, newConfig.bugPayloadShield === true ? {} : newConfig.bugPayloadShield); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'bug-payload-shield attach failed'); } }
    
    sock.sendAlbumMessage = async (jid, medias, options = {}) => { const { caption, ...rest } = options || {}; return sock.sendMessage(jid, { album: medias, ...(caption ? { caption } : {}) }, rest); };
    try { Object.assign(sock, require("./community").attachCommunities(sock)); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'community attach failed'); }
    try { require("./username-management").attachUsernameManagement(sock, { queryIds: newConfig.usernameQueryIds }); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'username-management attach failed'); }
    try { Object.assign(sock, require("./account-health").attachAccountHealth(sock)); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'account-health attach failed'); }
    try { Object.assign(sock, require("./toxic-extras").attachToxicExtras(sock)); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'toxic-extras attach failed'); }
    try { require("./text-router").attachTextRouter(sock); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'text-router attach failed'); }
    try { require("./dread-features").attachDreadFeatures(sock); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'dread-features attach failed'); }
    try { require("./message-builder").attachMessageBuilder(sock); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'message-builder attach failed'); }
    try { require("./username-mapping").attachUsernameMapping(sock); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'username-mapping attach failed'); }
    try { const beforePro = { ...sock }; require("../Pro/index.js").attachProMethods(sock); for (const k of Object.keys(beforePro)) { if (sock[k] !== beforePro[k]) sock[k] = beforePro[k]; } } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'pro attach failed'); }
    try {
        if (newConfig.mexQueryIdOverrides) {
            const queryIdTables = [require("../Types"), require("../Types/Newsletter"), require("../Types/Newsletter.idam"), require("../Types/Mex")];
            const usernameOverrides = {};
            for (const [rawKey, value] of Object.entries(newConfig.mexQueryIdOverrides)) {
                const key = String(rawKey).toUpperCase();
                if (/^\d+$/.test(key)) continue;
                for (const table of queryIdTables) {
                    if (table.QueryIds && key in table.QueryIds) table.QueryIds[key] = value;
                }
                const usernameKey = key.startsWith('USERNAME_') ? key.slice('USERNAME_'.length) : key;
                if (['CHECK', 'CHECK_MULTI', 'SET', 'GET', 'GET_RECOMMENDATIONS', 'PIN_SET'].includes(usernameKey)) usernameOverrides[usernameKey] = value;
            }
            if (Object.keys(usernameOverrides).length) require("./username-management").setUsernameQueryIds(usernameOverrides);
        }
    } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'mex query id overrides failed'); }
    if (newConfig.spamShield) {
        try { sock.spamShield = require("../Utils/spam-shield").createSpamShield(sock, typeof newConfig.spamShield === 'object' ? newConfig.spamShield : {}); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'spam shield init failed'); }
    }
    return sock;
};
exports.default = makeWASocket;
exports.makeWASocket = makeWASocket;
exports.makeReportSocket = require("./report").makeReportSocket;
exports.makeAIGroupsSocket = require("./aigroups").makeAIGroupsSocket;
exports.makeInteropSocket = require("./interop").makeInteropSocket;
exports.makeGroupSenderKeys = require("./group-sender-keys").makeGroupSenderKeys;
exports.bindPaymentSuite = require("./payments").bindPaymentSuite;
exports.makeAccountRegistrationSocket = require("./account-registration").makeAccountRegistrationSocket;
exports.makeManagedAccountSocket = require("./managed-account").makeManagedAccountSocket;
exports.makeChatThemeSocket = require("./chat-theme").makeChatThemeSocket;
exports.makeGroupHistorySocket = require("./group-history").makeGroupHistorySocket;
exports.makeVoipSocket = require("./voip").makeVoipSocket;
exports.makePrivacySocket = require("./privacy").makePrivacySocket;
exports.makeChannelStatusSocket = require("./channel-status").makeChannelStatusSocket;
exports.attachGuardian = require("./account-guardian").attachGuardian;
exports.attachHumanEntropy = require("./human-entropy").attachHumanEntropy;
exports.attachBugPayloadShield = require("../Utils/bug-payload-shield").attachBugPayloadShield;
exports.attachCommunities = require("./community").attachCommunities;
exports.Baron = require("./interactive-handler").Baron;
exports.attachUsernameManagement = require("./username-management").attachUsernameManagement;
exports.attachAccountHealth = require("./account-health").attachAccountHealth;
exports.attachToxicExtras = require("./toxic-extras").attachToxicExtras;
exports.attachTextRouter = require("./text-router").attachTextRouter;
exports.attachDreadFeatures = require("./dread-features").attachDreadFeatures;
exports.attachMessageBuilder = require("./message-builder").attachMessageBuilder;
exports.attachUsernameMapping = require("./username-mapping").attachUsernameMapping;
exports.attachProMethods = require("../Pro/index.js").attachProMethods;
exports.attachBaronHandler = (sock, u, up, r, c) => new (require("./interactive-handler").Baron)(u, up, r, c || {}, sock);
