"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jidTools = exports.healthSnapshot = exports.createTimerScheduler = exports.staggeredBroadcast = exports.broadcast = exports.presencePulse = void 0;
const WABinary_1 = require("../WABinary");

const presencePulse = async (sock, jid, { typingMs = 2000, type = 'composing' } = {}) => {
    try {
        await sock.sendPresenceUpdate(type, jid);
        if (typingMs > 0) await new Promise(r => setTimeout(r, typingMs));
        await sock.sendPresenceUpdate('paused', jid);
    } catch { }
};
exports.presencePulse = presencePulse;

const staggeredBroadcast = async (sock, jids, content, { delayMs = 1500, onProgress, options } = {}) => {
    const results = [];
    const list = jids || [];
    for (let i = 0; i < list.length; i++) {
        const jid = list[i];
        try {
            const r = await sock.sendMessage(jid, content, options);
            results.push({ jid, ok: true, id: r?.key?.id });
        } catch (e) {
            results.push({ jid, ok: false, error: String(e?.message || e) });
        }
        if (onProgress) { try { onProgress(i + 1, list.length); } catch { } }
        if (i < list.length - 1 && delayMs > 0) await new Promise(r => setTimeout(r, delayMs));
    }
    return results;
};
exports.staggeredBroadcast = staggeredBroadcast;
exports.broadcast = staggeredBroadcast;

const createTimerScheduler = (sock, { onError } = {}) => {
    const jobs = new Map();
    let seq = 0;
    return {
        schedule(jid, content, at, options = {}) {
            const id = options.id || `job_${Date.now()}_${++seq}`;
            const delay = Math.max(0, (at instanceof Date ? at.getTime() : +at) - Date.now());
            const timer = setTimeout(async () => {
                jobs.delete(id);
                try { await sock.sendMessage(jid, content, options); }
                catch (e) { try { onError?.(e, { id, jid }); } catch { } }
            }, delay);
            if (typeof timer.unref === 'function') timer.unref();
            jobs.set(id, { timer, jid, at });
            return id;
        },
        cancel(id) {
            const j = jobs.get(id);
            if (!j) return false;
            clearTimeout(j.timer);
            jobs.delete(id);
            return true;
        },
        list() { return [...jobs.entries()].map(([id, j]) => ({ id, jid: j.jid, at: j.at })); },
        clearAll() {
            for (const { timer } of jobs.values()) clearTimeout(timer);
            jobs.clear();
        }
    };
};
exports.createTimerScheduler = createTimerScheduler;

const healthSnapshot = (sock) => ({
    user: sock?.user || sock?.authState?.creds?.me || null,
    me: sock?.authState?.creds?.me?.id || sock?.user?.id || null,
    ws: typeof sock?.ws?.readyState !== 'undefined' ? sock.ws.readyState : null,
    lastPing: sock?.lastPing || null,
    timestamp: Date.now()
});
exports.healthSnapshot = healthSnapshot;

const jidTools = {
    toUser: (jid) => (WABinary_1.jidNormalizedUser ? WABinary_1.jidNormalizedUser(jid) : jid),
    isGroup: (jid) => (WABinary_1.isJidGroup ? WABinary_1.isJidGroup(jid) : String(jid || '').endsWith('@g.us')),
    isStatus: (jid) => jid === 'status@broadcast' || (WABinary_1.isJidBroadcast ? WABinary_1.isJidBroadcast(jid) : false),
    phoneOf: (jid) => String(jid || '').split('@')[0].split(':')[0],
    lidGuess: (pn) => `${String(pn).replace(/\D/g, '')}@lid`
};
exports.jidTools = jidTools;

// ---- scrlxrd-baileys mod helpers (MIT): native buttons, AI rich, channel/album, LID, full profile pic ----
const messages_1 = require("./messages");
const generics_1 = require("./generics");

const buildNativeButtons = (text, buttons = [], footer = '') => ({
    text, footer,
    interactiveButtons: buttons.map(b => b.url
        ? { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: b.text, url: b.url }) }
        : b.copy
            ? { name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: b.text, copy_code: b.copy }) }
            : { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: b.text, id: b.id || b.text, icon: b.icon || 'PROMOTION' }) })
});
exports.buildNativeButtons = buildNativeButtons;

const buildListMessage = (text, buttonText, sections = [], footer = '') => ({
    text, footer,
    interactiveButtons: [{ name: 'single_select', buttonParamsJson: JSON.stringify({ title: buttonText || 'Pilih', sections }) }]
});
exports.buildListMessage = buildListMessage;

const relayInteractive = async (sock, jid, text, footer, buttons, opts = {}) => {
    const content = { interactiveMessage: {
        body: { text }, footer: { text: footer || '' },
        header: { hasMediaAttachment: false },
        nativeFlowMessage: { messageParamsJson: '', buttons },
        ...(opts.quoted ? { contextInfo: { stanzaId: opts.quoted.key?.id, participant: opts.quoted.key?.participant || opts.quoted.key?.remoteJid, quotedMessage: opts.quoted.message } } : {})
    }};
    if (messages_1.generateWAMessageFromContent && sock.relayMessage) {
        const msg = messages_1.generateWAMessageFromContent(jid, content, { messageId: generics_1.generateMessageIDV2 ? generics_1.generateMessageIDV2(sock.user?.id) : undefined, userJid: sock.user?.id });
        await sock.relayMessage(jid, msg.message, { messageId: msg.key.id, additionalNodes: [{ tag: 'biz', attrs: {}, content: [{ tag: 'interactive', attrs: { type: 'native_flow', v: '1' }, content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }] }] }] });
        return msg;
    }
    return sock.sendMessage(jid, { text, footer, interactiveButtons: buttons }, opts);
};

const sendListMessage = async (sock, jid, text, buttonText, sections, footer, opts) =>
    relayInteractive(sock, jid, text, footer, buildListMessage(text, buttonText, sections, footer).interactiveButtons, opts);
exports.sendListMessage = sendListMessage;

const buildAiRich = (text, opts = {}) => ({
    text,
    contextInfo: {
        isAiRichResponse: true,
        ...(opts.sources ? { aiRichResponseSources: opts.sources } : {})
    },
    aiRich: true
});
exports.buildAiRich = buildAiRich;

const withAiIcon = (content = {}) => ({
    ...content,
    contextInfo: { ...(content.contextInfo || {}), isAiRichResponse: true }
});
exports.withAiIcon = withAiIcon;

const isLidJid = jid => typeof jid === 'string' && jid.endsWith('@lid');
exports.isLidJid = isLidJid;
const lidToJid = (lid, map = {}) => map[lid] || lid;
exports.lidToJid = lidToJid;
const resolveLid = (jid, keyOrMap = {}) => {
    if (!isLidJid(jid)) return jid;
    const alt = keyOrMap.participantAlt || keyOrMap.remoteJidAlt || keyOrMap[jid] || '';
    return typeof alt === 'string' && alt.endsWith('@s.whatsapp.net') ? alt : jid;
};
exports.resolveLid = resolveLid;
const displayName = (pushName, jid, fallback = 'Kak') =>
    pushName || (isLidJid(jid) ? fallback : String(jid || '').split('@')[0] || fallback);
exports.displayName = displayName;
const channelJid = id => `${String(id).replace(/@newsletter$/, '')}@newsletter`;
exports.channelJid = channelJid;
const buildAlbum = (items = [], caption = '') => ({ album: items, caption });
exports.buildAlbum = buildAlbum;
const fullProfilePic = async (sock, jid) => sock.profilePictureUrl(jid, 'image');
exports.fullProfilePic = fullProfilePic;
const sendNativeButtons = async (sock, jid, text, buttons, footer, opts) =>
    relayInteractive(sock, jid, text, footer, buildNativeButtons(text, buttons, footer).interactiveButtons, opts);
exports.sendNativeButtons = sendNativeButtons;
const sendAiRich = async (sock, jid, text, opts = {}) =>
    sock.sendMessage(jid, buildAiRich(text, opts), opts.quoted ? { quoted: opts.quoted } : {});
exports.sendAiRich = sendAiRich;

// --- AI rich HTML (airich) ---
const AIRICH_SIGNATURE = 'TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC43LVZlcmlmaWNhdGlvblNpZ25hdHVyZS5NZXRhZGF0YeN55YRyad2+ZA==';
const AIRICH_CERT_CHAIN = [
    'TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC43LUNlcnRpZmljYXRlQ2hhaW4uTWV0YWRhdGEOvtJr968bbpKdZreOTwkk9aPN++XPE60RfuzNLkXXc7LE8BOkJOWRpo2oNXaRJ3uCNJ43HY3A+oetnvHSfcxWqmvvTSrBOI5V1NOD6RMsZ/st1XVPUx83AGps1l5jYBOYzqMNy6un2tToJ2Bt9bXRo29tWLZTu8m7TNY/hISwVpVc5tjSet5U7btPN+dMIx2UvykB1jcbWGsdklheeuz8RXSStNXzeaGvsf1lpZ/ugLE4b2BdmlRNKrY6zLE4qFtRYQoS7axOyQX+4QUyN2m9bfm7urQmn+QRSXJwMO7X5kAJJLbkVGJFt9Pm9VXPwQVrK2aaqiXlpusj+7DfDw00OULmYMmZDTqXM0nUVLxj13z0LhMQoQhhNG8utdUn4uKOFceliTZ/xiP+A54GnX9620641bqw3ctfh9NNXPsTEK8hAUD7FDqUhVntHmoEYYEHq8X1tHHZYP49/f2iezTiE8AUaoZo42/jIWQIKohOGNUib2hEqMkW8NsR8vPihvNuqPc0zKZcl6359YFQdjiiW8kCRD/rsDOr9v1eYLFZKYloFyzFqEgj+jcG/V47elOjShJ5CCPwatXwP6HIloVwtgygFsnOFmCg6Ojoivfoz8Nw1qxFwg5OU2cq/1WbWNELKnaFg4eUWCAIJ/3ZIJsEPkgemZxGhE+hdiNn9dkQYBJs1kx2BxdIkJmQ9vJSKkrMz6lTxZM3IJ9mhmKS6zYdU1ppeAao0/ayte997DQParb/AHLN79g0iW1ad0z8ir5jAl0q3a+UZPTSa4YiSqC2PZ/gfxG5wvL2mKmeKowG0RXjmEp5iNxrni+T/HRLZOoH7y0DQ24nMCPg',
    'TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC43LUNlcnRpZmljYXRlQ2hhaW4uTWV0YWRhdGHsL0Ccm0ELINFZ2IaBhKaeWnVuh0o6nZLCioCn9xpSADzwIS5VCWO+1eVXT2atJOyf7FYlpB0/JA3Us+aQtekuIkHu/zBXijORZ4ClF4+sF3cSTNg6gY/+6iwLK/zs3bMg+GeJrcI65vXfs95Shxlb2Rd5GRT2/2yBmR6Zkf5QwMJuptUHWtM26WY7/xlkEKGFYDZVqOSylusiOzSALa815zC6dCiHoJNLBEKMlaZZQOk57/+OYoU5zzTaEgLhyvNFHSyAlyLQ3SGFtVHAaJZHSmmSPyJowCOB+92Gkk6SWVMsk6FbU8QJWFtlhzV/W/gZ7WzUlS/AKgN0th9/cq20ToFkW7X9c+rtYavufmuieqFhXgaMD8AGsoN9QC/HzNC9D1nydPfFYEUr9BHVy2nF5gM58Y59r2rT8p5LPARIkUp8g+5DLhyW0tdZFZ1305o4AHCayZnp5rjcU2Xi/c1Qf/djBGakmijlMs4aMzKJYD0c4Q8jdI7sNyd876K2wRD+L6KeD2QB3PtCS4P7BWAl5gh5CJ6ZBrwcaKXZqcSjEwm52MqVCgYZdapAaNYUy/QndttjLOG0wxxwuX1hIhMjPnIKZR1kwnqD5EqlHpilrnojRZvjVGN4zEKmilS8rNstt4HHs/D849W+Q6LRVWiWMs0cT2IugrX+Skxd8En7Gq52UEmuVBrSTpN+UpIu20NsVb9lsvuYh3XO441606tOEY2eKcZJdTtqrOTNqbbTk0zVn1yhbOCvmfctBNDhTwaC5QMi0P9wjU5XI9SBtkdQLizc5oqpoiHeqgb8+aJHVLcbgIJ/KLZKtRWFDfzRNM02Csx4etUUapVd2NA/L0oMs/O5T9sVj9FBJ7q99GWr3PVmxJb36mHZLXC4k1gGN9swE0LtzYsUdT5tUo9ri/hS3W/SM+F1p4Kh4QIgRcG3ciIHGN44bnDh3HDCz0fDnzKYw0bclMxZPctEyJ5gEOPF6OAkjD9dEaRGq/tEPf1k9Aub+v2dEjnfrYWAm4E5Zfhs2Xh0CT0k+SzhgKd0K/46ChJ20G5+blwpIvahvTVS68+aVIX6CwXs4tcVx6FnmVsMOOkIasfaqQLZYbNBkuLoZnQAq4j8yRekrQ=='
];
const airichUuid = () => (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    }));
const buildAiRichHtml = (html, opts = {}) => ({
    messageContextInfo: {
        deviceListMetadata: {},
        deviceListMetadataVersion: 2,
        botMetadata: {
            messageDisclaimerText: opts.disclaimer || '',
            botResponseId: opts.botResponseId || airichUuid(),
            verificationMetadata: {
                proofs: [{ version: 1, useCase: 1, signature: AIRICH_SIGNATURE, certificateChain: AIRICH_CERT_CHAIN }]
            }
        }
    },
    botForwardedMessage: {
        message: {
            richResponseMessage: {
                messageType: 1,
                submessages: [{ messageType: 2, messageText: opts.text || '' }],
                unifiedResponse: {
                    data: Buffer.from(JSON.stringify({
                        response_id: opts.responseId || airichUuid(),
                        sections: [{
                            view_model: {
                                primitive: {
                                    __typename: 'GenAIaeacdsnwHtmlPrimitive',
                                    payload: String(html),
                                    trusted_sources: opts.trustedSources || ['nixel.dev']
                                },
                                __typename: 'GenAISingleLayoutViewModel'
                            }
                        }]
                    })).toString('base64')
                },
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedAiBotMessageInfo: { botJid: opts.botJid || '867051314767696@bot' },
                    forwardOrigin: 4
                }
            }
        }
    }
});
exports.buildAiRichHtml = buildAiRichHtml;
const sendAiRichHtml = async (sock, jid, html, opts = {}) =>
    sock.relayMessage(jid, buildAiRichHtml(html, opts), {});
exports.sendAiRichHtml = sendAiRichHtml;

const buildSideButtons = (text, buttons = [], footer = '', opts = {}) => ({
    interactiveMessage: {
        body: { text },
        footer: { text: footer || '' },
        header: {
            title: opts.title || '',
            subtitle: opts.subtitle || footer || '',
            hasMediaAttachment: true,
            locationMessage: {
                ...(opts.jpegThumbnail ? { jpegThumbnail: opts.jpegThumbnail } : {}),
                address: footer || ''
            }
        },
        nativeFlowMessage: {
            messageParamsJson: JSON.stringify({
                limited_time_offer: {
                    text: footer || 'ScrLxrd-MD',
                    url: 'lah',
                    copy_code: String(footer || 'scrlxrd').slice(0, 10),
                    expiration_time: Date.now() + 86400000
                }
            }),
            buttons: [
                { name: '', buttonParamsJson: '{}' },
                ...buttons.map(b => b.sections
                    ? { name: 'single_select', buttonParamsJson: JSON.stringify({ title: b.text, sections: b.sections, icon: 'PROMOTION' }) }
                    : { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: b.text, id: b.id || b.text, icon: 'PROMOTION' }) })
            ]
        },
        ...(opts.quoted ? { contextInfo: { stanzaId: opts.quoted.key?.id, participant: opts.quoted.key?.participant || opts.quoted.key?.remoteJid, quotedMessage: opts.quoted.message } } : {})
    }
});
exports.buildSideButtons = buildSideButtons;
const sendSideButtons = async (sock, jid, text, buttons, footer, opts = {}) => {
    const content = buildSideButtons(text, buttons, footer, opts);
    if (opts.image && messages_1.prepareWAMessageMedia) {
        const media = await messages_1.prepareWAMessageMedia({ image: opts.image }, { upload: sock.waUploadToServer });
        delete content.interactiveMessage.header.locationMessage;
        Object.assign(content.interactiveMessage.header, media);
    }
    if (messages_1.generateWAMessageFromContent && sock.relayMessage) {
        const msg = messages_1.generateWAMessageFromContent(jid, content, { messageId: generics_1.generateMessageIDV2 ? generics_1.generateMessageIDV2(sock.user?.id) : undefined, userJid: sock.user?.id });
        await sock.relayMessage(jid, msg.message, { messageId: msg.key.id, additionalNodes: [{ tag: 'biz', attrs: {}, content: [{ tag: 'interactive', attrs: { type: 'native_flow', v: '1' }, content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }] }] }] });
        return msg;
    }
    return sock.relayMessage(jid, content, {});
};
exports.sendSideButtons = sendSideButtons;
