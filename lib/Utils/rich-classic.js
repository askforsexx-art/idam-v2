"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
 
const { generateWAMessageFromContent } = require('./messages');

 
function normalizeUserJid(source) {
    if (!source) return undefined;
    if (typeof source === 'string') return source;
    

    if (source.user?.id) return source.user.id;
    

    if (source.id) return source.id;
    return undefined;
}

 
function buildButtonsMessage({ text, footer, buttons = [], locationMessage }) {
    if (!text) throw new Error('buildButtonsMessage: text is required');
    if (!buttons.length) throw new Error('buildButtonsMessage: minimal 1 tombol');
    if (buttons.length > 3) throw new Error('buildButtonsMessage: maksimal 3 tombol');
    const content = {
        buttonsMessage: {
            buttons: buttons.map((b) => ({
                buttonId: b.buttonId,
                buttonText: { displayText: b.buttonText },
                type: 1,
            })),
            contentText: text,
            headerType: locationMessage ? 6 : 1,
        },
    };
    if (footer) content.buttonsMessage.footerText = footer;
    if (locationMessage) content.buttonsMessage.locationMessage = locationMessage;
    return content;
}

 
function buildListMessage({ title, description, buttonText, sections = [] }) {
    if (!title) throw new Error('buildListMessage: title is required');
    if (!buttonText) throw new Error('buildListMessage: buttonText is required');
    if (!sections.length) throw new Error('buildListMessage: minimal 1 section');
    return {
        listMessage: {
            title,
            description: description || '',
            buttonText,
            listType: 2,
            sections: sections.map((s) => ({
                title: s.title,
                rows: s.rows.map((r) => ({
                    title: r.title,
                    description: r.description || '',
                    rowId: r.rowId,
                })),
            })),
        },
    };
}

 
async function sendClassicMessage(sock, jid, content, options = {}) {
    const userJid = normalizeUserJid(options.userJid ?? sock);
    const msg = await generateWAMessageFromContent(jid, content, { userJid });
    await sock.relayMessage(jid, msg.message, { messageId: msg.key.id });
    return { messageId: msg.key.id, message: msg.message };
}
exports.normalizeUserJid = normalizeUserJid;
exports.buildButtonsMessage = buildButtonsMessage;
exports.buildListMessage = buildListMessage;
exports.sendClassicMessage = sendClassicMessage;
