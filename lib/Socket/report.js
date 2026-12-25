"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachReportSuite = exports.makeReportSocket = exports.reportAndBlock = exports.reportEvent = exports.reportChannelStatus = exports.reportNewsletter = exports.reportStatus = exports.reportGroup = exports.reportContact = exports.reportTarget = exports.reportSpamMessages = exports.parseReportId = exports.buildTargetReportNode = exports.buildSpamReportNode = void 0;
const crypto_1 = require("crypto");
const WAProto_1 = require("../../WAProto");
const Report_1 = require("../Types/Report");
const reporting_utils_1 = require("../Utils/reporting-utils");
const WABinary_1 = require("../WABinary");
const messages_recv_1 = require("./messages-recv");

/* Spam reporting suite. Ported from toxic-baileys Socket/report.js (MIT).
   sock.reportSpam(messages) sends one report per message with the verifiable
   reporting-token content attached and returns the server report IDs;
   sock.reportSpam(jid) / sock.reportTarget(jid) reports by JID in one stanza.
   Reporting alone blocks nobody - the reported account receives nothing. */

const TRACE_ID_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const generateTraceId = () => {
    const bytes = (0, crypto_1.randomBytes)(24);
    let id = '';
    for (const byte of bytes) {
        id += TRACE_ID_ALPHABET[byte % TRACE_ID_ALPHABET.length];
    }
    return id;
};
const mediaTypeOf = (message) => {
    if (!message) return undefined;
    if (message.videoMessage?.gifPlayback) return 'gif';
    if (message.imageMessage) return 'image';
    if (message.videoMessage) return 'video';
    if (message.audioMessage) return 'audio';
    return undefined;
};
const messageTimestamp = (message) => {
    const ts = message?.messageTimestamp;
    if (!ts) return '0';
    return typeof ts === 'number' ? String(ts) : ts.toString();
};
const resolveSpamFlow = (options, fallback) => options.spamFlow ?? options.flow ?? fallback;

const buildSpamMessageNode = (message, meJid) => {
    const senderJid = message.key.participantAlt ?? message.key.participant ?? (message.key.fromMe ? meJid : message.key.remoteJid);
    const isGroup = !!message.key.remoteJid && WABinary_1.isJidGroup(message.key.remoteJid);
    const messageAttrs = { id: message.key.id || '', t: messageTimestamp(message) };
    if (senderJid) {
        if (isGroup) {
            messageAttrs.from = message.key.remoteJid;
            messageAttrs.participant = senderJid;
        } else {
            messageAttrs.from = senderJid;
        }
    }
    const messageContent = [];
    if (message.message) {
        const raw = (0, reporting_utils_1.extractReportingTokenContentForMessage)(Buffer.from(WAProto_1.proto.Message.encode(message.message).finish()));
        if (raw && raw.length > 0) {
            const mediatype = mediaTypeOf(message.message);
            messageContent.push({
                tag: 'raw',
                attrs: { v: '3', ...(mediatype ? { mediatype } : {}) },
                content: raw
            });
        }
    }
    return { tag: 'message', attrs: messageAttrs, content: messageContent };
};

const buildSpamReportNode = (message, options, meJid) => {
    const spamListAttrs = {
        spam_flow: resolveSpamFlow(options, Report_1.SPAM_FLOWS.CHAT),
        wi_trace_id: options.traceId ?? generateTraceId()
    };
    if (options.groupJid) spamListAttrs.jid = options.groupJid;
    if (options.source) spamListAttrs.source = options.source;
    if (options.groupSubject) spamListAttrs.subject = options.groupSubject;
    return {
        tag: 'iq',
        attrs: { xmlns: 'spam', to: WABinary_1.S_WHATSAPP_NET, type: 'set' },
        content: [{ tag: 'spam_list', attrs: spamListAttrs, content: [buildSpamMessageNode(message, meJid)] }]
    };
};
exports.buildSpamReportNode = buildSpamReportNode;

const buildTargetReportNode = (jid, options = {}, meJid) => {
    const spamListAttrs = {
        spam_flow: resolveSpamFlow(options, Report_1.SPAM_FLOWS.OVERFLOW_MENU),
        wi_trace_id: options.traceId ?? generateTraceId(),
        jid
    };
    if (options.source) spamListAttrs.source = options.source;
    if (options.groupSubject) spamListAttrs.subject = options.groupSubject;
    return {
        tag: 'iq',
        attrs: { xmlns: 'spam', to: WABinary_1.S_WHATSAPP_NET, type: 'set' },
        content: [{ tag: 'spam_list', attrs: spamListAttrs, content: (options.messages ?? []).map(message => buildSpamMessageNode(message, meJid)) }]
    };
};
exports.buildTargetReportNode = buildTargetReportNode;

const parseReportId = (result) => {
    const report = (0, WABinary_1.getBinaryNodeChild)(result, 'report');
    if (report) {
        if (report.attrs.id) return report.attrs.id;
        if (typeof report.content === 'string' && report.content) return report.content;
    }
    const node = (0, WABinary_1.getBinaryNodeChild)(result, 'report_id');
    if (!node?.content) return null;
    return typeof node.content === 'string' ? node.content : node.content.toString();
};
exports.parseReportId = parseReportId;

const emitReportSent = (deps, payload) => {
    try { deps?.ev?.emit?.('report.sent', payload); } catch { }
};

const reportSpamMessages = async (messages, deps, options = {}) => {
    const results = [];
    for (const message of messages) {
        const node = buildSpamReportNode(message, options, deps.meJid);
        const result = await deps.query(node);
        const reportId = parseReportId(result);
        results.push({ reportId, messageId: message.key.id || '' });
        emitReportSent(deps, { reportId, messageId: message.key.id || '', jid: options.groupJid || message.key.remoteJid });
    }
    return results;
};
exports.reportSpamMessages = reportSpamMessages;

const reportTarget = async (jid, deps, options = {}) => {
    const node = buildTargetReportNode(jid, options, deps.meJid);
    const result = await deps.query(node);
    const out = {
        jid,
        flow: resolveSpamFlow(options, Report_1.SPAM_FLOWS.OVERFLOW_MENU),
        reported: true,
        reportId: parseReportId(result),
        node
    };
    emitReportSent(deps, { reportId: out.reportId, jid });
    return out;
};
exports.reportTarget = reportTarget;

const reportContact = async (jid, messages, deps, options = {}) => reportSpamMessages(messages, deps, { spamFlow: Report_1.SPAM_FLOWS.CHAT, ...options });
exports.reportContact = reportContact;
const reportGroup = async (jid, messages, deps, options = {}) => reportSpamMessages(messages, deps, { spamFlow: Report_1.SPAM_FLOWS.GROUP_INFO, groupJid: jid, ...options });
exports.reportGroup = reportGroup;
const reportStatus = async (jid, messages, deps, options = {}) => reportSpamMessages(messages, deps, { spamFlow: Report_1.SPAM_FLOWS.STATUS_POST, ...options });
exports.reportStatus = reportStatus;
const reportNewsletter = async (jid, messages, deps, options = {}) => reportSpamMessages(messages, deps, { spamFlow: Report_1.SPAM_FLOWS.NEWSLETTER_INFO, ...options });
exports.reportNewsletter = reportNewsletter;
const reportChannelStatus = async (jid, messages, deps, options = {}) => reportSpamMessages(messages, deps, { spamFlow: Report_1.SPAM_FLOWS.CHANNEL_STATUS, ...options });
exports.reportChannelStatus = reportChannelStatus;
const reportEvent = async (jid, messages, deps, options = {}) => reportSpamMessages(messages, deps, { spamFlow: Report_1.SPAM_FLOWS.EVENT_INFO, ...options });
exports.reportEvent = reportEvent;
const reportAndBlock = async (jid, messages, deps, options = {}) => {
    if (!deps.updateBlockStatus) throw new Error('reportAndBlock needs updateBlockStatus');
    const results = await reportContact(jid, messages, deps, options);
    await deps.updateBlockStatus(jid, 'block');
    return results;
};
exports.reportAndBlock = reportAndBlock;

const attachReportSuite = (deps) => ({
    reportSpam: async (target, options = {}) => {
        if (typeof target === 'string') return reportTarget(target, deps, options);
        return reportSpamMessages(target || [], deps, options);
    },
    reportTarget: (jid, options) => reportTarget(jid, deps, options),
    reportSpamMessages: (messages, options) => reportSpamMessages(messages, deps, options),
    reportContact: (jid, messages, options) => reportContact(jid, messages, deps, options),
    reportGroup: (jid, messages, options) => reportGroup(jid, messages, deps, options),
    reportStatus: (jid, messages, options) => reportStatus(jid, messages, deps, options),
    reportNewsletter: (jid, messages, options) => reportNewsletter(jid, messages, deps, options),
    reportChannelStatus: (jid, messages, options) => reportChannelStatus(jid, messages, deps, options),
    reportEvent: (jid, messages, options) => reportEvent(jid, messages, deps, options),
    reportAndBlock: (jid, messages, options) => reportAndBlock(jid, messages, deps, options),
    reportSmart: async (jid, messages, options = {}) => {
        if (!messages?.length) return reportTarget(jid, deps, options);
        if (WABinary_1.isJidGroup(jid)) return reportGroup(jid, messages, deps, options);
        if (WABinary_1.isJidNewsletter?.(jid)) return reportNewsletter(jid, messages, deps, options);
        if (jid === 'status@broadcast') return reportStatus(jid, messages, deps, options);
        return reportContact(jid, messages, deps, options);
    }
});
exports.attachReportSuite = attachReportSuite;

const makeReportSocket = (config) => {
    const sock = (0, messages_recv_1.makeMessagesRecvSocket)(config);
    return {
        ...sock,
        ...attachReportSuite({
            query: sock.query,
            meJid: sock.authState.creds.me?.id,
            updateBlockStatus: sock.updateBlockStatus,
            ev: sock.ev
        })
    };
};
exports.makeReportSocket = makeReportSocket;
