"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
 
const { generateWAMessageFromContent } = require('./messages');

 
function buildNativeFlowButton(btn = {}) {
    if (btn.type === 'raw') {
        if (!btn.name) throw new Error('buildNativeFlowButton: raw butuh "name"');
        return {
            name: btn.name,
            buttonParamsJson: typeof btn.buttonParamsJson === 'string'
                ? btn.buttonParamsJson
                : JSON.stringify(btn.buttonParamsJson ?? {})
        };
    }
    const type = btn.type || 'quick_reply';
    switch (type) {
        case 'quick_reply':
            return {
                name: 'quick_reply',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.displayText,
                    id: btn.id
                })
            };
        case 'cta_url':
            return {
                name: 'cta_url',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.displayText,
                    url: btn.url,
                    merchant_url: btn.merchantUrl || btn.url
                })
            };
        case 'cta_call':
            return {
                name: 'cta_call',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.displayText,
                    phone_number: btn.phoneNumber
                })
            };
        case 'cta_copy':
            return {
                name: 'cta_copy',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.displayText,
                    copy_code: btn.copyCode
                })
            };
        case 'cta_reminder':
            return {
                name: 'cta_reminder',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.displayText
                })
            };
        case 'single_select':
            return {
                name: 'single_select',
                buttonParamsJson: JSON.stringify({
                    title: btn.title,
                    sections: (btn.sections || []).map((s) => ({
                        title: s.title,
                        rows: (s.rows || []).map((r) => ({
                            header: r.header,
                            title: r.title,
                            description: r.description,
                            id: r.id
                        }))
                    }))
                })
            };
        default:
            throw new Error(`buildNativeFlowButton: tipe tombol tidak dikenal "${type}"`);
    }
}

const buildHeader = (header) => {
    if (!header) return undefined;
    const h = { title: header.title, subtitle: header.subtitle, hasMediaAttachment: !!header.mediaKind };
    if (header.mediaKind === 'image' && header.imageMessage) h.imageMessage = header.imageMessage;
    if (header.mediaKind === 'video' && header.videoMessage) h.videoMessage = header.videoMessage;
    if (header.mediaKind === 'document' && header.documentMessage) h.documentMessage = header.documentMessage;
    if (header.mediaKind === 'thumbnail' && header.jpegThumbnail) h.jpegThumbnail = header.jpegThumbnail;
    return h;
};

 
function buildInteractiveCard({ text, footer, header, buttons = [] } = {}) {
    const im = {};
    const h = buildHeader(header);
    if (h) im.header = h;
    if (text) im.body = { text };
    if (footer) im.footer = { text: footer };
    if (buttons.length) {
        im.nativeFlowMessage = {
            buttons: buttons.map(buildNativeFlowButton),
            messageVersion: 1
        };
    }
    return im;
}

 
function buildInteractiveMessage(options = {}) {
    return { interactiveMessage: buildInteractiveCard(options) };
}

 
function buildCarouselMessage({ text, footer, cards = [] } = {}) {
    if (!cards.length) throw new Error('buildCarouselMessage: minimal 1 kartu');
    return {
        interactiveMessage: {
            ...(text ? { body: { text } } : {}),
            ...(footer ? { footer: { text: footer } } : {}),
            carouselMessage: {
                cards: cards.map((c) => buildInteractiveCard(c)),
                messageVersion: 1,
                carouselCardType: 1 

            }
        }
    };
}

 
async function sendInteractiveMessage(sock, jid, options = {}) {
    const content = buildInteractiveMessage(options);
    const msg = await generateWAMessageFromContent(jid, content, { userJid: sock.user?.id });
    await sock.relayMessage(jid, msg.message, { messageId: msg.key.id });
    return msg;
}

 
async function sendCarouselMessage(sock, jid, options = {}) {
    const content = buildCarouselMessage(options);
    const msg = await generateWAMessageFromContent(jid, content, { userJid: sock.user?.id });
    await sock.relayMessage(jid, msg.message, { messageId: msg.key.id });
    return msg;
}
exports.buildNativeFlowButton = buildNativeFlowButton;
exports.buildInteractiveCard = buildInteractiveCard;
exports.buildInteractiveMessage = buildInteractiveMessage;
exports.buildCarouselMessage = buildCarouselMessage;
exports.sendInteractiveMessage = sendInteractiveMessage;
exports.sendCarouselMessage = sendCarouselMessage;
