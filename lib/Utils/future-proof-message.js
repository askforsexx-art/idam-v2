"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isViewOnceContent = exports.getFutureProofMessage = void 0;

const getFutureProofMessage = (message) => {
    return (message?.ephemeralMessage ||
        message?.viewOnceMessage ||
        message?.documentWithCaptionMessage ||
        message?.viewOnceMessageV2 ||
        message?.viewOnceMessageV2Extension ||
        message?.editedMessage ||
        message?.groupMentionedMessage ||
        message?.botInvokeMessage ||
        message?.lottieStickerMessage ||
        message?.associatedChildMessage ||
        message?.pollCreationOptionImageMessage ||
        message?.pollCreationMessageV4 ||
        message?.groupStatusMessage ||
        message?.groupStatusMessageV2 ||
        message?.limitSharingMessage ||
        message?.questionMessage ||
        message?.botForwardedMessage ||
        message?.questionReplyMessage ||
        message?.newsletterAdminProfileMessage ||
        message?.spoilerMessage ||
        message?.newsletterAdminProfileStatusMessage ||
        message?.newsletterScheduledMessage ||
        message?.acp2SettingMessage ||
        message?.audioStickerMessage ||
        message?.botGroupParticipantMessage ||
        message?.audioStickerPackMessage);
};
exports.getFutureProofMessage = getFutureProofMessage;

const isViewOnceContent = (message) => {
    if (!message) return false;
    if (message.viewOnceMessage || message.viewOnceMessageV2 || message.viewOnceMessageV2Extension) return true;
    if (message.imageMessage?.viewOnce || message.videoMessage?.viewOnce || message.audioMessage?.viewOnce) return true;
    return isViewOnceContent(getFutureProofMessage(message)?.message || message.deviceSentMessage?.message);
};
exports.isViewOnceContent = isViewOnceContent;
