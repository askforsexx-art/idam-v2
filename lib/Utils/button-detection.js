"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { normalizeMessageContent } = require('./messages');

const lazyFlowMaps = () => {
    const { FLOW_NAME, ORDER_RESPONSE_NAME } = require('../WABinary/generic-utils');
    return { FLOW_NAME: FLOW_NAME || {}, ORDER_RESPONSE_NAME: ORDER_RESPONSE_NAME || {} };
};
const contentOf = (message) => {
    if (!message || typeof message !== 'object') return message;
    const looksLikeInfo = 'key' in message || 'messageTimestamp' in message;
    const input = looksLikeInfo && message.message ? message.message : message;
    return normalizeMessageContent(input) || input;
};
const buttonNamesOf = (content) => {
    const legacy = (content?.buttonsMessage?.buttons || []).map(b => b?.nativeFlowInfo?.name?.toLowerCase()).filter(Boolean);
    const flow = (content?.interactiveMessage?.nativeFlowMessage?.buttons || []).map(b => b?.name?.toLowerCase()).filter(Boolean);
    return { legacy, flow, all: [...legacy, ...flow] };
};
const getButtonType = (message) => {
    const content = contentOf(message);
    if (!content || typeof content !== 'object') return null;
    const { legacy, flow, all } = buttonNamesOf(content);
    if (all.includes('payment_key_info')) return 'payment_key_info';
    if (content.productMessage) return 'catalog_message';
    if (content.orderMessage) return 'order_message';
    if (content.listMessage) return 'list';
    if (content.buttonsMessage) return legacy.length ? (specialFlowName(legacy) || 'buttons') : 'buttons';
    if (!content.interactiveMessage?.nativeFlowMessage) return null;
    return specialFlowName(flow) || 'interactive';
};
const specialFlowName = (names) => {
    const { FLOW_NAME, ORDER_RESPONSE_NAME } = lazyFlowMaps();
    return names.find(n => ORDER_RESPONSE_NAME[n] || FLOW_NAME[n]) || null;
};
const getButtonTypeDetails = (message) => {
    const content = contentOf(message);
    const type = getButtonType(message);
    const { legacy, flow, all } = buttonNamesOf(content || {});
    const { FLOW_NAME, ORDER_RESPONSE_NAME } = lazyFlowMaps();
    const special = all.find(n => ORDER_RESPONSE_NAME[n] || FLOW_NAME[n]) || null;
    const category = content?.interactiveMessage?.nativeFlowMessage ? 'native_flow'
        : content?.listMessage ? 'list'
        : content?.buttonsMessage ? 'buttons'
        : content?.productMessage ? 'catalog'
        : content?.orderMessage ? 'order'
        : null;
    return {
        type,
        category,
        flowName: special ? (ORDER_RESPONSE_NAME[special] || FLOW_NAME[special] || special) : null,
        firstButtonName: all[0] || null,
        names: all,
        legacyNames: legacy,
        flowNames: flow
    };
};
const getButtonArgs = (input) => {
    const type = typeof input === 'string' ? input : getButtonType(input);
    if (!type) return [];
    const { getAdditionalNode } = require('../WABinary/generic-utils');
    return getAdditionalNode(type);
};
const NATIVE_FLOW_BUTTON_MAP = Object.freeze({
    quick_reply: { required: ['display_text', 'id'] },
    single_select: { required: ['title', 'sections'] },
    cta_url: { required: ['display_text', 'url'] },
    cta_copy: { required: ['display_text', 'copy_code'] },
    cta_call: { required: ['display_text', 'phone_number'] },
    cta_catalog: { required: [] },
    send_location: { required: [] },
    review_and_pay: { required: [] },
    payment_info: { required: [] },
    payment_key_info: { required: [] },
    mpm: { required: [] },
    wa_payment_transaction_details: { required: [] },
    automated_greeting_message_view_catalog: { required: [] },
    galaxy_message: { required: [] },
    call_permission_request: { required: [] },
    address_message: { required: [] },
    open_webview: { required: [] },
    cta_reminder: { required: ['display_text'] },
    cta_cancel_reminder: { required: [] }
});
const stringifyParams = (params) => {
    if (params === undefined || params === null) return '{}';
    return typeof params === 'string' ? params : JSON.stringify(params);
};
const normalizeOneButton = (b) => {
    if (!b || typeof b !== 'object') return null;
    if (b.name && b.nativeFlowInfo) {
        return { name: b.name, buttonParamsJson: stringifyParams(b.nativeFlowInfo.paramsJson ?? b.nativeFlowInfo.buttonParamsJson ?? b.params ?? {}) };
    }
    if (b.name && (b.buttonParamsJson !== undefined || b.paramsJson !== undefined || b.params !== undefined)) {
        return { name: b.name, buttonParamsJson: stringifyParams(b.buttonParamsJson ?? b.paramsJson ?? b.params) };
    }
    if (b.name && !b.buttonId && !b.buttonText && b.id === undefined && b.text === undefined) {
        return { name: b.name, buttonParamsJson: stringifyParams(b.params ?? {}) };
    }
    if (b.buttonId !== undefined || b.buttonText) {
        return {
            name: 'quick_reply',
            buttonParamsJson: JSON.stringify({ display_text: b.buttonText?.displayText || b.text || '', id: b.buttonId || '' })
        };
    }
    if (b.sections) {
        return {
            name: 'single_select',
            buttonParamsJson: JSON.stringify({ title: b.title || b.text || '', sections: b.sections })
        };
    }
    if (b.url) {
        return {
            name: 'cta_url',
            buttonParamsJson: JSON.stringify({ display_text: b.text || b.display_text || b.displayText || '', url: b.url, ...(b.merchant_url ? { merchant_url: b.merchant_url } : {}) })
        };
    }
    const copyCode = b.copy_code ?? b.copy ?? b.copyCode;
    if (copyCode !== undefined) {
        return {
            name: 'cta_copy',
            buttonParamsJson: JSON.stringify({ display_text: b.text || b.display_text || b.displayText || '', copy_code: copyCode })
        };
    }
    const phone = b.phone_number ?? b.phoneNumber ?? b.call;
    if (phone !== undefined) {
        return {
            name: 'cta_call',
            buttonParamsJson: JSON.stringify({ display_text: b.text || b.display_text || b.displayText || '', phone_number: String(phone) })
        };
    }
    if (b.id !== undefined || b.text !== undefined || b.display_text !== undefined || b.displayText !== undefined) {
        return {
            name: 'quick_reply',
            buttonParamsJson: JSON.stringify({ display_text: b.text || b.display_text || b.displayText || '', id: b.id || '' })
        };
    }
    if (b.name) return { name: b.name, buttonParamsJson: stringifyParams(b.params ?? {}) };
    return null;
};
const buildInteractiveButtons = (rawButtons) => {
    if (!Array.isArray(rawButtons)) return [];
    return rawButtons.map(normalizeOneButton).filter(Boolean);
};
const validateInteractiveButtons = (rawButtons) => {
    const errors = [], warnings = [];
    const buttons = buildInteractiveButtons(rawButtons);
    if (!buttons.length) errors.push('buttons array is empty or invalid');
    for (const btn of buttons) {
        let parsed = null;
        try { parsed = JSON.parse(btn.buttonParamsJson); }
        catch { errors.push(`${btn.name}: buttonParamsJson is not valid JSON`); continue; }
        const spec = NATIVE_FLOW_BUTTON_MAP[btn.name];
        if (!spec) { warnings.push(`unknown button name: ${btn.name}`); continue; }
        for (const key of spec.required) {
            if (parsed?.[key] === undefined || parsed?.[key] === '') errors.push(`${btn.name}: missing ${key}`);
        }
    }
    return { valid: errors.length === 0, errors, warnings, buttons };
};
const convertToInteractiveMessage = (content = {}) => {
    if (!content || typeof content !== 'object') return content;
    if (content.interactiveMessage) return content;
    const buttons = buildInteractiveButtons(content.interactiveButtons || content.buttons);
    if (!buttons.length) return content;
    const { interactiveButtons: _ib, buttons: _b, text, caption, title, subtitle, footer, header, image, video, gifPlayback, document: _doc, media, ...rest } = content;
    const bodyText = text || caption || '';
    const headerObj = { ...(typeof header === 'object' && header ? header : {}) };
    if (typeof header === 'string' && header) headerObj.title = header;
    if (title && bodyText && !headerObj.title) headerObj.title = title;
    if (subtitle && !headerObj.subtitle) headerObj.subtitle = subtitle;
    const mediaInput = image || video;
    if (mediaInput) {
        headerObj.hasMediaAttachment = true;
        if (image) headerObj.imageMessage = image;
        else headerObj.videoMessage = video;
        if (gifPlayback) headerObj.gifPlayback = true;
    } else if (media) {
        headerObj.hasMediaAttachment = true;
        Object.assign(headerObj, media);
    }
    const interactiveMessage = {
        ...(bodyText ? { body: { text: bodyText } } : {}),
        ...(footer ? { footer: { text: footer } } : {}),
        ...(Object.keys(headerObj).length ? { header: headerObj } : {}),
        nativeFlowMessage: { buttons }
    };
    return { ...rest, interactiveMessage };
};
const needsNativeFlowButtons = (buttons) => {
    if (!Array.isArray(buttons)) return false;
    return buttons.some(b => b && typeof b === 'object' && (
        (b.name && b.buttonParamsJson !== undefined) ||
        b.url !== undefined || b.copy !== undefined || b.copy_code !== undefined || b.copyCode !== undefined ||
        b.call !== undefined || b.phone_number !== undefined || b.phoneNumber !== undefined ||
        b.sections !== undefined
    ));
};

exports.getButtonType = getButtonType;
exports.getButtonTypeDetails = getButtonTypeDetails;
exports.getButtonArgs = getButtonArgs;
exports.NATIVE_FLOW_BUTTON_MAP = NATIVE_FLOW_BUTTON_MAP;
exports.buildInteractiveButtons = buildInteractiveButtons;
exports.validateInteractiveButtons = validateInteractiveButtons;
exports.convertToInteractiveMessage = convertToInteractiveMessage;
exports.needsNativeFlowButtons = needsNativeFlowButtons;
