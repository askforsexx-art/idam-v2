"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bindPaymentSuite = exports.buildPaymentInviteMessage = exports.buildCancelPaymentRequestMessage = exports.buildDeclinePaymentRequestMessage = exports.buildSendPaymentMessage = exports.buildRequestPaymentMessage = exports.PAYMENT_LIMITS = void 0;
const boom_1 = require("@hapi/boom");
const crypto_1 = require("crypto");
const WAProto_1 = require("../../WAProto");
const WABinary_1 = require("../WABinary");

/*
 * Payments socket layer - clean-room implementation for IDAM Baileys (MIT).
 * Idea and wire semantics follow the public behavior of modded forks (toxic-baileys
 * payments + Baileys-Neo suite): request a payment, pay a request, decline/cancel,
 * and invite a contact to WhatsApp payments. Amounts are integers in thousandths
 * of the currency unit (amount1000), as in the protocol.
 */
const PAYMENT_LIMITS = Object.freeze({
    noteMaxLength: 1024,
    keyIdMaxLength: 256,
    transactionDataMaxLength: 8192,
    defaultExpirySeconds: 7 * 86400,
    maxExpirySeconds: 90 * 86400
});
exports.PAYMENT_LIMITS = PAYMENT_LIMITS;

const ZERO_DECIMAL = new Set(['BIF', 'CLP', 'DJF', 'GNF', 'ISK', 'JPY', 'KMF', 'KRW', 'PYG', 'RWF', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF']);
const THREE_DECIMAL = new Set(['BHD', 'IQD', 'JOD', 'KWD', 'LYD', 'OMR', 'TND']);
const fail = (operation, field, message) => {
    throw new boom_1.Boom(`${operation}: ${field} ${message}`, { statusCode: 400, data: { operation, field } });
};
const isPlainObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const rejectUnknown = (operation, field, obj, allowed) => {
    for (const name of Object.keys(obj)) {
        if (!allowed.has(name)) fail(operation, field, `has unknown option "${name}"`);
    }
};

const toMoney = (operation, amount1000, currency) => {
    if (amount1000 === undefined || amount1000 === null) fail(operation, 'amount1000', 'is required: integer thousandths of the currency unit (10.50 is 10500)');
    if (typeof amount1000 !== 'number' || !Number.isSafeInteger(amount1000) || amount1000 <= 0) fail(operation, 'amount1000', 'must be a positive safe integer in thousandths');
    const code = String(currency ?? 'USD').toUpperCase();
    if (!/^[A-Z]{3}$/.test(code)) fail(operation, 'currency', 'must be a 3-letter ISO 4217 code');
    const decimals = ZERO_DECIMAL.has(code) ? 0 : THREE_DECIMAL.has(code) ? 3 : 2;
    const step = 10 ** (3 - decimals);
    if (amount1000 % step !== 0) fail(operation, 'amount1000', `${code} has ${decimals} decimals, so amount1000 must be a multiple of ${step}`);
    return { currencyCode: code, amount1000, money: { value: amount1000 / step, offset: decimals, currencyCode: code } };
};

const assertUserJid = (operation, field, jid) => {
    const decoded = typeof jid === 'string' ? WABinary_1.jidDecode(jid) : undefined;
    if (!decoded || !/^\d+$/.test(decoded.user ?? '') || !['s.whatsapp.net', 'lid'].includes(decoded.server)) {
        fail(operation, field, 'must be a user jid (phone number @s.whatsapp.net or @lid)');
    }
    return (0, WABinary_1.jidNormalizedUser)(jid);
};

const assertPaymentChatJid = (operation, jid) => {
    const decoded = typeof jid === 'string' ? WABinary_1.jidDecode(jid) : undefined;
    const user = decoded?.user ?? '';
    const ok = decoded && decoded.device === undefined && !jid.slice(0, jid.indexOf('@')).includes('_') && (
        (decoded.server === 's.whatsapp.net' && /^\d+$/.test(user)) ||
        (decoded.server === 'lid' && /^\d+$/.test(user)) ||
        (decoded.server === 'g.us' && /^\d+(-\d+)?$/.test(user))
    );
    if (!ok) fail(operation, 'jid', 'must be a user (@s.whatsapp.net or @lid) or a group (@g.us) without a device part');
    return jid;
};

const toNote = (operation, note) => {
    if (note === undefined || note === null) return undefined;
    if (typeof note !== 'string' || !note.trim()) fail(operation, 'note', 'must be a non-empty string');
    if (note.length > PAYMENT_LIMITS.noteMaxLength) fail(operation, 'note', `is longer than ${PAYMENT_LIMITS.noteMaxLength} characters`);
    return { extendedTextMessage: { text: note } };
};

const DEFAULT_BACKGROUND = Object.freeze({ id: 'DEFAULT', placeholderArgb: 0xfff0f0f0 });
const toBackground = (operation, background) => {
    if (background === undefined || background === null) return { ...DEFAULT_BACKGROUND };
    if (!isPlainObject(background)) fail(operation, 'background', 'must be an object such as { id, placeholderArgb }');
    rejectUnknown(operation, 'background', background, new Set(['id', 'placeholderArgb', 'textArgb', 'subtextArgb']));
    const out = {};
    if (background.id !== undefined) {
        if (typeof background.id !== 'string' || !background.id) fail(operation, 'background.id', 'must be a non-empty string');
        out.id = background.id;
    }
    for (const name of ['placeholderArgb', 'textArgb', 'subtextArgb']) {
        const value = background[name];
        if (value === undefined) continue;
        if (!Number.isInteger(value) || value < 0 || value > 0xffffffff) fail(operation, `background.${name}`, 'must be an ARGB integer from 0 to 0xFFFFFFFF');
        out[name] = value;
    }
    return out;
};

const resolvePaymentExpiry = (operation, { expiry, expiryTimestamp } = {}, now = Date.now()) => {
    const nowSeconds = Math.floor(now / 1000);
    let seconds;
    let field = 'expiryTimestamp';
    if (expiryTimestamp !== undefined && expiryTimestamp !== null) {
        if (expiryTimestamp instanceof Date) seconds = Math.floor(expiryTimestamp.getTime() / 1000);
        else if (Number.isInteger(expiryTimestamp)) seconds = expiryTimestamp;
        else fail(operation, field, 'must be unix seconds (an integer) or a Date');
    } else if (expiry !== undefined && expiry !== null) {
        field = 'expiry';
        if (expiry instanceof Date) seconds = Math.floor(expiry.getTime() / 1000);
        else if (typeof expiry === 'number' && Number.isFinite(expiry) && expiry > 0) seconds = nowSeconds + Math.floor(expiry);
        else fail(operation, field, 'must be a positive number of seconds from now or a Date');
    } else {
        return nowSeconds + PAYMENT_LIMITS.defaultExpirySeconds;
    }
    if (!Number.isSafeInteger(seconds) || seconds <= nowSeconds) fail(operation, field, 'must be in the future');
    if (seconds > nowSeconds + PAYMENT_LIMITS.maxExpirySeconds) fail(operation, field, `is more than ${PAYMENT_LIMITS.maxExpirySeconds / 86400} days ahead`);
    return seconds;
};

const normalizePaymentKey = (operation, field, key, expectFromMe) => {
    if (!isPlainObject(key)) fail(operation, field, 'must be the key of the payment request message');
    if (typeof key.id !== 'string' || !key.id || key.id.length > PAYMENT_LIMITS.keyIdMaxLength) fail(operation, `${field}.id`, `must be a non-empty message id of at most ${PAYMENT_LIMITS.keyIdMaxLength} characters`);
    if (key.remoteJid !== undefined && key.remoteJid !== null && (typeof key.remoteJid !== 'string' || !key.remoteJid.includes('@'))) fail(operation, `${field}.remoteJid`, 'must be a jid');
    if (key.participant !== undefined && key.participant !== null && (typeof key.participant !== 'string' || !key.participant.includes('@'))) fail(operation, `${field}.participant`, 'must be a jid');
    if (key.fromMe !== undefined && key.fromMe !== null && typeof key.fromMe !== 'boolean') fail(operation, `${field}.fromMe`, 'must be a boolean');
    if (expectFromMe !== undefined && typeof key.fromMe === 'boolean' && key.fromMe !== expectFromMe) {
        fail(operation, `${field}.fromMe`, expectFromMe
            ? 'only a request you sent can be cancelled (fromMe must be true)'
            : 'this applies to a request you received (fromMe must be false); cancel a request you sent instead');
    }
    if (typeof key.remoteJid === 'string' && key.remoteJid.endsWith('@g.us') && key.fromMe !== true && !key.participant) {
        fail(operation, `${field}.participant`, 'is required for a request received in a group (the member who sent it)');
    }
    const clean = {};
    if (key.remoteJid) clean.remoteJid = key.remoteJid;
    if (typeof key.fromMe === 'boolean') clean.fromMe = key.fromMe;
    clean.id = key.id;
    if (key.participant) clean.participant = key.participant;
    return clean;
};

const REQUEST_FIELDS = new Set(['amount1000', 'amount', 'currency', 'from', 'note', 'expiry', 'expiryTimestamp', 'background']);
const SEND_FIELDS = new Set(['requestMessageKey', 'note', 'transactionData', 'background']);

const buildRequestPaymentMessage = (options, now = Date.now()) => {
    const operation = 'buildRequestPaymentMessage';
    if (!isPlainObject(options)) fail(operation, 'options', 'must be an object such as { amount1000, currency, from }');
    rejectUnknown(operation, 'options', options, REQUEST_FIELDS);
    let amount1000 = options.amount1000;
    if ((amount1000 === undefined || amount1000 === null) && options.amount !== undefined && options.amount !== null) {
        if (typeof options.amount !== 'number' || !Number.isFinite(options.amount) || options.amount <= 0) fail(operation, 'amount', 'must be a positive number in major currency units (10.50)');
        amount1000 = Math.round(options.amount * 1000);
    }
    const { currencyCode, money } = toMoney(operation, amount1000, options.currency);
    if (options.from === undefined || options.from === null) fail(operation, 'from', 'is required: the user jid asked to pay (requestFrom)');
    const requestFrom = assertUserJid(operation, 'from', options.from);
    const noteMessage = toNote(operation, options.note);
    return {
        requestPaymentMessage: {
            currencyCodeIso4217: currencyCode,
            amount1000,
            requestFrom,
            expiryTimestamp: resolvePaymentExpiry(operation, options, now),
            amount: money,
            ...(noteMessage ? { noteMessage } : {}),
            background: toBackground(operation, options.background)
        }
    };
};
exports.buildRequestPaymentMessage = buildRequestPaymentMessage;

const buildSendPaymentMessage = (options) => {
    const operation = 'buildSendPaymentMessage';
    if (!isPlainObject(options)) fail(operation, 'options', 'must be an object such as { requestMessageKey }');
    rejectUnknown(operation, 'options', options, SEND_FIELDS);
    const requestMessageKey = normalizePaymentKey(operation, 'requestMessageKey', options.requestMessageKey, false);
    const noteMessage = toNote(operation, options.note);
    let transactionData;
    if (options.transactionData !== undefined && options.transactionData !== null) {
        if (typeof options.transactionData !== 'string' || !options.transactionData || options.transactionData.length > PAYMENT_LIMITS.transactionDataMaxLength) {
            fail(operation, 'transactionData', `must be a non-empty string of at most ${PAYMENT_LIMITS.transactionDataMaxLength} characters`);
        }
        transactionData = options.transactionData;
    }
    return {
        sendPaymentMessage: {
            requestMessageKey,
            ...(noteMessage ? { noteMessage } : {}),
            background: toBackground(operation, options.background),
            ...(transactionData !== undefined ? { transactionData } : {})
        }
    };
};
exports.buildSendPaymentMessage = buildSendPaymentMessage;

const buildDeclinePaymentRequestMessage = (key) => ({
    declinePaymentRequestMessage: { key: normalizePaymentKey('buildDeclinePaymentRequestMessage', 'key', key, false) }
});
exports.buildDeclinePaymentRequestMessage = buildDeclinePaymentRequestMessage;

const buildCancelPaymentRequestMessage = (key) => ({
    cancelPaymentRequestMessage: { key: normalizePaymentKey('buildCancelPaymentRequestMessage', 'key', key, true) }
});
exports.buildCancelPaymentRequestMessage = buildCancelPaymentRequestMessage;

const resolveEnumValue = (value, candidates, fallback) => {
    if (typeof value === 'number' && Number.isInteger(value)) return value;
    if (typeof value === 'string') {
        for (const cand of candidates) {
            if (cand && typeof cand === 'object' && typeof cand[value] !== 'undefined') return cand[value];
        }
    }
    return fallback;
};

const buildPaymentInviteMessage = (invite = {}) => {
    const operation = 'buildPaymentInviteMessage';
    const serviceType = resolveEnumValue(invite.service ?? invite.serviceType, [WAProto_1.proto?.PaymentServiceType, WAProto_1.proto?.Message?.PaymentServiceType], WAProto_1.proto?.PaymentServiceType?.UPI ?? 3);
    const inviteType = resolveEnumValue(invite.inviteType, [WAProto_1.proto?.PaymentInviteType, WAProto_1.proto?.Message?.PaymentInviteType], WAProto_1.proto?.PaymentInviteType?.DEFAULT ?? 0);
    const expiryTimestamp = invite.expiryTimestamp !== undefined ? invite.expiryTimestamp : resolvePaymentExpiry(operation, invite);
    return {
        paymentInviteMessage: {
            serviceType,
            inviteType,
            expiryTimestamp,
            ...(invite.incentiveEligible !== undefined ? { incentiveEligible: !!invite.incentiveEligible } : {}),
            ...(invite.referralId ? { referralId: String(invite.referralId) } : {})
        }
    };
};
exports.buildPaymentInviteMessage = buildPaymentInviteMessage;

const bindPaymentSuite = (sock, options = {}) => {
    if (!sock || (typeof sock.sendPreparedMessage !== 'function' && typeof sock.relayMessage !== 'function' && typeof sock.sendMessage !== 'function')) {
        throw new boom_1.Boom('bindPaymentSuite needs a socket with sendPreparedMessage, relayMessage or sendMessage', { statusCode: 400 });
    }
    const logger = options.logger ?? sock.logger;
    const now = options.now ?? Date.now;
    const isGroup = (jid) => typeof jid === 'string' && jid.endsWith('@g.us');
    const emit = (event, payload) => {
        try { sock.ev?.emit?.(event, payload); } catch (error) { logger?.warn?.({ err: error, event }, 'payment event listener failed'); }
    };
    const assertKeyInChat = (operation, field, jid, key) => {
        if (key?.remoteJid && (isGroup(jid) || isGroup(key.remoteJid)) && key.remoteJid !== jid) {
            fail(operation, `${field}.remoteJid`, `is ${key.remoteJid}, not the chat ${jid}`);
        }
    };
    const send = async (operation, jid, content) => {
        const message = { messageContextInfo: { messageSecret: (0, crypto_1.randomBytes)(32) }, ...content };
        try {
            if (typeof sock.sendPreparedMessage === 'function') return await sock.sendPreparedMessage(jid, message);
            if (typeof sock.relayMessage === 'function') {
                const messageId = await sock.relayMessage(jid, message, {});
                return { key: { remoteJid: jid, fromMe: true, id: messageId }, message };
            }
            return await sock.sendMessage(jid, content, {});
        } catch (error) {
            if (error instanceof boom_1.Boom) throw error;
            throw new boom_1.Boom(`${operation}: message rejected (${error?.message || error})`, { statusCode: 502, data: { operation, jid, cause: error } });
        }
    };
    const withOperation = (operation, fn) => {
        try { return fn(); } catch (error) {
            if (error instanceof boom_1.Boom && String(error.message).startsWith(operation + ':')) throw error;
            if (error instanceof boom_1.Boom) throw new boom_1.Boom(`${operation}: ${error.message}`, { statusCode: error.output?.statusCode ?? 400, data: { operation } });
            throw error;
        }
    };
    const requestPayment = async (jid, request) => {
        const operation = 'requestPayment';
        assertPaymentChatJid(operation, jid);
        const opts = request && typeof request === 'object' && !Array.isArray(request) && request.from === undefined && !isGroup(jid)
            ? { ...request, from: jid }
            : request;
        const content = withOperation(operation, () => buildRequestPaymentMessage(opts, now()));
        const message = await send(operation, jid, content);
        const sent = content.requestPaymentMessage;
        emit('payment.requested', { jid, key: message.key, amount1000: sent.amount1000, currency: sent.currencyCodeIso4217, from: sent.requestFrom, expiryTimestamp: sent.expiryTimestamp });
        return { message, key: message.key };
    };
    const sendPayment = async (jid, payment) => {
        const operation = 'sendPayment';
        assertPaymentChatJid(operation, jid);
        const content = withOperation(operation, () => buildSendPaymentMessage(payment));
        assertKeyInChat(operation, 'requestMessageKey', jid, content.sendPaymentMessage.requestMessageKey);
        const message = await send(operation, jid, content);
        emit('payment.sent', { jid, key: message.key, requestKey: content.sendPaymentMessage.requestMessageKey });
        return { message, key: message.key };
    };
    const declinePaymentRequest = async (jid, requestKey) => {
        const operation = 'declinePaymentRequest';
        assertPaymentChatJid(operation, jid);
        const content = withOperation(operation, () => buildDeclinePaymentRequestMessage(requestKey));
        assertKeyInChat(operation, 'key', jid, content.declinePaymentRequestMessage.key);
        const message = await send(operation, jid, content);
        emit('payment.declined', { jid, key: message.key, requestKey: content.declinePaymentRequestMessage.key });
        return { message, key: message.key };
    };
    const cancelPaymentRequest = async (jid, requestKey) => {
        const operation = 'cancelPaymentRequest';
        assertPaymentChatJid(operation, jid);
        const content = withOperation(operation, () => buildCancelPaymentRequestMessage(requestKey));
        assertKeyInChat(operation, 'key', jid, content.cancelPaymentRequestMessage.key);
        const message = await send(operation, jid, content);
        emit('payment.cancelled', { jid, key: message.key, requestKey: content.cancelPaymentRequestMessage.key });
        return { message, key: message.key };
    };
    const sendPaymentInvite = async (jid, invite = {}) => {
        const operation = 'sendPaymentInvite';
        assertPaymentChatJid(operation, jid);
        if (!isPlainObject(invite)) fail(operation, 'options', 'must be an object such as { service: "UPI" }');
        rejectUnknown(operation, 'options', invite, new Set(['service', 'serviceType', 'inviteType', 'expiry', 'expiryTimestamp', 'incentiveEligible', 'referralId']));
        const content = withOperation(operation, () => buildPaymentInviteMessage({ ...invite, expiryTimestamp: resolvePaymentExpiry(operation, invite, now()) }));
        const message = await send(operation, jid, content);
        const sent = content.paymentInviteMessage;
        emit('payment.invite', { jid, key: message.key, serviceType: sent.serviceType, expiryTimestamp: sent.expiryTimestamp });
        return { message, key: message.key };
    };
    return { requestPayment, sendPayment, declinePaymentRequest, cancelPaymentRequest, sendPaymentInvite, PAYMENT_LIMITS };
};
exports.bindPaymentSuite = bindPaymentSuite;
