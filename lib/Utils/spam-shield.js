"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSpamShield = exports.scoreMessageSpam = exports.extractMessageText = exports.SPAM_KEYWORD_BANKS = void 0;
const WABinary_1 = require("../WABinary");

/*
 * Spam shield - heuristic spam scoring + optional auto-report wiring.
 * Pure scorer (scoreMessageSpam) plus a live listener (createSpamShield)
 * that scores incoming messages, emits 'spam.detected', and can file the
 * report through the socket's report suite (reportSmart) when enabled.
 * Nothing is reported unless autoReport is turned on.
 */

const SPAM_KEYWORD_BANKS = Object.freeze({
    moneyBait: /\b(earn\s+(?:\$\d|rs\.?|₹|usd|dollars?)|double your|investment returns?|crypto\s+giveaway|free\s+(?:btc|bitcoin|usdt)|make\s+\$\d+\s+(?:per|a)\s+(?:day|week)|work from home.{0,30}earn|you'?ve won|lottery|claim your (?:prize|reward)|guaranteed (?:income|profit|returns?))\b/i,
    otpBait: /\b(share (?:the|your) (?:otp|code|verification)|send (?:me )?(?:the|your) (?:otp|code)|verify your account (?:now|immediately)|account (?:will be|is being) (?:suspended|blocked|closed) unless|confirm your (?:bank|card) details)\b/i,
    loanBait: /\b(instant loan|no (?:paperwork|credit check)|loan approved|credit card offer|payday loan|cash loan)\b/i,
    adultBait: /\b(onlyfans|escort|adult (?:content|chat)|hot singles|earn money (?:selling|posting) (?:nudes|photos)|sugar (?:baby|daddy))\b/i,
    jobScam: /\b(part[- ]time job|data entry job|telegram job|whatsapp job|typing job|earn (?:rs\.?|₹|\$)\s?\d+\s*(?:per day|daily)|hiring immediately.{0,40}(?:payment|salary))\b/i
});
exports.SPAM_KEYWORD_BANKS = SPAM_KEYWORD_BANKS;

const SHORTENERS = /\b(bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|shorturl|is\.gd|buff\.ly)\b/i;
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s]+/gi;
const MONEY_RE = /(?:[$€£₹¥]\s?\d[\d,]*(?:\.\d+)?|\b\d[\d,]*\s?(?:usd|eur|inr|rs\.?|dollars?)\b)/i;
const PHONE_RE = /(?:\+?\d[\d\s-]{7,}\d)/;

const DEFAULT_WEIGHTS = Object.freeze({
    urlEach: 8, urlCap: 24, shortener: 18, waMeLink: 10,
    keywordBank: 22, keywordMoneyBait: 25, keywordOtpBait: 30, keywordLoanBait: 18, keywordAdultBait: 20, keywordJobScam: 18, capsRatio: 10, repeatChars: 8, emojiFlood: 8,
    punctuationFlood: 6, moneyAmount: 8, barePhone: 6, firstContactLink: 10
});

const extractMessageText = (message) => {
    const content = message?.message;
    if (!content) return '';
    const parts = [
        content.conversation,
        content.extendedTextMessage?.text,
        content.imageMessage?.caption,
        content.videoMessage?.caption,
        content.documentMessage?.caption,
        content.buttonsResponseMessage?.selectedDisplayText,
        content.listResponseMessage?.title,
        content.templateButtonReplyMessage?.selectedDisplayText
    ].filter((t) => typeof t === 'string');
    return parts.join('\n');
};
exports.extractMessageText = extractMessageText;

const emojiCount = (text) => {
    const matches = text.match(/\p{Extended_Pictographic}/gu);
    return matches ? matches.length : 0;
};

const scoreMessageSpam = (message, options = {}) => {
    const weights = { ...DEFAULT_WEIGHTS, ...(options.weights || {}) };
    const thresholds = { suspicious: 35, spam: 60, ...(options.thresholds || {}) };
    const text = extractMessageText(message);
    const signals = [];
    const add = (id, weight, detail) => { if (weight > 0) signals.push({ id, weight, detail }); };
    if (text) {
        const urls = text.match(URL_RE) || [];
        if (urls.length) add('urls', Math.min(weights.urlCap, urls.length * weights.urlEach), `${urls.length} link(s)`);
        if (urls.some((u) => SHORTENERS.test(u))) add('shortener', weights.shortener, 'shortened link');
        if (urls.some((u) => /wa\.me\//i.test(u))) add('waMePromo', weights.waMeLink, 'wa.me promo link');
        for (const [bank, re] of Object.entries(SPAM_KEYWORD_BANKS)) {
            if (re.test(text)) add(`keyword:${bank}`, weights[`keyword${bank[0].toUpperCase()}${bank.slice(1)}`] ?? weights.keywordBank, `matched ${bank} patterns`);
        }
        const letters = text.replace(/[^A-Za-z]/g, '');
        if (letters.length > 20) {
            const caps = (text.match(/[A-Z]/g) || []).length;
            if (caps / letters.length > 0.6) add('capsFlood', weights.capsRatio, 'mostly uppercase');
        }
        if (/(.)\1{4,}/.test(text)) add('repeatChars', weights.repeatChars, 'repeated character runs');
        if (emojiCount(text) > 10) add('emojiFlood', weights.emojiFlood, 'emoji flood');
        if (/(!|\?){3,}/.test(text)) add('punctuationFlood', weights.punctuationFlood, 'exclamation/question flood');
        if (MONEY_RE.test(text)) add('moneyAmount', weights.moneyAmount, 'currency amount');
        if (PHONE_RE.test(text) && !urls.length) add('barePhone', weights.barePhone, 'bare phone number');
    }
    const score = Math.min(100, signals.reduce((sum, s) => sum + s.weight, 0));
    const verdict = score >= thresholds.spam ? 'spam' : score >= thresholds.suspicious ? 'suspicious' : 'clean';
    return { score, verdict, signals, text: text.slice(0, 500) };
};
exports.scoreMessageSpam = scoreMessageSpam;

const createSpamShield = (sock, options = {}) => {
    if (!sock?.ev?.on) throw new Error('createSpamShield: a socket with an event emitter is required');
    const {
        autoReport = false,
        autoBlock = false,
        flow,
        reason,
        minScore,
        thresholds,
        weights,
        ignoreJids = [],
        ignoreGroups = false,
        maxTrackedSenders = 1000,
        logger = sock.logger
    } = options;
    const ignored = new Set(ignoreJids.map((j) => WABinary_1.jidNormalizedUser(j) || j));
    const seenSenders = new Map();
    const stats = { scanned: 0, clean: 0, suspicious: 0, spam: 0, reported: 0, blocked: 0, reportErrors: 0 };
    const myUser = sock.user?.id ? sock.user.id.split(':')[0].split('@')[0] : null;

    const senderOf = (msg) => msg.key?.participant || msg.key?.remoteJid || '';
    const isOwn = (msg) => {
        if (!myUser) return !!msg.key?.fromMe;
        const sender = senderOf(msg).split(':')[0].split('@')[0];
        return sender === myUser;
    };

    const listener = async (upsert) => {
        if (!upsert || (upsert.type !== 'notify' && upsert.type !== 'append')) return;
        for (const msg of upsert.messages || []) {
            try {
                if (!msg?.message || msg.key?.fromMe || isOwn(msg)) continue;
                const jid = msg.key.remoteJid;
                if (!jid || jid === 'status@broadcast' || WABinary_1.isJidNewsletter?.(jid)) continue;
                if (ignoreGroups && WABinary_1.isJidGroup(jid)) continue;
                const sender = senderOf(msg);
                const senderNorm = WABinary_1.jidNormalizedUser(sender) || sender;
                if (!senderNorm || ignored.has(senderNorm) || ignored.has(WABinary_1.jidNormalizedUser(jid) || jid)) continue;
                const firstContact = !seenSenders.has(senderNorm);
                if (seenSenders.size >= maxTrackedSenders) seenSenders.delete(seenSenders.keys().next().value);
                seenSenders.set(senderNorm, Date.now());
                stats.scanned++;
                const result = scoreMessageSpam(msg, { weights, thresholds });
                if (firstContact && result.signals.some((s) => s.id === 'urls')) {
                    result.signals.push({ id: 'firstContactLink', weight: weights?.firstContactLink ?? DEFAULT_WEIGHTS.firstContactLink, detail: 'link from a new sender' });
                    result.score = Math.min(100, result.signals.reduce((sum, s) => sum + s.weight, 0));
                    result.verdict = result.score >= (thresholds?.spam ?? 60) ? 'spam' : result.score >= (thresholds?.suspicious ?? 35) ? 'suspicious' : 'clean';
                }
                stats[result.verdict]++;
                const threshold = minScore ?? (thresholds?.spam ?? 60);
                if (result.verdict !== 'clean') {
                    try { sock.ev.emit('spam.detected', { message: msg, jid, sender: senderNorm, score: result.score, verdict: result.verdict, signals: result.signals }); } catch { }
                }
                if (autoReport && result.score >= threshold) {
                    try {
                        if (typeof sock.reportSmart === 'function') {
                            await sock.reportSmart(jid, [msg], { ...(flow ? { flow } : {}), ...(reason !== undefined ? { reason } : {}) });
                            stats.reported++;
                        }
                        if (autoBlock && typeof sock.updateBlockStatus === 'function') {
                            await sock.updateBlockStatus(jid, 'block');
                            stats.blocked++;
                        }
                    } catch (err) {
                        stats.reportErrors++;
                        logger?.warn?.({ err, jid }, 'spam-shield auto-report failed');
                    }
                }
            } catch (err) {
                logger?.warn?.({ err }, 'spam-shield scoring failed');
            }
        }
    };

    sock.ev.on('messages.upsert', listener);
    logger?.info?.({ autoReport, autoBlock: autoReport && autoBlock }, 'spam shield enabled');
    return {
        stop: () => { sock.ev.off?.('messages.upsert', listener); },
        stats: () => ({ ...stats }),
        score: (m) => scoreMessageSpam(m, { weights, thresholds })
    };
};
exports.createSpamShield = createSpamShield;
