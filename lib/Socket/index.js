"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Defaults_1 = require("../Defaults");
const communities_1 = require("./communities");
const anchor_guard_1 = require("../Utils/anchor-guard");
const newsletter_status_1 = require("../Utils/newsletter-status");
const channel_messages_1 = require("../Utils/channel-messages");
// export the last socket layer
const makeWASocket = (config) => {
    // AnchorGuard (port @rennzsync/baileys): makeWASocket({ AnchorGuard: true, AnchorGuardConfig: {...} })
    const { AnchorGuard, AnchorGuardConfig, ...rest } = config || {};
    const newConfig = {
        ...Defaults_1.DEFAULT_CONNECTION_CONFIG,
        ...rest
    };
    const sock = (0, communities_1.makeCommunitiesSocket)(newConfig);
    // question / questionReply / questionResponse / newsletterAdminInvite / newsletterFollowerInvite (idam-baileys)
    const baseSendMessage = sock.sendMessage.bind(sock);
    sock.sendMessage = (jid, content, options = {}) => baseSendMessage(jid, (0, channel_messages_1.prepareChannelMessageContent)(content), options);
    // Anti rate-limit send queue (IDAM, port Khyz-Baileys pattern): opt-in via
    // makeWASocket({ rateLimit: { messagesPerSecond, concurrency, jitterMs, maxQueue } }).
    // Without the option, sendMessage behaves exactly as before.
    if (newConfig.rateLimit) {
        const { RateLimitQueue } = require("../Utils/rate-limit-queue");
        const rateQueue = new RateLimitQueue(newConfig.rateLimit);
        const queuedSend = sock.sendMessage;
        sock.sendMessage = (jid, content, options = {}) => rateQueue.add(() => queuedSend(jid, content, options));
        sock.rateLimitQueue = rateQueue;
    }
    // status saluran (dari @levvsync/baileys 0.0.5, LevviSync, MIT)
    sock.sendNewsletterStatus = (0, newsletter_status_1.makeNewsletterStatusSender)(sock, newConfig);
    sock.sendNewsletterStatusReaction = (0, newsletter_status_1.makeNewsletterStatusReactionSender)(sock);
    sock.revokeNewsletterStatus = (0, newsletter_status_1.makeNewsletterStatusRevokeSender)(sock);
    sock.getNewsletterStatuses = (0, newsletter_status_1.makeNewsletterStatusFetcher)(sock);
    sock.getNewsletterStatusUpdates = (0, newsletter_status_1.makeNewsletterStatusUpdatesFetcher)(sock);
    // sock.voip: satu VoipClient per socket (dibuat malas, port idam-baileys).
    // Pakai salah satu dari sock.voip atau sock.calls per socket, jangan keduanya.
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
    // sock.calls: CallManager (engine whatsapp-rust/WASM), dibuat malas saat pertama diakses.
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
    // IDAM view-once reader (port Elaina/toxic): sock.readViewOnce(quotedMessage, options?)
    // Returns { type, body, hasMedia, buffer } — buffer is null when the media
    // could not be obtained (also triggers PDO placeholder resend when available).
    const { readViewOnce: readViewOnceUtil } = require("../Utils/view-once");
    sock.readViewOnce = (quoted, options) => readViewOnceUtil(sock, quoted, options);
    // IDAM newsletter auto-follow: only follows the channels YOU list in
    // makeWASocket({ autoFollowChannels: [...] }); also attaches
    // sock.autoFollowNewsletter(jid) for per-call use.
    try { (0, require("../Utils/auto-follow").makeAutoFollow)(sock, newConfig); } catch (e) { sock.logger?.warn?.({ err: e?.message }, 'auto-follow init failed'); }
    return sock;
};
exports.default = makeWASocket;
exports.makeWASocket = makeWASocket;
