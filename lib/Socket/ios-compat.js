"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachIOSCompat = exports.createSendInteractive = exports.formatInteractiveAsText = exports.isIOSDevice = exports.getPairedPlatform = exports.IOS_PLATFORMS = void 0;
/*
 * iOS interactive compatibility - clean-room implementation for IDAM Baileys (MIT).
 * Interactive buttons often fail to render when the bot account itself is paired
 * from an iPhone (platform ios/smbi). When the paired primary device is iOS,
 * sendInteractive falls back to a readable plain-text menu listing every action.
 */
const IOS_PLATFORMS = Object.freeze(['ios', 'smbi', 'iphone', 'ipad']);
exports.IOS_PLATFORMS = IOS_PLATFORMS;

const getPairedPlatform = (creds) => {
    const raw = creds?.platform;
    if (typeof raw !== 'string' || !raw.trim()) return '';
    return raw.trim().toLowerCase();
};
exports.getPairedPlatform = getPairedPlatform;

const isIOSDevice = (creds) => {
    const platform = getPairedPlatform(creds);
    if (!platform) return false;
    return IOS_PLATFORMS.some((p) => platform === p || platform.includes(p));
};
exports.isIOSDevice = isIOSDevice;

const buttonLabel = (btn, index) => {
    let label = btn.text || btn.displayText || btn.name || `Option ${index + 1}`;
    let extra = '';
    let params = {};
    if (typeof btn.buttonParamsJson === 'string') {
        try { params = JSON.parse(btn.buttonParamsJson); } catch { }
    }
    const url = btn.url || params.url;
    const copy = btn.copyCode || btn.copy || params.copy_code;
    const phone = btn.phoneNumber || params.phone_number;
    if (url) extra = ` (${url})`;
    else if (copy) extra = ` (copy: ${copy})`;
    else if (phone) extra = ` (${phone})`;
    return `${index + 1}. ${label}${extra}`;
};

const formatInteractiveAsText = (content = {}) => {
    const lines = [];
    const title = content.title || content.header?.title || content.header?.text;
    const subtitle = content.subtitle || content.header?.subtitle;
    const body = content.text || content.body?.text || content.body || '';
    const footer = content.footer?.text || content.footer;
    if (title) lines.push(String(title));
    if (subtitle) lines.push(String(subtitle));
    if (body) lines.push(String(body));
    const buttons = [...(Array.isArray(content.buttons) ? content.buttons : []), ...(Array.isArray(content.interactiveButtons) ? content.interactiveButtons : [])];
    // nativeFlowMessage buttons carry params inside buttonParamsJson
    const flowButtons = content.interactiveMessage?.nativeFlowMessage?.buttons;
    if (Array.isArray(flowButtons)) buttons.push(...flowButtons);
    if (buttons.length) {
        lines.push('');
        lines.push('- options -');
        buttons.forEach((btn, i) => lines.push(buttonLabel(btn, i)));
    }
    if (footer) {
        lines.push('');
        lines.push(String(footer));
    }
    return lines.join('\n');
};
exports.formatInteractiveAsText = formatInteractiveAsText;

const isInteractiveContent = (content) =>
    !!content && typeof content === 'object' &&
    ('interactiveButtons' in content || 'buttons' in content || 'interactiveMessage' in content || 'header' in content);

const createSendInteractive = ({ sendMessage, getCreds, logger }) => async (jid, content, options = {}) => {
    if (typeof sendMessage !== 'function') throw new Error('createSendInteractive requires a sendMessage function');
    const creds = typeof getCreds === 'function' ? getCreds() : getCreds;
    if (isIOSDevice(creds) && isInteractiveContent(content)) {
        logger?.debug?.({ jid }, 'sendInteractive: iOS paired device detected, falling back to text menu');
        const text = formatInteractiveAsText(content.interactiveMessage ? { ...content.interactiveMessage, text: content.text } : content);
        return sendMessage(jid, { text }, options);
    }
    return sendMessage(jid, content, options);
};
exports.createSendInteractive = createSendInteractive;

const attachIOSCompat = (sock) => {
    try {
        sock.sendInteractive = createSendInteractive({
            sendMessage: (jid, content, options) => sock.sendMessage(jid, content, options),
            getCreds: () => sock.authState?.creds,
            logger: sock.logger
        });
    } catch { }
    return sock;
};
exports.attachIOSCompat = attachIOSCompat;
