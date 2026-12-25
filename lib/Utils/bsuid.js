'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.BSUID_PATTERN = void 0;
exports.bsuidToWhatsAppId = exports.formatBSUID = exports.tryParseBSUID = exports.parseBSUID = exports.isParentBSUID = exports.isBSUID = void 0;
const boom_1 = require('@hapi/boom');
exports.BSUID_PATTERN = /^([A-Z]{2})\.(ENT\.)?([A-Za-z0-9]{1,128})$/;
const normalizeBsuidInput = (value) => {
    if (typeof value !== 'string') {
        return '';
    }
    const trimmed = value.trim();
    return trimmed.startsWith('whatsapp:') ? trimmed.slice('whatsapp:'.length) : trimmed;
};
const tryParseBSUID = (value) => {
    const normalized = normalizeBsuidInput(value);
    const match = exports.BSUID_PATTERN.exec(normalized);
    if (!match) {
        return null;
    }
    return {
        country: match[1],
        isParent: !!match[2],
        id: match[3],
        raw: `${match[1]}.${match[2] || ''}${match[3]}`
    };
};
exports.tryParseBSUID = tryParseBSUID;
const parseBSUID = (value) => {
    const parsed = tryParseBSUID(value);
    if (!parsed) {
        throw new boom_1.Boom('Invalid BSUID: expected format CC.<id> or CC.ENT.<id> with a 2-letter country code and 1-128 alphanumeric characters', { statusCode: 400 });
    }
    return parsed;
};
exports.parseBSUID = parseBSUID;
const isBSUID = (value) => tryParseBSUID(value) !== null;
exports.isBSUID = isBSUID;
const isParentBSUID = (value) => {
    const parsed = tryParseBSUID(value);
    return !!parsed && parsed.isParent;
};
exports.isParentBSUID = isParentBSUID;
const formatBSUID = (country, id, isParent = false) => {
    const candidate = `${country}.${isParent ? 'ENT.' : ''}${id}`;
    return parseBSUID(candidate).raw;
};
exports.formatBSUID = formatBSUID;
const bsuidToWhatsAppId = (value) => `whatsapp:${parseBSUID(value).raw}`;
exports.bsuidToWhatsAppId = bsuidToWhatsAppId;
