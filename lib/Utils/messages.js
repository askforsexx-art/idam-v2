"use strict"; 
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertMediaContent = exports.downloadMediaMessage = exports.aggregateMessageKeysNotFromMe = exports.getAggregateVotesInPollMessage = exports.updateMessageWithPollUpdate = exports.updateMessageWithReaction = exports.updateMessageWithReceipt = exports.getDevice = exports.extractMessageContent = exports.normalizeMessageContent = exports.getContentType = exports.generateWAMessage = exports.generateWAMessageFromContent = exports.generateWAMessageContent = exports.generateForwardMessageContent = exports.prepareDisappearingMessageSettingContent = exports.prepareWAMessageMedia = exports.generateLinkPreviewIfRequired = exports.extractUrlFromText = void 0;
const boom_1 = require("@hapi/boom");
const axios_1 = __importDefault(require("axios"));
const crypto_1 = require("crypto");
const fs_1 = require("fs");
const WAProto_1 = require("../../WAProto");
const Defaults_1 = require("../Defaults");
const Types_1 = require("../Types");
const WABinary_1 = require("../WABinary");
const crypto_2 = require("./crypto");
const generics_1 = require("./generics");
const messages_media_1 = require("./messages-media");
const { randomUUID } = require("crypto");
const { extractIE, waitAllPromises, tokenizer, toTableMetadata, newLayout, normalizeRichInlineEntities, normalizeRichImageV2, makeRichHScrollPrimitive, makeRichFooterPrimitive } = require("./rich-message");


const loadFflate = () => {
    try {
        return require("fflate");
    }
    catch (err) {
        throw new boom_1.Boom('stickerPack membutuhkan paket "fflate" (npm i fflate)', { statusCode: 500, data: err });
    }
};
const loadJimp = () => {
    try {
        const mod = require("jimp");
        return mod.Jimp || mod.default || mod;
    }
    catch (err) {
        throw new boom_1.Boom('thumbnail lokasi membutuhkan paket "jimp" (npm i jimp)', { statusCode: 500, data: err });
    }
};
const MIMETYPE_MAP = {
    image: 'image/jpeg',
    video: 'video/mp4',
    document: 'application/pdf',
    audio: 'audio/ogg; codecs=opus',
    sticker: 'image/webp',
    'product-catalog-image': 'image/jpeg',
};
const MessageTypeProto = {
    'image': Types_1.WAProto.Message.ImageMessage,
    'video': Types_1.WAProto.Message.VideoMessage,
    'audio': Types_1.WAProto.Message.AudioMessage,
    'sticker': Types_1.WAProto.Message.StickerMessage,
    'document': Types_1.WAProto.Message.DocumentMessage,
};
const ButtonType = WAProto_1.proto.Message.ButtonsMessage.HeaderType;
 
const extractUrlFromText = (text) => { var _a; return (_a = text.match(Defaults_1.URL_REGEX)) === null || _a === void 0 ? void 0 : _a[0]; };
exports.extractUrlFromText = extractUrlFromText;
const generateLinkPreviewIfRequired = async (text, getUrlInfo, logger) => {
    const url = (0, exports.extractUrlFromText)(text);
    if (!!getUrlInfo && url) {
        try {
            const urlInfo = await getUrlInfo(url);
            return urlInfo;
        }
        catch (error) { 

            logger === null || logger === void 0 ? void 0 : logger.warn({ trace: error.stack }, 'url generation failed');
        }
    }
};
exports.generateLinkPreviewIfRequired = generateLinkPreviewIfRequired;
const assertColor = async (color) => {
    let assertedColor;
    if (typeof color === 'number') {
        assertedColor = color > 0 ? color : 0xffffffff + Number(color) + 1;
    }
    else {
        let hex = color.trim().replace('#', '');
        if (hex.length <= 6) {
            hex = 'FF' + hex.padStart(6, '0');
        }
        assertedColor = parseInt(hex, 16);
        return assertedColor;
    }
};
const prepareWAMessageMedia = async (message, options) => {
    const logger = options.logger;
    let mediaType;
    for (const key of Defaults_1.MEDIA_KEYS) {
        if (key in message) {
            mediaType = key;
        }
    }
    if (!mediaType) {
        throw new boom_1.Boom('Invalid media type', { 
            statusCode: 400 
        });
    }

    const uploadData = {
        ...message,
        media: message[mediaType]
    };
    delete uploadData[mediaType];
    delete uploadData.streamingSidecar;
    delete uploadData.firstFrameSidecar;
    delete uploadData.firstFrameLength;
    delete uploadData.scansSidecar;
    delete uploadData.scanLengths;
    delete uploadData.firstScanSidecar;
    delete uploadData.firstScanLength;
    const cacheableKey = typeof uploadData.media === 'object' &&
        ('url' in uploadData.media) &&
        !!uploadData.media.url &&
        !!options.mediaCache && (
    mediaType + ':' + uploadData.media.url.toString());
    
    if (mediaType === 'document' && !uploadData.fileName) {
        uploadData.fileName = 'file';
    }
    
    if (!uploadData.mimetype) {
        uploadData.mimetype = MIMETYPE_MAP[mediaType];
    }

    if (cacheableKey) {
        const mediaBuff = options.mediaCache.get(cacheableKey);
        if (mediaBuff) {
            logger === null || logger === void 0 ? void 0 : logger.debug({ cacheableKey }, 'got media cache hit');
            const obj = Types_1.WAProto.Message.decode(mediaBuff);
            const key = `${mediaType}Message`;
            Object.assign(obj[key], { ...uploadData, media: undefined });
            return obj;
        }
    }

    const requiresDurationComputation = mediaType === 'audio' && typeof uploadData.seconds === 'undefined';
    const requiresThumbnailComputation = (mediaType === 'image' || mediaType === 'video') &&
        (typeof uploadData['jpegThumbnail'] === 'undefined');
    const requiresWaveformProcessing = mediaType === 'audio' && uploadData.ptt === true;
    const requiresAudioBackground = options.backgroundColor && mediaType === 'audio' && uploadData.ptt === true;
    const requiresOriginalForSomeProcessing = requiresDurationComputation || requiresThumbnailComputation;
    const mediaIsBuffer = Buffer.isBuffer(uploadData.media);
    const needsOriginalFileOnDisk = requiresOriginalForSomeProcessing && (!mediaIsBuffer || (requiresThumbnailComputation && mediaType === 'video'));
    const mediaCopy = mediaIsBuffer && requiresOriginalForSomeProcessing && !needsOriginalFileOnDisk
        ? Buffer.from(uploadData.media)
        : undefined;

    const { mediaKey, encWriteStream, bodyPath, fileEncSha256, fileSha256, fileLength, didSaveToTmpPath, opusConverted, streamingSidecar, firstFrameSidecar, firstFrameLength, scansSidecar, scanLengths } = await (options.newsletter ? messages_media_1.prepareStream : messages_media_1.encryptedStream)(mediaCopy ?? uploadData.media, options.mediaTypeOverride || mediaType, {
        logger,
        saveOriginalFileIfRequired: needsOriginalFileOnDisk,
        isPrivateCopy: !!mediaCopy,
        opts: options.options,
        isPtt: options.newsletter
    ? true
    : uploadData.ptt, 
        forceOpus: (mediaType === "audio" && uploadData.mimetype && uploadData.mimetype.includes('opus'))
    });

    if (mediaType === 'audio' && opusConverted) {
        uploadData.mimetype = 'audio/ogg; codecs=opus';
    }

    const fileEncSha256B64 = (options.newsletter ? fileSha256 : fileEncSha256 !== null && fileEncSha256 !== void 0 ? fileEncSha256 : fileSha256).toString('base64');
    
    const [{ mediaUrl, directPath, handle }] = await Promise.all([
        (async () => {
            const result = await options.upload(encWriteStream, { fileEncSha256B64, mediaType, timeoutMs: options.mediaUploadTimeoutMs });
            logger === null || logger === void 0 ? void 0 : logger.debug({ mediaType, cacheableKey }, 'uploaded media');
            return result;
        })(),
        (async () => {
            const metadataSource = bodyPath ?? mediaCopy;
            if (!metadataSource)
                return;
            try {
                if (requiresThumbnailComputation) {
                    const { thumbnail, originalImageDimensions } = await (0, messages_media_1.generateThumbnail)(metadataSource, mediaType, options);
                    uploadData.jpegThumbnail = thumbnail;
                    if (!uploadData.width && originalImageDimensions) {
                        uploadData.width = originalImageDimensions.width;
                        uploadData.height = originalImageDimensions.height;
                        logger === null || logger === void 0 ? void 0 : logger.debug('set dimensions');
                    }
                    logger === null || logger === void 0 ? void 0 : logger.debug('generated thumbnail');
                }
                if (requiresDurationComputation) {
                    uploadData.seconds = await (0, messages_media_1.getAudioDuration)(metadataSource);
                    logger === null || logger === void 0 ? void 0 : logger.debug('computed audio duration');
                }
                if (requiresWaveformProcessing) {
                    uploadData.waveform = await (0, messages_media_1.getAudioWaveform)(metadataSource, logger);
                    logger === null || logger === void 0 ? void 0 : logger.debug('processed waveform');
                }
                if (requiresAudioBackground) {
                    uploadData.backgroundArgb = await assertColor(options.backgroundColor);
                    logger === null || logger === void 0 ? void 0 : logger.debug('computed backgroundColor audio status');
                }
            }
            catch (error) {
                logger === null || logger === void 0 ? void 0 : logger.warn({ trace: error.stack }, 'failed to obtain extra info');
            }
        })(),
    ])
        .finally(async () => {
        if (!Buffer.isBuffer(encWriteStream)) {
            encWriteStream.destroy();
        }
        
        if (didSaveToTmpPath && bodyPath) {
            await fs_1.promises.unlink(bodyPath);
            logger === null || logger === void 0 ? void 0 : logger.debug('removed tmp files');
        }
    });

    const obj = Types_1.WAProto.Message.fromObject({
        [`${mediaType}Message`]: MessageTypeProto[mediaType].fromObject({
            url: handle ? undefined : mediaUrl,
            directPath,
            mediaKey: mediaKey,
            fileEncSha256: fileEncSha256,
            fileSha256,
            fileLength,
            mediaKeyTimestamp: handle ? undefined : (0, generics_1.unixTimestampSeconds)(),
            ...(streamingSidecar ? { streamingSidecar } : {}),
            ...(firstFrameSidecar ? { firstFrameSidecar, firstFrameLength } : {}),
            ...(scansSidecar ? { scansSidecar, scanLengths } : {}),
            ...uploadData,
            media: undefined
        })
    });
    if (handle) {
        require('./newsletter-media').registerNewsletterMediaHandle(obj[`${mediaType}Message`], handle);
    }

    if (uploadData.ptv) {
        obj.ptvMessage = obj.videoMessage;
        delete obj.videoMessage;
    }

    if (cacheableKey) {
        logger === null || logger === void 0 ? void 0 : logger.debug({ cacheableKey }, 'set cache');
        options.mediaCache.set(cacheableKey, Types_1.WAProto.Message.encode(obj).finish());
    }

    return obj;
};
exports.prepareWAMessageMedia = prepareWAMessageMedia;
const prepareDisappearingMessageSettingContent = (ephemeralExpiration) => {
    ephemeralExpiration = ephemeralExpiration || 0;
    const content = {
        ephemeralMessage: {
            message: {
                protocolMessage: {
                    type: Types_1.WAProto.Message.ProtocolMessage.Type.EPHEMERAL_SETTING,
                    ephemeralExpiration
                }
            }
        }
    };
    return Types_1.WAProto.Message.fromObject(content);
};
exports.prepareDisappearingMessageSettingContent = prepareDisappearingMessageSettingContent;
 
const generateForwardMessageContent = (message, forceForward) => {
    var _a;
    let content = message.message;
    if (!content) {
        throw new boom_1.Boom('no content in message', { statusCode: 400 });
    }
    

    content = (0, exports.normalizeMessageContent)(content);
    content = WAProto_1.proto.Message.decode(WAProto_1.proto.Message.encode(content).finish());
    let key = Object.keys(content)[0];
    let score = ((_a = content[key].contextInfo) === null || _a === void 0 ? void 0 : _a.forwardingScore) || 0;
    score += message.key.fromMe && !forceForward ? 0 : 1;
    if (key === 'conversation') {
        content.extendedTextMessage = { text: content[key] };
        delete content.conversation;
        key = 'extendedTextMessage';
    }
    if (score > 0) {
        content[key].contextInfo = { forwardingScore: score, isForwarded: true };
    }
    else {
        content[key].contextInfo = {};
    }
    return content;
};
exports.generateForwardMessageContent = generateForwardMessageContent;
const generateWAMessageContent = async (message, options) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
    var _p, _q;
    let m = {};
    let richEdit = null;

    if ('addPollOption' in message && !!message.addPollOption) {
        throw new boom_1.Boom('addPollOption can only be sent through sendMessage', { statusCode: 400 });
    }
    if (('pollVote' in message && !!message.pollVote) || ('eventResponse' in message && !!message.eventResponse) || ('eventEdit' in message && !!message.eventEdit)) {
        throw new boom_1.Boom('pollVote, eventResponse and eventEdit can only be sent through sendMessage', { statusCode: 400 });
    }

    

    if ('rawMessage' in message && message.rawMessage && typeof message.rawMessage === 'object') {
        m = WAProto_1.proto.Message.create(message.rawMessage);
    }
    else if ('messageHistoryBundle' in message && message.messageHistoryBundle) {
        m.messageHistoryBundle = message.messageHistoryBundle;
        if (message.messageContextInfo) m.messageContextInfo = message.messageContextInfo;
    }
    else if ('messageHistoryNotice' in message && message.messageHistoryNotice) {
        m.messageHistoryNotice = message.messageHistoryNotice;
        if (message.messageContextInfo) m.messageContextInfo = message.messageContextInfo;
    }
    else if ('botForwardedMessage' in message && message.botForwardedMessage) {
        m.botForwardedMessage = message.botForwardedMessage;
        if (message.messageContextInfo) m.messageContextInfo = message.messageContextInfo;
    }
    else if ('richResponseMessage' in message && message.richResponseMessage) {
        m.richResponseMessage = message.richResponseMessage;
        if (message.messageContextInfo) m.messageContextInfo = message.messageContextInfo;
    }
    else if ('text' in message) {
        const extContent = { text: message.text };
        let urlInfo = message.linkPreview;
        if (typeof urlInfo === 'undefined') {
            urlInfo = await generateLinkPreviewIfRequired(message.text, options.getUrlInfo, options.logger);
        }
        if (urlInfo) {
            extContent.canonicalUrl = urlInfo['canonical-url'];
            extContent.matchedText = urlInfo['matched-text'];
            extContent.jpegThumbnail = urlInfo.jpegThumbnail;
            extContent.description = urlInfo.description;
            extContent.title = urlInfo.title;
            extContent.previewType = 0;
            const img = urlInfo.highQualityThumbnail;
            if (img) {
                extContent.thumbnailDirectPath = img.directPath;
                extContent.mediaKey = img.mediaKey;
                extContent.mediaKeyTimestamp = img.mediaKeyTimestamp;
                extContent.thumbnailWidth = img.width;
                extContent.thumbnailHeight = img.height;
                extContent.thumbnailSha256 = img.fileSha256;
                extContent.thumbnailEncSha256 = img.fileEncSha256;
            }
        }
        if (options.backgroundColor) {
            extContent.backgroundArgb = await assertColor(options.backgroundColor);
        }
        if (options.font) {
            extContent.font = options.font;
        }
        m.extendedTextMessage = extContent;
    } else if ('contacts' in message) {
        const contactLen = message.contacts.contacts.length;
        if (!contactLen) {
            throw new boom_1.Boom('require atleast 1 contact', { statusCode: 400 });
        }
        if (contactLen === 1) {
            m.contactMessage = Types_1.WAProto.Message.ContactMessage.fromObject(message.contacts.contacts[0]);
        } else {
            m.contactsArrayMessage = Types_1.WAProto.Message.ContactsArrayMessage.fromObject(message.contacts);
        }
    } else if ('location' in message) {
        m.locationMessage = Types_1.WAProto.Message.LocationMessage.fromObject(message.location);
    } else if ('requestLocation' in message) {
        m.requestLocationMessage = {};
    } else if ('react' in message) {
        if (!message.react.senderTimestampMs) {
            message.react.senderTimestampMs = Date.now();
        }
        m.reactionMessage = Types_1.WAProto.Message.ReactionMessage.fromObject(message.react);
    } else if ('delete' in message) {
        m.protocolMessage = {
            key: message.delete,
            type: Types_1.WAProto.Message.ProtocolMessage.Type.REVOKE
        };
    } else if ('forward' in message) {
        m = generateForwardMessageContent(message.forward, message.force);
    } else if ('disappearingMessagesInChat' in message) {
        const exp = typeof message.disappearingMessagesInChat === 'boolean' ?
            (message.disappearingMessagesInChat ? Defaults_1.WA_DEFAULT_EPHEMERAL : 0) :
            message.disappearingMessagesInChat;
        m = prepareDisappearingMessageSettingContent(exp);
    } else if ('groupInvite' in message) {
        m.groupInviteMessage = {};
        m.groupInviteMessage.inviteCode = message.groupInvite.inviteCode;
        m.groupInviteMessage.inviteExpiration = message.groupInvite.inviteExpiration;
        m.groupInviteMessage.caption = message.groupInvite.text;
        m.groupInviteMessage.groupJid = message.groupInvite.jid;
        m.groupInviteMessage.groupName = message.groupInvite.subject;
        if (options.getProfilePicUrl) {
            const pfpUrl = await options.getProfilePicUrl(message.groupInvite.jid, 'preview');
            if (pfpUrl) {
                const resp = await axios_1.default.get(pfpUrl, { responseType: 'arraybuffer' });
                if (resp.status === 200) {
                    m.groupInviteMessage.jpegThumbnail = resp.data;
                }
            }
        }
    } else if ('pin' in message) {
    m.pinInChatMessage = {};
    m.messageContextInfo = {};

    m.pinInChatMessage.key = WAProto_1.proto.MessageKey.create(message.pin.key);
    m.pinInChatMessage.type = message.pin.type;
    m.pinInChatMessage.senderTimestampMs = Date.now();

    m.messageContextInfo.messageAddOnDurationInSecs =
        message.pin.type === 1 ? message.pin.time || 86400 : 0;
}  else if ('keep' in message) {
        m.keepInChatMessage = {};
        m.keepInChatMessage.key = message.keep;
        m.keepInChatMessage.keepType = message.type;
        m.keepInChatMessage.timestampMs = Date.now();
    } else if ('call' in message) {
        m = {
            scheduledCallCreationMessage: {
                scheduledTimestampMs: (_a = message.call.time) !== null && _a !== void 0 ? _a : Date.now(),
                callType: (_b = message.call.type) !== null && _b !== void 0 ? _b : 1,
                title: message.call.title
            }
        };
    } else if ('paymentInvite' in message) {
        m.paymentInviteMessage = {
            serviceType: message.paymentInvite.type,
            expiryTimestamp: message.paymentInvite.expiry
        };
    } else if ('buttonReply' in message) {
        switch (message.type) {
            case 'template':
                m.templateButtonReplyMessage = {
                    selectedDisplayText: message.buttonReply.displayText,
                    selectedId: message.buttonReply.id,
                    selectedIndex: message.buttonReply.index,
                };
                break;
            case 'plain':
                m.buttonsResponseMessage = {
                    selectedButtonId: message.buttonReply.id,
                    selectedDisplayText: message.buttonReply.displayText,
                    type: WAProto_1.proto.Message.ButtonsResponseMessage.Type.DISPLAY_TEXT,
                };
                break;
        }
    } else if ('ptv' in message && message.ptv) {
        const { videoMessage } = await prepareWAMessageMedia({ video: message.video }, options);
        m.ptvMessage = videoMessage;
    } else if ('product' in message) {
        const { imageMessage } = await prepareWAMessageMedia({ image: message.product.productImage }, options);
        m.productMessage = Types_1.WAProto.Message.ProductMessage.fromObject({
            ...message,
            product: {
                ...message.product,
                productImage: imageMessage,
            }
        });
    } else if ('order' in message) {
        m.orderMessage = Types_1.WAProto.Message.OrderMessage.fromObject({
            orderId: message.order.id,
            thumbnail: message.order.thumbnail,
            itemCount: message.order.itemCount,
            status: message.order.status,
            surface: message.order.surface,
            orderTitle: message.order.title,
            message: message.order.text,
            sellerJid: message.order.seller,
            token: message.order.token,
            totalAmount1000: message.order.amount,
            totalCurrencyCode: message.order.currency
        });
    } else if ('listReply' in message) {
        m.listResponseMessage = { ...message.listReply };
    } else if ('poll' in message) {
        (_p = message.poll).selectableCount || (_p.selectableCount = 0);
        (_q = message.poll).toAnnouncementGroup || (_q.toAnnouncementGroup = false);
        if (!Array.isArray(message.poll.values)) {
            throw new boom_1.Boom('Invalid poll values', { statusCode: 400 });
        }
        if (message.poll.selectableCount < 0
            || message.poll.selectableCount > message.poll.values.length) {
            throw new boom_1.Boom(`poll.selectableCount in poll should be >= 0 and <= ${message.poll.values.length}`, { statusCode: 400 });
        }
        m.messageContextInfo = {
            messageSecret: message.poll.messageSecret || (0, crypto_1.randomBytes)(32),
        };
        const pollCreationMessage = {
            name: message.poll.name,
            selectableOptionsCount: message.poll.selectableCount,
            options: message.poll.values.map(optionName => ({ optionName })),
        };
        if (message.poll.toAnnouncementGroup) {
            m.pollCreationMessageV2 = pollCreationMessage;
        } else {
            if (message.poll.selectableCount === 1) {
                m.pollCreationMessageV3 = pollCreationMessage;
            } else {
                m.pollCreationMessage = pollCreationMessage;
            }
        }
    } else if ('event' in message) {
        m.messageContextInfo = {
            messageSecret: message.event.messageSecret || (0, crypto_1.randomBytes)(32),
        };
        m.eventMessage = { ...message.event };
    } else if ('inviteAdmin' in message) {
        m.newsletterAdminInviteMessage = {};
        m.newsletterAdminInviteMessage.inviteExpiration = message.inviteAdmin.inviteExpiration;
        m.newsletterAdminInviteMessage.caption = message.inviteAdmin.text;
        m.newsletterAdminInviteMessage.newsletterJid = message.inviteAdmin.jid;
        m.newsletterAdminInviteMessage.newsletterName = message.inviteAdmin.subject;
        m.newsletterAdminInviteMessage.jpegThumbnail = message.inviteAdmin.thumbnail;
    } else if ('requestPayment' in message) {
        const sticker = ((_c = message === null || message === void 0 ? void 0 : message.requestPayment) === null || _c === void 0 ? void 0 : _c.sticker) ?
            await prepareWAMessageMedia({ sticker: (_d = message === null || message === void 0 ? void 0 : message.requestPayment) === null || _d === void 0 ? void 0 : _d.sticker, ...options }, options)
            : null;
        let notes = {};
        if ((_e = message === null || message === void 0 ? void 0 : message.requestPayment) === null || _e === void 0 ? void 0 : _e.sticker) {
            notes = {
                stickerMessage: {
                    ...sticker === null || sticker === void 0 ? void 0 : sticker.stickerMessage,
                    contextInfo: (_f = message === null || message === void 0 ? void 0 : message.requestPayment) === null || _f === void 0 ? void 0 : _f.contextInfo
                }
            };
        } else if (message.requestPayment.note) {
            notes = {
                extendedTextMessage: {
                    text: message.requestPayment.note,
                    contextInfo: (_g = message === null || message === void 0 ? void 0 : message.requestPayment) === null || _g === void 0 ? void 0 : _g.contextInfo,
                }
            };
        } else {
            throw new boom_1.Boom('Invalid media type', { statusCode: 400 });
        }
        m.requestPaymentMessage = Types_1.WAProto.Message.RequestPaymentMessage.fromObject({
            expiryTimestamp: message.requestPayment.expiry,
            amount1000: message.requestPayment.amount,
            currencyCodeIso4217: message.requestPayment.currency,
            requestFrom: message.requestPayment.from,
            noteMessage: { ...notes },
            background: (_h = message.requestPayment.background) !== null && _h !== void 0 ? _h : null,
        });
    } else if ('splitPayment' in message && message.splitPayment) {
        m.splitPaymentMessage = require('./payment-messages').buildSplitPayment(message.splitPayment);
    } else if ('paymentReminder' in message && message.paymentReminder) {
        m.paymentReminderMessage = require('./payment-messages').buildPaymentReminder(message.paymentReminder);
    } else if ('sharePhoneNumber' in message) {
        m.protocolMessage = {
            type: WAProto_1.proto.Message.ProtocolMessage.Type.SHARE_PHONE_NUMBER
        };
    } else if ('requestPhoneNumber' in message) {
        m.requestPhoneNumberMessage = {};
    } else if ('imagePoll' in message && message.imagePoll) {
        

        if (!Array.isArray(message.imagePoll.options) || !message.imagePoll.options.length) {
            throw new boom_1.Boom('Invalid imagePoll options', { statusCode: 400 });
        }
        const selectableOptionsCount = message.imagePoll.selectableCount || 0;
        if (selectableOptionsCount < 0 || selectableOptionsCount > message.imagePoll.options.length) {
            throw new boom_1.Boom(`imagePoll.selectableCount should be >= 0 and <= ${message.imagePoll.options.length}`, { statusCode: 400 });
        }
        m.messageContextInfo = {
            messageSecret: message.imagePoll.messageSecret || (0, crypto_1.randomBytes)(32)
        };
        m.pollCreationMessageV3 = {
            name: message.imagePoll.name,
            selectableOptionsCount,
            options: message.imagePoll.options.map(opt => ({
                optionName: opt.optionName,
                optionHash: opt.optionHash
            })),
            pollContentType: WAProto_1.proto.Message.PollContentType.IMAGE
        };
    } else if ('album' in message) {
        const normalizedAlbum = message.album.map(item => normalizeAlbumItem(item));
        const imageMessages = normalizedAlbum.filter(item => 'image' in item);
        const videoMessages = normalizedAlbum.filter(item => 'video' in item);
        m.albumMessage = WAProto_1.proto.Message.AlbumMessage.fromObject({
            expectedImageCount: imageMessages.length,
            expectedVideoCount: videoMessages.length,
        });
    } else if ('groupStatus' in message) {
        const gs = message.groupStatus;
        if (!gs.message) throw new Error('groupStatus.message is required');
        const audienceType = gs.audienceType || 0;
        const audienceMetadata = gs.statusAudience ? (0, require('./status-audience').getStatusAudienceMetadata)(gs.statusAudience) : { audienceType };
        const backgroundColor = gs.backgroundArgb;
        const textColor = gs.textArgb;
        const font = gs.font;

        let messageContent = gs.message;
        if (typeof messageContent === 'string') {
            messageContent = {
                extendedTextMessage: {
                    text: messageContent,
                    contextInfo: {
                        statusAudienceMetadata: audienceMetadata
                    },
                    ...(backgroundColor && { backgroundArgb: backgroundColor }),
                    ...(textColor && { textArgb: textColor }),
                    ...(font && { font: font })
                }
            };
        } else if (messageContent.extendedTextMessage) {
            if (backgroundColor) messageContent.extendedTextMessage.backgroundArgb = backgroundColor;
            if (textColor) messageContent.extendedTextMessage.textArgb = textColor;
            if (font) messageContent.extendedTextMessage.font = font;
            messageContent.extendedTextMessage.contextInfo = {
                ...messageContent.extendedTextMessage.contextInfo,
                statusAudienceMetadata: audienceMetadata
            };
        } else if (
            messageContent.imageMessage ||
            messageContent.videoMessage ||
            messageContent.audioMessage ||
            messageContent.documentMessage
        ) {
            const key = Object.keys(messageContent)[0];
            if (!messageContent[key].contextInfo) {
                messageContent[key].contextInfo = {};
            }
            messageContent[key].contextInfo.statusAudienceMetadata = {
                audienceType: audienceType
            };
        }
        m = require('./group-status').isGroupStatusAddon(messageContent)
            ? messageContent
            : { groupStatusMessageV2: { message: messageContent } };
    } else if ('orderStatus' in message) {
        const os = message.orderStatus;
        if (!os.image) throw new Error('image is required for orderStatus');
        let imageInput = os.image;
        if (typeof imageInput === 'string' && !imageInput.startsWith('http://') && !imageInput.startsWith('https://')) {
            imageInput = await fs_1.promises.readFile(imageInput);
        }
        const media = await prepareWAMessageMedia(
            { image: imageInput },
            { upload: options.upload, ...options }
        );
        m = {
            viewOnceMessage: {
                message: {
                    messageContextInfo: {
                        deviceListMetadata: {},
                        deviceListMetadataVersion: 2
                    },
                    interactiveMessage: WAProto_1.proto.Message.InteractiveMessage.create({
                        header: {
                            title: os.title || 'Order Status',
                            hasMediaAttachment: true,
                            ...media
                        },
                        body: {
                            text: os.text || 'Silakan cek status pesanan Anda.'
                        },
                        footer: {
                            text: os.footer || 'IDAM-Baileys'
                        },
                        nativeFlowMessage: {
                            buttons: [
                                {
                                    name: 'order_status',
                                    buttonParamsJson: JSON.stringify({
                                        reference_id: os.referenceId || 'RB-001',
                                        order: {
                                            status: os.status || 'PROCESSING',
                                            subtotal: {
                                                value: os.subtotalValue || 0,
                                                offset: os.subtotalOffset || 100
                                            },
                                            tax: {
                                                value: os.taxValue || 0,
                                                offset: os.taxOffset || 100
                                            },
                                            currency: os.currency || 'IDR'
                                        }
                                    })
                                }
                            ]
                        }
                    })
                }
            }
        };
    } else if ('buttonsMessage' in message) {
    const bm = message.buttonsMessage

    let locationMessage

    if (bm.locationMessage) {
        const loc = bm.locationMessage
        const thumbInput = loc.jpegThumbnail || loc.thumbnail

        let thumb
        if (thumbInput) {
            thumb = await processLocationThumbnail(thumbInput)
        }

        locationMessage = WAProto_1.proto.Message.LocationMessage.create({
            degreesLatitude: loc.degreesLatitude || 0,
            degreesLongitude: loc.degreesLongitude || 0,
            name: loc.name || '',
            address: loc.address || '',
            jpegThumbnail: thumb
        })
    }

    const buttons = (bm.buttons || []).map(btn =>
        WAProto_1.proto.Message.ButtonsMessage.Button.create({
            buttonId: btn.buttonId || '',
            buttonText: WAProto_1.proto.Message.ButtonsMessage.Button.ButtonText.create({
                displayText: btn.buttonText?.displayText || ''
            }),
            type: btn.type || 1,
            nativeFlowInfo: btn.nativeFlowInfo
                ? WAProto_1.proto.Message.ButtonsMessage.Button.NativeFlowInfo.create({
                    name: btn.nativeFlowInfo.name || '',
                    paramsJson: btn.nativeFlowInfo.paramsJson || '',
                    buttonParamsJson:
                        btn.nativeFlowInfo.buttonParamsJson ||
                        btn.nativeFlowInfo.paramsJson ||
                        ''
                })
                : undefined
        })
    )

    m = {
        buttonsMessage: WAProto_1.proto.Message.ButtonsMessage.create({
            locationMessage,
            contentText: bm.contentText || '',
            footerText: bm.footerText || '',
            buttons,
            headerType: bm.headerType || 6,
            viewOnce: !!bm.viewOnce
        })
    }
} else if ('stickerPack' in message) {
        const rawPack = message.stickerPack || {};
        const pack = {
            ...rawPack,
            publisher: rawPack.publisher || 'Cloud AI',
            stickers: (rawPack.stickers || []).map(s => (s && typeof s === 'object' && 'data' in s && s.data !== undefined)
                ? s
                : { data: (s && typeof s === 'object' && 'sticker' in s) ? s.sticker : s, emojis: s?.emojis, accessibilityLabel: s?.accessibilityLabel })
        };
        m.stickerPackMessage = await require('./sticker-pack').prepareStickerPackMessage(pack, options);
        if (m.stickerPackMessage) {
            m.stickerPackMessage.stickerPackOrigin = WAProto_1.proto.Message.StickerPackMessage.StickerPackOrigin.THIRD_PARTY;
        }
    } else if ('richMessage' in message) {
    const rich = message.richMessage;
    const editrich = rich?.editrich && typeof rich.editrich === 'object'
        ? { ...rich.editrich }
        : null;
    if (editrich) delete editrich.delay;
    const submessages = [];
    const sections = [];
    const richResponseSources = [];

    if (rich.text) {
        let finalText = rich.text;
        finalText = finalText.replace(/\[citation\]\((.+?)\)/g, (match, url) => {
            return `[](\n${url})`;
        });

        const parsed = typeof finalText === 'string' ? extractIE(finalText) : finalText;
        const text = parsed.text || parsed;
        const inline_entities = [
            ...(parsed.ie ? parsed.ie.map(({ type, ie }) => {
                if (type === 'hyperlink') return {
                    key: ie.key,
                    metadata: {
                        display_name: ie.text,
                        is_trusted: ie.is_trusted,
                        url: ie.url,
                        __typename: 'GenAIInlineLinkItem'
                    }
                };
                if (type === 'citation') return {
                    key: ie.key,
                    metadata: {
                        reference_id: ie.reference_id,
                        reference_url: ie.url,
                        reference_title: ie.url,
                        reference_display_name: ie.url,
                        sources: [],
                        __typename: 'GenAISearchCitationItem'
                    }
                };
                if (type === 'latex') return {
                    key: ie.key,
                    metadata: {
                        latex_expression: ie.text || '',
                        latex_image: {
                            url: ie.url,
                            width: Number(ie.width) || 100,
                            height: Number(ie.height) || 100
                        },
                        font_height: Number(ie.font_height) || 83.33,
                        padding: Number(ie.padding) || 15,
                        __typename: 'GenAILatexItem'
                    }
                };
                return null;
            }).filter(Boolean) : []),
            ...normalizeRichInlineEntities(rich.inline_entities)
        ];

        submessages.push({ messageType: 2, messageText: text });
        sections.push(newLayout('Single', {
            text,
            ...(inline_entities.length && { inline_entities }),
            __typename: 'GenAIMarkdownTextUXPrimitive'
        }));
    }

    if (rich.code) {
        const { language, code } = rich.code;
        const tok = tokenizer(code, language);
        submessages.push({ messageType: 5, codeMetadata: { codeLanguage: language, codeBlocks: tok.codeBlock } });
        sections.push(newLayout('Single', { language, code_blocks: tok.unified_codeBlock, __typename: 'GenAICodeUXPrimitive' }));
    }

    if (rich.table) {
        const meta = toTableMetadata(rich.table);
        submessages.push({ messageType: 4, tableMetadata: { title: meta.title, rows: meta.rows } });
        sections.push(newLayout('Single', { rows: meta.unified_rows, __typename: 'GenATableUXPrimitive' }));
    }

    if (rich.html) {
        const html = typeof rich.html === 'string' ? rich.html : String(rich.html);
        const htmlText = rich.text || rich.title || 'Rich HTML';

        if (!rich.text) {
            submessages.push({
                messageType: 2,
                messageText: htmlText
            });
        }

        sections.push({
            view_model: {
                primitive: {
                    __typename: 'GenAIaeacdsnwHtmlPrimitive',
                    payload: html,
                    trusted_sources: []
                },
                __typename: 'GenAISingleLayoutViewModel'
            }
        });
    }

    if (rich.image) {
        const url = rich.image;
        submessages.push({
            messageType: 1,
            gridImageMetadata: {
                gridImageUrl: { imagePreviewUrl: url },
                imageUrls: [{ imagePreviewUrl: url, imageHighResUrl: url, sourceUrl: url }]
            }
        });
        sections.push(newLayout('Single', {
            media: { url, mime_type: 'image/jpeg' },
            imagine_type: 3,
            status: { status: 'READY' },
            __typename: 'GenAIImaginePrimitive'
        }));
    }

    if (rich.images) {
        const urls = Array.isArray(rich.images) ? rich.images : [rich.images];
        const imageUrls = urls.map(url => ({
            imagePreviewUrl: url,
            imageHighResUrl: url,
            sourceUrl: url
        }));
        submessages.push({
            messageType: 1,
            gridImageMetadata: {
                gridImageUrl: { imagePreviewUrl: imageUrls[0]?.imagePreviewUrl },
                imageUrls
            }
        });
        imageUrls.forEach(({ imagePreviewUrl }) => {
            sections.push(newLayout('Single', {
                media: { url: imagePreviewUrl, mime_type: 'image/jpeg' },
                imagine_type: 3,
                status: { status: 'READY' },
                __typename: 'GenAIImaginePrimitive'
            }));
        });
    }


    const richImageV2 = rich.imgv2 !== undefined ? rich.imgv2 : rich.imageV2;
    if (richImageV2 !== undefined) {
        const image = normalizeRichImageV2(richImageV2);
        submessages.push({
            messageType: 1,
            gridImageMetadata: {
                gridImageUrl: { imagePreviewUrl: image.preview },
                imageUrls: [{
                    imagePreviewUrl: image.preview,
                    imageHighResUrl: image.full,
                    sourceUrl: image.url
                }]
            }
        });

        const preview_image = {
            __typename: 'GenAIMediaItem',
            mime_type: image.mime,
            url: image.preview
        };
        const full_image = {
            __typename: 'GenAIMediaItem',
            mime_type: image.mime,
            url: image.full
        };

        if (image.width !== undefined) {
            preview_image.width = Number(image.width);
            full_image.width = Number(image.width);
        }
        if (image.height !== undefined) {
            preview_image.height = Number(image.height);
            full_image.height = Number(image.height);
        }

        sections.push({
            __typename: 'GenAIUnifiedResponseSection',
            view_model: {
                __typename: 'GenAISingleLayoutViewModel',
                primitive: {
                    __typename: 'GenAIImagePrimitive',
                    preview_image,
                    full_image
                }
            }
        });
    }

    const cleanHScroll = rich.hscroll !== undefined ? rich.hscroll : rich.hscrollV2;
    if (cleanHScroll !== undefined) {
        const cards = Array.isArray(cleanHScroll) ? cleanHScroll : [cleanHScroll];
        sections.push({
            __typename: 'GenAIUnifiedResponseSection',
            view_model: {
                __typename: 'GenAIHScrollLayoutViewModel',
                primitives: cards.map(makeRichHScrollPrimitive)
            }
        });
    }

    const cleanFooter = rich.footerActionV2 !== undefined
        ? rich.footerActionV2
        : (Array.isArray(rich.footer) || typeof rich.footer === 'object' ? rich.footer : null);

    if (cleanFooter) {
        const actions = Array.isArray(cleanFooter) ? cleanFooter : [cleanFooter];
        sections.push({
            view_model: {
                __typename: 'GenAIActionRowLayoutViewModel',
                primitives: actions.map(makeRichFooterPrimitive)
            }
        });
    }

    if (rich.video) {
        const url = rich.video;
        sections.push(newLayout('Single', {
            media: { url, mime_type: 'video/mp4', duration: 10 },
            imagine_type: 'ANIMATE',
            status: { status: 'READY' },
            __typename: 'GenAIImaginePrimitive'
        }));
    }

    if (rich.productSingle) {
        const product = rich.productSingle;
        sections.push({
            view_model: {
                primitive: {
                    title: product.title,
                    brand: product.brand,
                    price: product.price,
                    sale_price: product.sale_price,
                    product_url: product.product_url,
                    image: {
                        url: product.image
                    },
                    additional_images: (product.additional_images || [{ url: product.icon || product.image }]),
                    __typename: "GenAIProductItemCardPrimitive"
                },
                __typename: "GenAISingleLayoutViewModel"
            }
        });
    }

    if (rich.productMultiple) {
        const products = rich.productMultiple;
        sections.push({
            view_model: {
                primitives: products.map(item => ({
                    title: item.title,
                    brand: item.brand,
                    price: item.price,
                    sale_price: item.sale_price,
                    product_url: item.product_url,
                    image: {
                        url: item.image
                    },
                    additional_images: item.additional_images || [{ url: item.icon || item.image }],
                    __typename: "GenAIProductItemCardPrimitive"
                })),
                __typename: "GenAIHScrollLayoutViewModel"
            }
        });
    }

    if (rich.post) {
        const posts = Array.isArray(rich.post) ? rich.post : [rich.post];
        sections.push(newLayout("HScroll", posts.map(p => ({
            post_id: p.post_id || randomUUID(),
            source_app: p.source_app || "INSTAGRAM",
            post_type: p.post_type || "IMAGE",
            orientation: p.orientation || "LANDSCAPE",
            title: p.title || "",
            subtitle: p.subtitle || "",
            username: p.username || "",
            is_verified: !!p.is_verified,
            profile_picture_url: p.profile_picture_url || "",
            thumbnail_url: p.thumbnail_url || "",
            post_caption: p.post_caption || "",
            post_url: p.post_url || "https://www.whatsapp.com",
            post_deeplink: p.post_deeplink || p.post_url || "https://www.whatsapp.com",
            likes_count: p.likes_count || 0,
            comments_count: p.comments_count || 0,
            shares_count: p.shares_count || 0,
            views_count: p.views_count || 0,
            footer_label: p.footer_label || "",
            footer_icon: p.footer_icon || "",
            is_carousel: posts.length > 1,
            __typename: "GenAIPostPrimitive"
        }))));
    }

    if (rich.reels) {
        const items = Array.isArray(rich.reels) ? rich.reels : [rich.reels];
        const reels = items.map(i => ({
            ...i,
            _avatar: i.profileIconUrl || i.profile_url || '',
            _thumbnail: i.thumbnailUrl || i.thumbnail || '',
            _videoUrl: i.videoUrl || i.url || ''
        }));
        submessages.push({
            messageType: 9,
            contentItemsMetadata: {
                contentType: 1,
                itemsMetadata: reels.map(item => ({
                    reelItem: { title: item.title || '', profileIconUrl: item._avatar, thumbnailUrl: item._thumbnail, videoUrl: item._videoUrl }
                }))
            }
        });
        reels.forEach((item, idx) => richResponseSources.push({
            provider: 'IDAM-Baileys',
            thumbnailCDNURL: item._thumbnail,
            sourceProviderURL: item._videoUrl,
            sourceQuery: '',
            faviconCDNURL: item._avatar,
            citationNumber: idx + 1,
            sourceTitle: item.title || ''
        }));
        sections.push(newLayout('HScroll', reels.map(item => ({
            reels_url: item._videoUrl,
            thumbnail_url: item._thumbnail,
            creator: item.title || '',
            avatar_url: item._avatar,
            reels_title: item.reels_title || item.title || '',
            likes_count: item.likes_count || 0,
            shares_count: item.shares_count || 0,
            view_count: item.view_count || 0,
            reel_source: item.reel_source || 'IG',
            is_verified: !!(item.is_verified || item.verified),
            __typename: 'GenAIReelPrimitive'
        }))));
    }

    if (rich.sources) {
        const sourceArr = Array.isArray(rich.sources) ? rich.sources : [rich.sources];
        const sourceItems = sourceArr.map(s => {
            if (typeof s === 'object' && !Array.isArray(s)) return s;
            let iconUrl = s[0];
            return {
                source_type: 'THIRD_PARTY',
                source_display_name: s[2] || '',
                source_subtitle: 'AI',
                source_url: s[1] || '',
                favicon: { url: iconUrl, mime_type: 'image/jpeg', width: 16, height: 16 }
            };
        });
        sections.push(newLayout('Single', { sources: sourceItems, __typename: 'GenAISearchResultPrimitive' }));
    }

    if (rich.tip) sections.push(newLayout('Single', { text: rich.tip, __typename: 'GenAIMetadataTextPrimitive' }));

    if (rich.suggestions) {
        const suggest = Array.isArray(rich.suggestions) ? rich.suggestions : [rich.suggestions];
        sections.push(newLayout('ActionRow', suggest.map(text => ({ prompt_text: text, prompt_type: 'SUGGESTED_PROMPT', __typename: 'GenAIFollowUpSuggestionPillPrimitive' }))));
    }

    if (typeof rich.footer === 'string' && rich.footer) sections.push(newLayout('Single', { text: rich.footer, __typename: 'GenAIMetadataTextPrimitive' }));

    const unifiedData = {
        response_id: rich.response_id || randomUUID(),
        sections: await waitAllPromises(sections)
    };

    m = {
        messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
            botMetadata: {
                messageDisclaimerText: rich.title || '',
                richResponseSourcesMetadata: { sources: richResponseSources }
            }
        },
        botForwardedMessage: {
            message: {
                richResponseMessage: {
                    messageType: 1,
                    submessages: await waitAllPromises(submessages),
                    unifiedResponse: { data: Buffer.from(JSON.stringify(unifiedData)).toString('base64') },
                    contextInfo: { forwardingScore: 1, isForwarded: true, forwardedAiBotMessageInfo: { botJid: '0@bot' }, forwardOrigin: 4 }
                }
            }
        }
    };
 
    if (editrich) {
        

        richEdit = {
            delay: Math.max(0, Number(rich.editrich.delay) || 0),
            content: editrich
        };
    }

} else if ('richMessageV2' in message) {
    const rich = message.richMessageV2
    const submessages = []
    const sections = []

    if (rich.text) {
        submessages.push({
            messageType: 2,
            messageText: rich.text
        })

        sections.push({
            view_model: {
                primitive: {
                    text: rich.text,
                    __typename: 'GenAIMarkdownTextUXPrimitive'
                },
                __typename: 'GenAISingleLayoutViewModel'
            }
        })
    }

    if (rich.table) {
        const rows = [
            {
                items: rich.table.headers.map(String),
                isHeading: true
            },
            ...rich.table.rows.map(row => ({
                items: row.map(String)
            }))
        ]

        submessages.push({
            messageType: 4,
            tableMetadata: {
                title: rich.table.title || '',
                rows
            }
        })

        sections.push({
            view_model: {
                primitive: {
                    title: rich.table.title || '',
                    rows,
                    __typename: 'GenAITableUXPrimitive'
                },
                __typename: 'GenAISingleLayoutViewModel'
            }
        })
    }

    if (rich.code) {
        const { codeBlock, unified_codeBlock } = tokenizer(
            rich.code.content,
            rich.code.language
        )

        submessages.push({
            messageType: 5,
            codeMetadata: {
                codeLanguage: rich.code.language,
                codeBlocks: codeBlock
            }
        })

        sections.push({
            view_model: {
                primitive: {
                    language: rich.code.language,
                    code_blocks: unified_codeBlock,
                    __typename: 'GenAICodeUXPrimitive'
                },
                __typename: 'GenAISingleLayoutViewModel'
            }
        })
    }

    m = {
        messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
            botMetadata: {
                messageDisclaimerText: rich.disclaimer || '',
                richResponseSourcesMetadata: {
                    sources: []
                }
            }
        },
        botForwardedMessage: {
            message: {
                richResponseMessage: {
                    messageType: 1,
                    submessages,
                    unifiedResponse: {
                        data: Buffer.from(JSON.stringify({
                            response_id: randomUUID(),
                            sections
                        }))
                    },
                    contextInfo: {
                        forwardingScore: 1,
                        isForwarded: true,
                        forwardedAiBotMessageInfo: {
                            botJid: rich.botJid || '0@bot'
                        },
                        forwardOrigin: 4
                    }
                }
            }
        }
    }
}else if ('sticker' in message && !!message.sound) {
        const { sound, ...sticker } = message;
        if (!(0, require('./sticker-sound').canCarryStickerSound)(options.jid)) {
            throw new boom_1.Boom('Stickers with sound cannot be sent to channels, statuses or bots', { statusCode: 400 });
        }
        const { audio, ...soundInfo } = await (0, require('./sticker-sound').readStickerSound)(sound, options.options);
        const [prepared, { audioMessage }] = await Promise.all([
            prepareWAMessageMedia(sticker, options),
            prepareWAMessageMedia({ audio, ...soundInfo }, options)
        ]);
        prepared.stickerMessage.audioMessage = audioMessage;
        m = prepared;
    }else {
        m = await prepareWAMessageMedia(message, options);
    }

    const buttonsFormat = (!!message.buttons) ? (message.buttonsFormat || process.env.IDAM_BUTTONS_FORMAT || process.env.ULTRA_BAILEYS_BUTTONS_FORMAT || '') : '';
    if ('buttons' in message && !!message.buttons && buttonsFormat !== 'buttons' && (buttonsFormat === 'interactive' || (0, require('./button-detection').needsNativeFlowButtons)(message.buttons))) {
        const converted = (0, require('./button-detection').convertToInteractiveMessage)({
            text: message.text,
            caption: message.caption,
            title: message.title,
            subtitle: message.subtitle,
            footer: message.footer,
            buttons: message.buttons,
            contextInfo: message.contextInfo,
            mentions: message.mentions
        });
        const im = converted.interactiveMessage;
        if (!('text' in message) && 'caption' in message) {
            im.header = { ...(im.header || {}), hasMediaAttachment: true };
            Object.assign(im.header, m);
        }
        if (message.contextInfo && !!message.contextInfo) {
            im.contextInfo = message.contextInfo;
        }
        if (message.mentions && !!message.mentions) {
            im.contextInfo = { ...(im.contextInfo || {}), mentionedJid: message.mentions };
        }
        m = { interactiveMessage: im };
    } else if ('buttons' in message && !!message.buttons) {
        const buttonDetection = require('./button-detection');
        const buttonsMessage = {
            buttons: message.buttons.map(b => {
                if (buttonsFormat === 'buttons' && (b.url || b.call || b.copy || b.sections || b.name)) {
                    const flowButton = buttonDetection.buildInteractiveButtons([b])[0] || {};
                    return {
                        buttonId: b.id || b.buttonId || b.text || b.buttonText?.displayText || '',
                        nativeFlowInfo: { name: flowButton.name || b.name || '', paramsJson: flowButton.buttonParamsJson || b.buttonParamsJson || '{}' },
                        type: WAProto_1.proto.Message.ButtonsMessage.Button.Type.NATIVE_FLOW
                    };
                }
                return { ...b, type: WAProto_1.proto.Message.ButtonsMessage.Button.Type.RESPONSE };
            })
        };
        if ('text' in message) {
            buttonsMessage.contentText = message.text;
            buttonsMessage.headerType = ButtonType.EMPTY;
        } else {
            if ('caption' in message) {
                buttonsMessage.contentText = message.caption;
            }
            const type = Object.keys(m)[0].replace('Message', '').toUpperCase();
            buttonsMessage.headerType = ButtonType[type];
            Object.assign(buttonsMessage, m);
        }
        if ('title' in message && !!message.title) {
            buttonsMessage.text = message.title;
            buttonsMessage.headerType = ButtonType.TEXT;
        }
        if ('footer' in message && !!message.footer) {
            buttonsMessage.footerText = message.footer;
        }
        if ('contextInfo' in message && !!message.contextInfo) {
            buttonsMessage.contextInfo = message.contextInfo;
        }
        if ('mentions' in message && !!message.mentions) {
            buttonsMessage.contextInfo = { mentionedJid: message.mentions };
        }
        m = { buttonsMessage };
    } else if ('templateButtons' in message && !!message.templateButtons) {
        const msg = {
            hydratedButtons: message.hasOwnProperty("templateButtons") ? message.templateButtons : message.templateButtons
        };
        if ('text' in message) {
            msg.hydratedContentText = message.text;
        } else {
            if ('caption' in message) {
                msg.hydratedContentText = message.caption;
            }
            Object.assign(msg, m);
        }
        if ('footer' in message && !!message.footer) {
            msg.hydratedFooterText = message.footer;
        }
        m = {
            templateMessage: {
                fourRowTemplate: msg,
                hydratedTemplate: msg
            }
        };
    }
    if ('sections' in message && !!message.sections) {
        const listMessage = {
            sections: message.sections,
            buttonText: message.buttonText,
            title: message.title,
            footerText: message.footer,
            description: message.text,
            listType: WAProto_1.proto.Message.ListMessage.ListType.SINGLE_SELECT
        };
        m = { listMessage };
    }
    if ('interactiveButtons' in message && !!message.interactiveButtons) {
        const interactiveMessage = {
            nativeFlowMessage: Types_1.WAProto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                buttons: (0, require('./button-detection').buildInteractiveButtons)(message.interactiveButtons),
            })
        };
        if ('text' in message) {
            interactiveMessage.body = {
                text: message.text
            };
        } else if ('caption' in message) {
            interactiveMessage.body = {
                text: message.caption
            };
            interactiveMessage.header = {
                title: message.title,
                subtitle: message.subtitle,
                hasMediaAttachment: (_j = message === null || message === void 0 ? void 0 : message.media) !== null && _j !== void 0 ? _j : false,
            };
            Object.assign(interactiveMessage.header, m);
        }
        if ('footer' in message && !!message.footer) {
            interactiveMessage.footer = {
                text: message.footer
            };
        }
        if ('title' in message && !!message.title) {
            interactiveMessage.header = {
                title: message.title,
                subtitle: message.subtitle,
                hasMediaAttachment: (_k = message === null || message === void 0 ? void 0 : message.media) !== null && _k !== void 0 ? _k : false,
            };
            Object.assign(interactiveMessage.header, m);
        }
        if ('contextInfo' in message && !!message.contextInfo) {
            interactiveMessage.contextInfo = message.contextInfo;
        }
        if ('mentions' in message && !!message.mentions) {
            interactiveMessage.contextInfo = { mentionedJid: message.mentions };
        }
        if (message.limitedTimeOffer) {
            interactiveMessage.nativeFlowMessage.messageParamsJson = (0, require('./interactive-messages').mergeLimitedTimeOfferParams)(message.limitedTimeOffer, interactiveMessage.nativeFlowMessage.messageParamsJson);
        }
        if (message.copyButtonFormat && message.copyButtonFormat !== 'auto') {
            m = (0, require('./interactive-messages').applyCopyButtonFormat)({ interactiveMessage }, message.copyButtonFormat, options.logger);
        }
        else {
            m = { interactiveMessage };
        }
    }
    if ('shop' in message && !!message.shop) {
        const interactiveMessage = {
            shopStorefrontMessage: Types_1.WAProto.Message.InteractiveMessage.ShopMessage.fromObject({
                surface: message.shop,
                id: message.id
            })
        };
        if ('text' in message) {
            interactiveMessage.body = {
                text: message.text
            };
        } else if ('caption' in message) {
            interactiveMessage.body = {
                text: message.caption
            };
            interactiveMessage.header = {
                title: message.title,
                subtitle: message.subtitle,
                hasMediaAttachment: (_l = message === null || message === void 0 ? void 0 : message.media) !== null && _l !== void 0 ? _l : false,
            };
            Object.assign(interactiveMessage.header, m);
        }
        if ('footer' in message && !!message.footer) {
            interactiveMessage.footer = {
                text: message.footer
            };
        }
        if ('title' in message && !!message.title) {
            interactiveMessage.header = {
                title: message.title,
                subtitle: message.subtitle,
                hasMediaAttachment: (_m = message === null || message === void 0 ? void 0 : message.media) !== null && _m !== void 0 ? _m : false,
            };
            Object.assign(interactiveMessage.header, m);
        }
        if ('contextInfo' in message && !!message.contextInfo) {
            interactiveMessage.contextInfo = message.contextInfo;
        }
        if ('mentions' in message && !!message.mentions) {
            interactiveMessage.contextInfo = { mentionedJid: message.mentions };
        }
        m = { interactiveMessage };
    }
    

    

    if ('carousel' in message && Array.isArray(message.carousel) && message.carousel.length) {
        const toNativeFlowButtons = (buttons = []) => buttons.map(btn => {
            if (btn.name && btn.buttonParamsJson !== undefined) return { name: btn.name, buttonParamsJson: btn.buttonParamsJson };
            if (btn.buttonId || btn.id) return { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: btn.displayText || btn.buttonText || btn.id || btn.buttonId, id: btn.id || btn.buttonId }) };
            return { name: btn.name || 'quick_reply', buttonParamsJson: btn.buttonParamsJson || JSON.stringify(btn) };
        });
        const cards = message.carousel.map(card => ({
            body: card.body ? { text: card.body } : undefined,
            footer: card.footer ? { text: card.footer } : undefined,
            header: { title: card.title || '', hasMediaAttachment: !!card.image, ...(card.image ? { imageMessage: { url: card.image } } : {}) },
            nativeFlowMessage: { buttons: toNativeFlowButtons(card.buttons), messageParamsJson: '' }
        }));
        m = { interactiveMessage: { body: message.text ? { text: message.text } : undefined, footer: message.footer ? { text: message.footer } : undefined, carouselMessage: { cards, messageVersion: 1 } } };
    }
    if ('links' in message && Array.isArray(message.links) && message.links.length) {
        const linkResult = require('./rich-messages').generateLinkContent(message.text || message.caption || '', message.links, message.quoted || options?.quoted, {
            ...(message.linkOptions || {}),
            footer: message.linkOptions?.footer ?? message.footer
        });
        m = linkResult.message;
    }
    const viewOnceVersion = message.viewOnceVersion;
    if ('viewOnce' in message && !!message.viewOnce && viewOnceVersion !== 'v2' && viewOnceVersion !== 'v2Extension') {
        const innerKeyNow = Object.keys(m)[0];
        const inlineOk = ['imageMessage', 'videoMessage', 'audioMessage', 'ptvMessage', 'extendedTextMessage'].includes(innerKeyNow);
        if ((viewOnceVersion === 'inline' || viewOnceVersion === 'auto') && inlineOk) {
            m[innerKeyNow] = { ...m[innerKeyNow], viewOnce: true };
        } else {
            m = { viewOnceMessage: { message: m } };
        }
    }
    if ('mentions' in message && ((_o = message.mentions) === null || _o === void 0 ? void 0 : _o.length)) {
        const [messageType] = Object.keys(m);
        m[messageType].contextInfo = m[messageType] || {};
        m[messageType].contextInfo.mentionedJid = message.mentions;
    }
    if ('edit' in message) {
        m = {
            protocolMessage: {
                key: message.edit,
                editedMessage: m,
                timestampMs: Date.now(),
                type: Types_1.WAProto.Message.ProtocolMessage.Type.MESSAGE_EDIT
            }
        };
    }
    if ('contextInfo' in message && !!message.contextInfo) {
        const [messageType] = Object.keys(m);
        m[messageType] = m[messageType] || {};
        m[messageType].contextInfo = message.contextInfo;
    }
    

    if (m.stickerMessage?.audioMessage && !(0, require('./sticker-sound').canCarryStickerSound)(options.jid)) {
        delete m.stickerMessage.audioMessage;
    }
    m = (0, require('./sticker-sound').wrapSoundSticker)(m);
    const wantV2Ext = ('viewOnceV2Extension' in message && !!message.viewOnceV2Extension) || message.viewOnceVersion === 'v2Extension';
    const wantV2 = ('viewOnceV2' in message && !!message.viewOnceV2) || message.viewOnceVersion === 'v2';
    if (wantV2Ext || wantV2) {
        const innerType = Object.keys(m)[0];
        const inner = m[innerType];
        if (inner && typeof inner === 'object') {
            if (innerType === 'extendedTextMessage') {
                inner.viewOnce = true;
            }
            if (innerType === 'extendedTextMessage' || 'contextInfo' in inner) {
                inner.contextInfo = inner.contextInfo || {};
                if (inner.contextInfo.forwardingScore === undefined) {
                    inner.contextInfo.forwardingScore = 1;
                }
                if (inner.contextInfo.isForwarded === undefined) {
                    inner.contextInfo.isForwarded = true;
                }
            }
        }
        const messageContextInfo = m.messageContextInfo;
        if (messageContextInfo) {
            delete m.messageContextInfo;
        }
        m = wantV2Ext
            ? { viewOnceMessageV2Extension: { message: m } }
            : { viewOnceMessageV2: { message: m } };
        if (messageContextInfo) {
            m.messageContextInfo = messageContextInfo;
        }
    }
    if (options?.groupStatus) {
        if (options.jid && !(0, require('../WABinary').isJidGroup)(options.jid)) {
            throw new boom_1.Boom('Group statuses can only be sent to a group', { statusCode: 400 });
        }
        m = require('./group-status').wrapGroupStatusMessage(m);
    }
    const result = Types_1.WAProto.Message.fromObject(m);
    if (richEdit) {
        Object.defineProperty(result, '__richEdit', {
            value: richEdit,
            enumerable: false,
            configurable: true
        });
    }
    return result;
};
exports.generateWAMessageContent = generateWAMessageContent;
const generateWAMessageFromContent = (jid, message, options) => {
    

    

    if (!options.timestamp) {
        options.timestamp = new Date();
    }
    const innerMessage = (0, exports.normalizeMessageContent)(message);
    const rawEphemeral = options.ephemeralExpiration !== undefined ? Number(options.ephemeralExpiration) : 0;
    const ephemeralExpiration = Number.isFinite(rawEphemeral) && rawEphemeral > 0 ? rawEphemeral : 0;
    const hasTimer = !(0, WABinary_1.isJidNewsLetter)(jid) && (ephemeralExpiration > 0 || options.ephemeralSettingTimestamp !== undefined || !!options.disappearingMode);
    if (hasTimer && typeof innerMessage.conversation === 'string') {
        innerMessage.extendedTextMessage = { text: innerMessage.conversation };
        delete innerMessage.conversation;
    }
    const key = (0, exports.getContentType)(innerMessage);
    const timestamp = (0, generics_1.unixTimestampSeconds)(options.timestamp);
    const { quoted, userJid } = options;
    if (quoted && !(0, WABinary_1.isJidNewsLetter)(jid)) {
        const participant = quoted.key.fromMe ? userJid : (quoted.participant || quoted.key.participant || quoted.key.remoteJid);
        let quotedMsg = (0, exports.normalizeMessageContent)(quoted.message);
        const msgType = (0, exports.getContentType)(quotedMsg);
        

        quotedMsg = WAProto_1.proto.Message.fromObject({ [msgType]: quotedMsg[msgType] });
        const quotedContent = quotedMsg[msgType];
        if (typeof quotedContent === 'object' && quotedContent && 'contextInfo' in quotedContent) {
            delete quotedContent.contextInfo;
        }
        const contextInfo = innerMessage[key].contextInfo || {};
        contextInfo.participant = (0, WABinary_1.jidNormalizedUser)(participant);
        contextInfo.stanzaId = quoted.key.id;
        contextInfo.quotedMessage = quotedMsg;
        

        

        if (jid !== quoted.key.remoteJid) {
            contextInfo.remoteJid = quoted.key.remoteJid;
        }
        innerMessage[key].contextInfo = contextInfo;
    }
    if (hasTimer && key !== 'protocolMessage' && key !== 'ephemeralMessage') {
        const targetPayload = innerMessage[key];
        if (targetPayload && typeof targetPayload === 'object') {
            const context = { ...targetPayload.contextInfo };
            if (ephemeralExpiration > 0)
                context.expiration = ephemeralExpiration;
            else if (options.ephemeralExpiration !== undefined)
                delete context.expiration;
            if (options.ephemeralSettingTimestamp !== undefined)
                context.ephemeralSettingTimestamp = options.ephemeralSettingTimestamp;
            if (options.disappearingMode)
                context.disappearingMode = options.disappearingMode;
            targetPayload.contextInfo = context;
        }
    }
    message = Types_1.WAProto.Message.fromObject(message);
    const messageJSON = {
        key: {
            remoteJid: jid,
            fromMe: true,
            id: (options === null || options === void 0 ? void 0 : options.messageId) || (0, generics_1.generateMessageID)(),
        },
        message: message,
        messageTimestamp: timestamp,
        messageStubParameters: [],
        participant: (0, WABinary_1.isJidGroup)(jid) || (0, WABinary_1.isJidStatusBroadcast)(jid) ? userJid : undefined,
        status: Types_1.WAMessageStatus.PENDING
    };
    return Types_1.WAProto.WebMessageInfo.fromObject(messageJSON);
};
exports.generateWAMessageFromContent = generateWAMessageFromContent;
const generateWAMessage = async (jid, content, options) => {
    var _a;
    

    options.logger = (_a = options === null || options === void 0 ? void 0 : options.logger) === null || _a === void 0 ? void 0 : _a.child({ msgId: options.messageId });
    const generatedContent = await (0, exports.generateWAMessageContent)(content, { newsletter: (0, WABinary_1.isJidNewsLetter)(jid), jid, ...options });
    const result = (0, exports.generateWAMessageFromContent)(jid, generatedContent, options);
    

    const richEdit = generatedContent === null || generatedContent === void 0 ? void 0 : generatedContent.__richEdit;
    if (richEdit) {
        const conn = options.conn || options.socket || globalThis.__IDAM_RICH_CONN__;
        if (conn && typeof conn.relayMessage === 'function') {
            Promise.resolve().then(async () => {
                if (richEdit.delay > 0) {
                    await new Promise(resolve => setTimeout(resolve, richEdit.delay));
                }
                const editedContent = await (0, exports.generateWAMessageContent)({ richMessage: richEdit.content }, { newsletter: (0, WABinary_1.isJidNewsLetter)(jid), ...options });
                await conn.relayMessage(jid, {
                    botForwardedMessage: {
                        message: {
                            protocolMessage: {
                                key: result.key,
                                type: Types_1.WAProto.Message.ProtocolMessage.Type.MESSAGE_EDIT,
                                timestampMs: Date.now(),
                                editedMessage: editedContent
                            }
                        }
                    }
                }, {
                    messageId: (0, generics_1.generateMessageID)()
                });
            }).catch(error => {
                var _a, _b;
                (_b = (_a = options.logger) === null || _a === void 0 ? void 0 : _a.error) === null || _b === void 0 ? void 0 : _b.call(_a, { err: error }, 'richMessage edit failed');
            });
        }
        else {
            (_a = options.logger) === null || _a === void 0 ? void 0 : _a.warn('richMessage.editrich ignored: no connection (options.conn / setRichMessageConnection)');
        }
    }
    return result;
};
exports.generateWAMessage = generateWAMessage;
 
const getContentType = (content) => {
    if (content) {
        const keys = Object.keys(content);
        const key = keys.find(k => (k === 'conversation' || k.includes('Message')) && k !== 'senderKeyDistributionMessage');
        return key;
    }
};
exports.getContentType = getContentType;

const getPollCreationMessage = (message) => {
    const content = (0, exports.normalizeMessageContent)(message);
    const inner = content?.pollCreationMessageV4?.message
        ? (0, exports.normalizeMessageContent)(content.pollCreationMessageV4.message)
        : content;
    return (inner?.pollCreationMessageV6 ||
        inner?.pollCreationMessageV5 ||
        inner?.pollCreationMessageV3 ||
        inner?.pollCreationMessageV2 ||
        inner?.pollCreationMessage ||
        undefined);
};
exports.getPollCreationMessage = getPollCreationMessage;
 
const normalizeMessageContent = (content) => {
    if (!content) {
        return undefined;
    }
    

    for (let i = 0; i < 5; i++) {
        const inner = getFutureProofMessage(content);
        if (!inner) {
            break;
        }
        content = inner.message;
    }
    return content;
    function getFutureProofMessage(message) {
        return ((message === null || message === void 0 ? void 0 : message.ephemeralMessage)
            || (message === null || message === void 0 ? void 0 : message.viewOnceMessage)
            || (message === null || message === void 0 ? void 0 : message.documentWithCaptionMessage)
            || (message === null || message === void 0 ? void 0 : message.viewOnceMessageV2)
            || (message === null || message === void 0 ? void 0 : message.viewOnceMessageV2Extension)
            || (message === null || message === void 0 ? void 0 : message.editedMessage)
            || (message === null || message === void 0 ? void 0 : message.associatedChildMessage)
            || (message === null || message === void 0 ? void 0 : message.groupStatusMessage)
            || (message === null || message === void 0 ? void 0 : message.groupStatusMessageV2)
            || (message === null || message === void 0 ? void 0 : message.botForwardedMessage));
    }
};
exports.normalizeMessageContent = normalizeMessageContent;
 
const extractMessageContent = (content) => {
    var _a, _b, _c, _d, _e, _f;
    const extractFromTemplateMessage = (msg) => {
        if (msg.imageMessage) {
            return { imageMessage: msg.imageMessage };
        }
        else if (msg.documentMessage) {
            return { documentMessage: msg.documentMessage };
        }
        else if (msg.videoMessage) {
            return { videoMessage: msg.videoMessage };
        }
        else if (msg.locationMessage) {
            return { locationMessage: msg.locationMessage };
        }
        else {
            return {
                conversation: 'contentText' in msg
                    ? msg.contentText
                    : ('hydratedContentText' in msg ? msg.hydratedContentText : '')
            };
        }
    };
    content = (0, exports.normalizeMessageContent)(content);
    if (content === null || content === void 0 ? void 0 : content.buttonsMessage) {
        return extractFromTemplateMessage(content.buttonsMessage);
    }
    if ((_a = content === null || content === void 0 ? void 0 : content.templateMessage) === null || _a === void 0 ? void 0 : _a.hydratedFourRowTemplate) {
        return extractFromTemplateMessage((_b = content === null || content === void 0 ? void 0 : content.templateMessage) === null || _b === void 0 ? void 0 : _b.hydratedFourRowTemplate);
    }
    if ((_c = content === null || content === void 0 ? void 0 : content.templateMessage) === null || _c === void 0 ? void 0 : _c.hydratedTemplate) {
        return extractFromTemplateMessage((_d = content === null || content === void 0 ? void 0 : content.templateMessage) === null || _d === void 0 ? void 0 : _d.hydratedTemplate);
    }
    if ((_e = content === null || content === void 0 ? void 0 : content.templateMessage) === null || _e === void 0 ? void 0 : _e.fourRowTemplate) {
        return extractFromTemplateMessage((_f = content === null || content === void 0 ? void 0 : content.templateMessage) === null || _f === void 0 ? void 0 : _f.fourRowTemplate);
    }
    return content;
};
exports.extractMessageContent = extractMessageContent;
 
const getDevice = (id) => /^3A.{18}$/.test(id) ? 'ios' : /^3E.{20}$/.test(id) ? 'web' : /^(.{21}|.{32})$/.test(id) ? 'android' : /^.{18}$/.test(id) ? 'desktop' : 'unknown';
exports.getDevice = getDevice;
 
const updateMessageWithReceipt = (msg, receipt) => {
    msg.userReceipt = msg.userReceipt || [];
    const recp = msg.userReceipt.find(m => m.userJid === receipt.userJid);
    if (recp) {
        Object.assign(recp, receipt);
    }
    else {
        msg.userReceipt.push(receipt);
    }
};
exports.updateMessageWithReceipt = updateMessageWithReceipt;
 
const updateMessageWithReaction = (msg, reaction) => {
    const authorID = (0, generics_1.getKeyAuthor)(reaction.key);
    const reactions = (msg.reactions || [])
        .filter(r => (0, generics_1.getKeyAuthor)(r.key) !== authorID);
    if (reaction.text) {
        reactions.push(reaction);
    }
    msg.reactions = reactions;
};
exports.updateMessageWithReaction = updateMessageWithReaction;
 
const updateMessageWithPollUpdate = (msg, update) => {
    var _a, _b;
    const authorID = (0, generics_1.getKeyAuthor)(update.pollUpdateMessageKey);
    const reactions = (msg.pollUpdates || [])
        .filter(r => (0, generics_1.getKeyAuthor)(r.pollUpdateMessageKey) !== authorID);
    if ((_b = (_a = update.vote) === null || _a === void 0 ? void 0 : _a.selectedOptions) === null || _b === void 0 ? void 0 : _b.length) {
        reactions.push(update);
    }
    msg.pollUpdates = reactions;
};
exports.updateMessageWithPollUpdate = updateMessageWithPollUpdate;
 
function getAggregateVotesInPollMessage({ message, pollUpdates }, meId) {
    var _a, _b, _c;
    const opts = ((_a = message === null || message === void 0 ? void 0 : message.pollCreationMessage) === null || _a === void 0 ? void 0 : _a.options) || ((_b = message === null || message === void 0 ? void 0 : message.pollCreationMessageV2) === null || _b === void 0 ? void 0 : _b.options) || ((_c = message === null || message === void 0 ? void 0 : message.pollCreationMessageV3) === null || _c === void 0 ? void 0 : _c.options) || [];
    const voteHashMap = opts.reduce((acc, opt) => {
        const hash = (0, crypto_2.sha256)(Buffer.from(opt.optionName || '')).toString();
        acc[hash] = {
            name: opt.optionName || '',
            voters: []
        };
        return acc;
    }, {});
    for (const update of pollUpdates || []) {
        const { vote } = update;
        if (!vote) {
            continue;
        }
        for (const option of vote.selectedOptions || []) {
            const hash = option.toString();
            let data = voteHashMap[hash];
            if (!data) {
                voteHashMap[hash] = {
                    name: 'Unknown',
                    voters: []
                };
                data = voteHashMap[hash];
            }
            voteHashMap[hash].voters.push((0, generics_1.getKeyAuthor)(update.pollUpdateMessageKey, meId));
        }
    }
    return Object.values(voteHashMap);
}
exports.getAggregateVotesInPollMessage = getAggregateVotesInPollMessage;
 
const aggregateMessageKeysNotFromMe = (keys) => {
    const keyMap = {};
    for (const { remoteJid, id, participant, fromMe } of keys) {
        if (!fromMe) {
            const uqKey = `${remoteJid}:${participant || ''}`;
            if (!keyMap[uqKey]) {
                keyMap[uqKey] = {
                    jid: remoteJid,
                    participant: participant,
                    messageIds: []
                };
            }
            keyMap[uqKey].messageIds.push(id);
        }
    }
    return Object.values(keyMap);
};
exports.aggregateMessageKeysNotFromMe = aggregateMessageKeysNotFromMe;
const REUPLOAD_REQUIRED_STATUS = [410, 404];
 
const downloadMediaMessage = async (message, type, options, ctx) => {
    const result = await downloadMsg()
        .catch(async (error) => {
        var _a;
        if (ctx) {
            if (axios_1.default.isAxiosError(error)) {
                

                if (REUPLOAD_REQUIRED_STATUS.includes((_a = error.response) === null || _a === void 0 ? void 0 : _a.status)) {
                    ctx.logger.info({ key: message.key }, 'sending reupload media request...');
                    

                    message = await ctx.reuploadRequest(message);
                    const result = await downloadMsg();
                    return result;
                }
            }
        }
        throw error;
    });
    return result;
    async function downloadMsg() {
        const mContent = (0, exports.extractMessageContent)(message.message);
        if (!mContent) {
            throw new boom_1.Boom('No message present', { statusCode: 400, data: message });
        }
        const contentType = (0, exports.getContentType)(mContent);
        let mediaType = contentType === null || contentType === void 0 ? void 0 : contentType.replace('Message', '');
        const media = mContent[contentType];
        if (!media || typeof media !== 'object' || (!('url' in media) && !('thumbnailDirectPath' in media))) {
            throw new boom_1.Boom(`"${contentType}" message is not a media message`);
        }
        let download;
        if ('thumbnailDirectPath' in media && !('url' in media)) {
            download = {
                directPath: media.thumbnailDirectPath,
                mediaKey: media.mediaKey
            };
            mediaType = 'thumbnail-link';
        }
        else {
            download = media;
        }
        const stream = await (0, messages_media_1.downloadContentFromMessage)(download, mediaType, options);
        if (type === 'buffer') {
            const bufferArray = [];
            for await (const chunk of stream) {
                bufferArray.push(chunk);
            }
            return Buffer.concat(bufferArray);
        }
        return stream;
    }
};
exports.downloadMediaMessage = downloadMediaMessage;
 
const assertMediaContent = (content) => {
    content = (0, exports.extractMessageContent)(content);
    const mediaContent = (content === null || content === void 0 ? void 0 : content.documentMessage)
        || (content === null || content === void 0 ? void 0 : content.imageMessage)
        || (content === null || content === void 0 ? void 0 : content.videoMessage)
        || (content === null || content === void 0 ? void 0 : content.audioMessage)
        || (content === null || content === void 0 ? void 0 : content.stickerMessage);
    if (!mediaContent) {
        throw new boom_1.Boom('given message is not a media message', {
            statusCode: 400, 
            data: content
        });
    }
    return mediaContent;
};
exports.assertMediaContent = assertMediaContent;
 
async function processLocationThumbnail(input, options = {}) {
    const { maxWidth = 300, maxHeight = 300, quality = 80 } = options;
    let buffer;
    if (typeof input === 'string' && (input.startsWith('http://') || input.startsWith('https://'))) {
        const resp = await axios_1.default.get(input, { responseType: 'arraybuffer' });
        buffer = Buffer.from(resp.data);
    }
    else if (typeof input === 'string') {
        buffer = await fs_1.promises.readFile(input);
    }
    else if (Buffer.isBuffer(input)) {
        buffer = input;
    }
    else {
        throw new Error('thumbnail must be URL, path or Buffer');
    }
    const Jimp = loadJimp();
    const image = await Jimp.read(buffer);
    try {
        image.scaleToFit({ w: maxWidth, h: maxHeight });
    }
    catch {
        image.scaleToFit(maxWidth, maxHeight);
    }
    if (typeof image.quality === 'function') {
        try { image.quality(quality); } catch {}
    }
    const mime = Jimp.MIME_JPEG || Jimp.JimpMime?.jpeg || 'image/jpeg';
    return typeof image.getBufferAsync === 'function'
        ? await image.getBufferAsync(mime)
        : await image.getBuffer(mime);
}
exports.processLocationThumbnail = processLocationThumbnail;
 
function normalizeAlbumItem(item) {
    if (!item || typeof item !== 'object') return item;
    if ('image' in item || 'video' in item) return item;
    if (item.type === 'image') return { image: item.data || item.image || item.content || {}, ...(item.caption ? { caption: item.caption } : {}) };
    if (item.type === 'video') return { video: item.data || item.video || item.content || {}, ...(item.caption ? { caption: item.caption } : {}) };
    return item;
}

async function prepareAlbumMessageContent(jid, albums, options) {
    if (!Array.isArray(albums)) {
        throw new Error('albums must be an array containing media objects.');
    }
    if (albums.length === 0) {
        throw new Error('albums cannot be empty. At least one media item is required.');
    }
    albums = albums.map(item => normalizeAlbumItem(item));
    const validCount = albums.filter((m) => 'image' in m || 'video' in m).length;
    if (validCount === 0) {
        throw new Error('albums contains no valid media. Use \'image\' or \'video\' keys.');
    }
    let mediaMsg;
    const message = [];
    const albumMsg = generateWAMessageFromContent(jid, {
        albumMessage: {
            expectedImageCount: albums.filter((item) => 'image' in item).length,
            expectedVideoCount: albums.filter((item) => 'video' in item).length,
        },
    }, options);
    await options.conn.relayMessage(jid, albumMsg.message, {
        messageId: albumMsg.key.id,
    });
    for (const media of albums) {
        let content = {};
        if ('image' in media) {
            content = { image: media.image };
        }
        else if ('video' in media) {
            content = { video: media.video };
        }
        else {
            continue;
        }
        mediaMsg = await generateWAMessage(jid, { ...content, ...media }, {
            userJid: options.userJid,
            upload: async (encFilePath, opts) => {
                const up = await options.conn.waUploadToServer(encFilePath, {
                    ...opts,
                    newsletter: (0, WABinary_1.isJidNewsLetter)(jid),
                });
                return up;
            },
            ...options,
        });
        if (mediaMsg) {
            mediaMsg.message.messageContextInfo = {
                messageSecret: (0, crypto_1.randomBytes)(32),
                messageAssociation: {
                    associationType: WAProto_1.proto.MessageAssociation.AssociationType.MEDIA_ALBUM,
                    parentMessageKey: albumMsg.key,
                },
            };
        }
        message.push(mediaMsg);
    }
    return message;
}
exports.prepareAlbumMessageContent = prepareAlbumMessageContent;
exports.normalizeAlbumItem = normalizeAlbumItem;
 
const toJid = (id) => {
    if (!id) return '';
    if (id.endsWith('@lid')) return id;
    if (id.includes('@')) return id;
    return `${id}@s.whatsapp.net`;
};
exports.toJid = toJid;
 
const setRichMessageConnection = (conn) => {
    globalThis.__IDAM_RICH_CONN__ = conn;
    return conn;
};
exports.setRichMessageConnection = setRichMessageConnection;
 
const hashImagePollOption = (optionName, fileSha256) => {
    const nameHash = (0, crypto_2.sha256)(Buffer.from(String(optionName), 'utf-8')).toString('hex');
    const mediaHashB64 = fileSha256 ? Buffer.from(fileSha256).toString('base64') : '';
    return (0, crypto_2.sha256)(Buffer.from(nameHash + mediaHashB64, 'utf-8')).toString('hex');
};
exports.hashImagePollOption = hashImagePollOption;
 
const generateWAMessageFromImagePoll = async (jid, content, relay, options) => {
    var _a, _b;
    const selectableCount = (_a = content.selectableCount) !== null && _a !== void 0 ? _a : 1;
    const prepared = [];
    const pollOptions = [];
    for (const opt of content.options) {
        const media = await prepareWAMessageMedia({ image: opt.image }, options);
        prepared.push(media);
        pollOptions.push({
            optionName: opt.name,
            optionHash: hashImagePollOption(opt.name, (_b = media.imageMessage) === null || _b === void 0 ? void 0 : _b.fileSha256)
        });
    }
    const pollProtoContent = await generateWAMessageContent({
        imagePoll: {
            name: content.name,
            selectableCount,
            options: pollOptions,
            messageSecret: content.messageSecret
        }
    }, options);
    const poll = generateWAMessageFromContent(jid, pollProtoContent, options);
    

    

    await relay(poll.message, {
        messageId: poll.key.id,
        additionalNodes: [{ tag: 'meta', attrs: { polltype: 'creation', contenttype: 'image' } }]
    });
    for (const media of prepared) {
        const optionProtoContent = Types_1.WAProto.Message.fromObject({
            pollCreationOptionImageMessage: { message: media },
            messageContextInfo: {
                messageAssociation: {
                    associationType: WAProto_1.proto.MessageAssociation.AssociationType.MEDIA_POLL,
                    parentMessageKey: poll.key
                }
            }
        });
        const optionMsg = generateWAMessageFromContent(jid, optionProtoContent, options);
        await relay(optionMsg.message, {
            messageId: optionMsg.key.id,
            additionalNodes: [{ tag: 'meta', attrs: { message_association_type: 'media_poll' } }]
        });
    }
    return poll;
};
exports.generateWAMessageFromImagePoll = generateWAMessageFromImagePoll;



const hasNonNullishProperty = (message, key) => {
    return (typeof message === 'object' &&
        message !== null &&
        key in message &&
        message[key] !== null &&
        message[key] !== undefined);
};
exports.hasNonNullishProperty = hasNonNullishProperty;
 
const updateMessageWithEventResponse = (msg, update) => {
    const authorID = (0, generics_1.getKeyAuthor)(update.eventResponseMessageKey);
    const responses = (msg.eventResponses || [])
        .filter(r => (0, generics_1.getKeyAuthor)(r.eventResponseMessageKey) !== authorID);
    responses.push(update);
    msg.eventResponses = responses;
};
exports.updateMessageWithEventResponse = updateMessageWithEventResponse;
 
function getAggregateResponsesInEventMessage({ eventResponses }, meId) {
    const responseTypes = ['GOING', 'NOT_GOING', 'MAYBE'];
    const responseMap = {};
    for (const type of responseTypes) {
        responseMap[type] = { response: type, responders: [] };
    }
    for (const update of eventResponses || []) {
        const responseType = update.eventResponse || 'UNKNOWN';
        if (responseType !== 'UNKNOWN' && responseMap[responseType]) {
            responseMap[responseType].responders.push((0, generics_1.getKeyAuthor)(update.eventResponseMessageKey, meId));
        }
    }
    return Object.values(responseMap);
}
exports.getAggregateResponsesInEventMessage = getAggregateResponsesInEventMessage;

const applyMentionAllToMessage = (message, jids) => {
    const MENTIONABLE_KEYS = [
        'extendedTextMessage',
        'imageMessage',
        'videoMessage',
        'documentMessage',
        'audioMessage',
        'stickerMessage',
        'contactMessage',
        'contactsArrayMessage',
        'locationMessage',
        'liveLocationMessage'
    ];
    const uniqueJids = [...new Set(jids || [])];
    if (!uniqueJids.length) return false;
    for (const key of MENTIONABLE_KEYS) {
        const content = message?.[key];
        if (content && typeof content === 'object') {
            const existing = content.contextInfo?.mentionedJid || [];
            content.contextInfo = {
                ...(content.contextInfo || {}),
                mentionedJid: [...new Set([...existing, ...uniqueJids])]
            };
            return true;
        }
    }
    return false;
};
exports.applyMentionAllToMessage = applyMentionAllToMessage;
