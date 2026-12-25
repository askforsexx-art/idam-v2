'use strict';
// Ported from xbaileys messages/media-variants (MIT) — ESM->CJS transpile for IDAM's CommonJS build (batch J-11).
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMediaVariant = exports.getMediaVariants = void 0;
const index_js_1 = require("../../WAProto/index");
const build_js_1 = require("./messages");
const VARIANT_ASSOCIATIONS = new Set([
    index_js_1.proto.MessageAssociation.AssociationType.HD_IMAGE_DUAL_UPLOAD,
    index_js_1.proto.MessageAssociation.AssociationType.HD_VIDEO_DUAL_UPLOAD,
    index_js_1.proto.MessageAssociation.AssociationType.HEVC_VIDEO_DUAL_UPLOAD,
    index_js_1.proto.MessageAssociation.AssociationType.MOTION_PHOTO
]);
const QUALITY_RANK = {
    original: 5,
    hd: 4,
    hevc: 3,
    motion: 2,
    sd: 1
};
const contentOf = message => (0, build_js_1.normalizeMessageContent)(message?.message);
const mediaOf = message => {
    const content = contentOf(message);
    if (!content) {
        return null;
    }
    if (content.imageMessage) {
        return { kind: 'image', media: content.imageMessage };
    }
    if (content.videoMessage) {
        return { kind: 'video', media: content.videoMessage };
    }
    return null;
};
const associationOf = message => contentOf(message)?.messageContextInfo?.messageAssociation;
const groupIdOf = key => {
    if (!key?.id) {
        return undefined;
    }
    return `${key.remoteJid ?? ''}|${key.id}`;
};
const qualityOf = (message, association) => {
    const media = mediaOf(message);
    if (!media) {
        return undefined;
    }
    const paired = media.media.contextInfo?.pairedMediaType;
    switch (paired) {
        case index_js_1.proto.ContextInfo.PairedMediaType.SD_VIDEO_PARENT:
        case index_js_1.proto.ContextInfo.PairedMediaType.SD_IMAGE_PARENT:
            return 'sd';
        case index_js_1.proto.ContextInfo.PairedMediaType.HD_VIDEO_CHILD:
        case index_js_1.proto.ContextInfo.PairedMediaType.HD_IMAGE_CHILD:
            return 'hd';
        case index_js_1.proto.ContextInfo.PairedMediaType.HEVC_VIDEO_PARENT:
        case index_js_1.proto.ContextInfo.PairedMediaType.HEVC_VIDEO_CHILD:
            return 'hevc';
        case index_js_1.proto.ContextInfo.PairedMediaType.MOTION_PHOTO_PARENT:
        case index_js_1.proto.ContextInfo.PairedMediaType.MOTION_PHOTO_CHILD:
            return 'motion';
        default:
            break;
    }
    switch (association?.associationType) {
        case index_js_1.proto.MessageAssociation.AssociationType.HD_IMAGE_DUAL_UPLOAD:
        case index_js_1.proto.MessageAssociation.AssociationType.HD_VIDEO_DUAL_UPLOAD:
            return 'hd';
        case index_js_1.proto.MessageAssociation.AssociationType.HEVC_VIDEO_DUAL_UPLOAD:
            return 'hevc';
        case index_js_1.proto.MessageAssociation.AssociationType.MOTION_PHOTO:
            return 'motion';
        default:
            return 'sd';
    }
};
const asList = messages => {
    if (!messages) {
        return [];
    }
    if (Array.isArray(messages)) {
        return messages;
    }
    if (messages instanceof Map) {
        return [...messages.values()];
    }
    return Object.values(messages);
};
const bestOf = variants => variants.reduce((best, variant) => {
    if (!best) {
        return variant;
    }
    return QUALITY_RANK[variant.quality] > QUALITY_RANK[best.quality] ? variant : best;
}, null);
const getMediaVariants = messages => {
    const groups = new Map();
    for (const message of asList(messages)) {
        const media = mediaOf(message);
        if (!media) {
            continue;
        }
        const association = associationOf(message);
        const child = association?.parentMessageKey && VARIANT_ASSOCIATIONS.has(association.associationType);
        const id = child ? groupIdOf(association.parentMessageKey) : groupIdOf(message.key);
        if (!id) {
            continue;
        }
        const group = groups.get(id) ?? { parent: undefined, variants: [] };
        const variant = {
            message,
            quality: qualityOf(message, association),
            kind: media.kind,
            associationType: association?.associationType
        };
        if (child) {
            group.variants.push(variant);
        }
        else {
            group.parent = message;
            group.variants.unshift(variant);
        }
        groups.set(id, group);
    }
    return [...groups.values()]
        .filter(group => group.variants.length > 1 || !group.parent)
        .map(group => ({ ...group, best: bestOf(group.variants) }));
};
exports.getMediaVariants = getMediaVariants;
const getMediaVariant = (message, messages, { quality = 'best' } = {}) => {
    const id = groupIdOf(message?.key);
    if (!id) {
        return message;
    }
    const group = (0, exports.getMediaVariants)(messages).find(entry => {
        if (groupIdOf(entry.parent?.key) === id) {
            return true;
        }
        return entry.variants.some(variant => groupIdOf(variant.message.key) === id);
    });
    if (!group) {
        return message;
    }
    if (quality === 'best') {
        return group.best?.message ?? message;
    }
    const variant = group.variants.find(entry => entry.quality === quality);
    return variant?.message ?? group.best?.message ?? message;
};
exports.getMediaVariant = getMediaVariant;
