"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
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
    return sock;
};
exports.default = makeWASocket;
exports.makeWASocket = makeWASocket;
