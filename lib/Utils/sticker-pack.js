"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeStickerPack = exports.prepareStickerPackMessage = exports.buildStoredZip = exports.MAX_STICKER_PACK_SOURCE_BYTES = exports.MAX_STICKER_PACK_ENTRY_BYTES = exports.MAX_STICKER_PACK_EMOJIS = exports.MAX_STICKERS_PER_PACK = void 0;
const boom_1 = require("@hapi/boom");
const crypto_1 = require("crypto");
const WABinary_1 = require("../WABinary");
const crypto_2 = require("./crypto");
const generics_1 = require("./generics");
const media_image_1 = require("./media-image");
const messages_media_1 = require("./messages-media");

const MAX_STICKERS_PER_PACK = 60;
exports.MAX_STICKERS_PER_PACK = MAX_STICKERS_PER_PACK;
const MAX_STICKER_PACK_EMOJIS = MAX_STICKERS_PER_PACK * 3;
exports.MAX_STICKER_PACK_EMOJIS = MAX_STICKER_PACK_EMOJIS;
const MAX_STICKER_PACK_ENTRY_BYTES = 1024 * 1024;
exports.MAX_STICKER_PACK_ENTRY_BYTES = MAX_STICKER_PACK_ENTRY_BYTES;
const MAX_STICKER_PACK_SOURCE_BYTES = 16 * 1024 * 1024;
exports.MAX_STICKER_PACK_SOURCE_BYTES = MAX_STICKER_PACK_SOURCE_BYTES;

const PREVIEW_SIZE = 600;
const PREVIEW_CELL = 250;
const PREVIEW_PADDING = 25;
const PREVIEW_GAP = 50;
const PREVIEW_GRID_COUNT = 4;
const TRAY_ICON_SIZE = 252;
const STICKER_SIZE = 512;

const PACK_ID_REGEX = /^[A-Za-z0-9._-]{1,128}$/;
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };
const WEBP_ANIMATION_HEADER_LENGTH = 21;

const isWebp = (buffer) => buffer.length >= 12 && buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP';

const isPng = (buffer) => buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));

const isAnimatedWebp = (buffer) => buffer.length >= WEBP_ANIMATION_HEADER_LENGTH &&
    buffer.toString('latin1', 0, 4) === 'RIFF' &&
    buffer.toString('latin1', 8, 12) === 'WEBP' &&
    buffer.toString('latin1', 12, 16) === 'VP8X' &&
    (buffer[20] & 0x02) !== 0;

const loadImageLibrary = async () => (0, media_image_1.getImageProcessingLibrary)().catch(() => undefined);

const getSharp = (lib) => lib && 'sharp' in lib && typeof lib.sharp?.default === 'function' ? lib.sharp.default : undefined;

const readMedia = async (label, media, options, maxBytes, maxWebpBytes = maxBytes) => {
    const { stream } = await messages_media_1.getStream(media, options.options);
    const chunks = [];
    let length = 0;
    let limit = maxBytes;
    let sniffed = false;
    try {
        for await (const chunk of stream) {
            const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
            chunks.push(buffer);
            length += buffer.length;
            if (!sniffed && length >= 12) {
                sniffed = true;
                if (isWebp(Buffer.concat(chunks).subarray(0, 12))) {
                    limit = Math.min(limit, maxWebpBytes);
                }
            }
            if (length > limit) {
                throw new boom_1.Boom(`${label} is over ${limit} bytes; at most ${limit / (1024 * 1024)} MB is read`, { statusCode: 400 });
            }
        }
    }
    finally {
        stream.destroy();
    }
    return Buffer.concat(chunks, length);
};

let crcTable;
const crc32 = (data) => {
    if (!crcTable) {
        crcTable = new Uint32Array(256);
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) {
                c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
            }
            crcTable[n] = c >>> 0;
        }
    }
    let crc = 0xffffffff;
    for (const byte of data) {
        crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
};

const DOS_DATE = (1 << 5) | 1;

const buildStoredZip = (entries) => {
    const locals = [];
    const centrals = [];
    const names = new Set();
    let offset = 0;
    for (const { name, data } of entries) {
        if (names.has(name)) {
            throw new boom_1.Boom(`duplicate ZIP entry "${name}"`, { statusCode: 400 });
        }
        names.add(name);
        const nameBytes = Buffer.from(name, 'utf8');
        const crc = crc32(data);
        const local = Buffer.alloc(30);
        local.writeUInt32LE(0x04034b50, 0);
        local.writeUInt16LE(20, 4);
        local.writeUInt16LE(0, 6);
        local.writeUInt16LE(0, 8);
        local.writeUInt16LE(0, 10);
        local.writeUInt16LE(DOS_DATE, 12);
        local.writeUInt32LE(crc, 14);
        local.writeUInt32LE(data.length, 18);
        local.writeUInt32LE(data.length, 22);
        local.writeUInt16LE(nameBytes.length, 26);
        local.writeUInt16LE(0, 28);
        const central = Buffer.alloc(46);
        central.writeUInt32LE(0x02014b50, 0);
        central.writeUInt16LE(20, 4);
        central.writeUInt16LE(20, 6);
        central.writeUInt16LE(0, 8);
        central.writeUInt16LE(0, 10);
        central.writeUInt16LE(DOS_DATE, 14);
        central.writeUInt32LE(crc, 16);
        central.writeUInt32LE(data.length, 20);
        central.writeUInt32LE(data.length, 24);
        central.writeUInt16LE(nameBytes.length, 28);
        central.writeUInt32LE(offset, 42);
        locals.push(local, nameBytes, data);
        centrals.push(central, nameBytes);
        offset += local.length + nameBytes.length + data.length;
    }
    const centralDirectory = Buffer.concat(centrals);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(entries.length, 8);
    end.writeUInt16LE(entries.length, 10);
    end.writeUInt32LE(centralDirectory.length, 12);
    end.writeUInt32LE(offset, 16);
    return Buffer.concat([...locals, centralDirectory, end]);
};
exports.buildStoredZip = buildStoredZip;

const toStickerWebp = async (data, index, lib) => {
    if (isWebp(data)) return data;
    const sharp = getSharp(lib);
    if (!sharp) {
        throw new boom_1.Boom(`sticker ${index} is not a WebP image; install sharp to convert other formats`, { statusCode: 400 });
    }
    try {
        return await sharp(data, { animated: true })
            .resize(STICKER_SIZE, STICKER_SIZE, { fit: 'contain', background: TRANSPARENT })
            .webp()
            .toBuffer();
    }
    catch (error) {
        throw new boom_1.Boom(`sticker ${index} could not be read as an image`, { statusCode: 400, data: error });
    }
};

const toTrayIcon = async (cover, lib) => {
    const sharp = getSharp(lib);
    if (sharp) {
        return sharp(cover)
            .resize(TRAY_ICON_SIZE, TRAY_ICON_SIZE, { fit: 'contain', background: TRANSPARENT })
            .png()
            .toBuffer();
    }
    if (lib && 'jimp' in lib && typeof lib.jimp?.Jimp === 'function') {
        try {
            const image = await lib.jimp.Jimp.read(cover);
            return await image.contain({ w: TRAY_ICON_SIZE, h: TRAY_ICON_SIZE }).getBuffer('image/png');
        }
        catch (error) {
            if (!isPng(cover)) {
                throw new boom_1.Boom('the sticker pack cover could not be read as an image', { statusCode: 400, data: error });
            }
        }
    }
    if (isPng(cover)) return cover;
    throw new boom_1.Boom('the sticker pack cover must be a PNG unless sharp or jimp is installed', { statusCode: 400 });
};

const renderPreview = async (stickers, lib) => {
    const sharp = getSharp(lib);
    const [first] = stickers;
    if (!sharp || !first) return undefined;
    if (stickers.length < PREVIEW_GRID_COUNT) {
        return sharp(first).resize(PREVIEW_SIZE, PREVIEW_SIZE, { fit: 'contain', background: TRANSPARENT }).png().toBuffer();
    }
    const cells = await Promise.all(stickers.slice(0, PREVIEW_GRID_COUNT).map(async (sticker, index) => ({
        input: await sharp(sticker)
            .resize(PREVIEW_CELL, PREVIEW_CELL, { fit: 'contain', background: TRANSPARENT })
            .png()
            .toBuffer(),
        left: PREVIEW_PADDING + (index % 2) * (PREVIEW_CELL + PREVIEW_GAP),
        top: PREVIEW_PADDING + Math.floor(index / 2) * (PREVIEW_CELL + PREVIEW_GAP)
    })));
    return sharp({ create: { width: PREVIEW_SIZE, height: PREVIEW_SIZE, channels: 4, background: TRANSPARENT } })
        .composite(cells)
        .png()
        .toBuffer();
};

const validate = (pack, jid) => {
    if (jid && (0, WABinary_1.isJidNewsletter)(jid)) {
        throw new boom_1.Boom('sticker packs cannot be sent to channels', { statusCode: 400 });
    }
    if (typeof pack.name !== 'string' || !pack.name.trim()) {
        throw new boom_1.Boom('a sticker pack needs a name', { statusCode: 400 });
    }
    if (typeof pack.publisher !== 'string' || !pack.publisher.trim()) {
        throw new boom_1.Boom('a sticker pack needs a publisher', { statusCode: 400 });
    }
    if (!pack.cover) {
        throw new boom_1.Boom('a sticker pack needs a cover', { statusCode: 400 });
    }
    if (!Array.isArray(pack.stickers) || !pack.stickers.length) {
        throw new boom_1.Boom('a sticker pack needs at least one sticker', { statusCode: 400 });
    }
    if (pack.stickers.length > MAX_STICKERS_PER_PACK) {
        throw new boom_1.Boom(`a sticker pack holds at most ${MAX_STICKERS_PER_PACK} stickers, got ${pack.stickers.length}`, { statusCode: 400 });
    }
    const emojis = pack.stickers.reduce((total, sticker) => total + (sticker.emojis?.length ?? 0), 0);
    if (emojis > MAX_STICKER_PACK_EMOJIS) {
        throw new boom_1.Boom(`a sticker pack holds at most ${MAX_STICKER_PACK_EMOJIS} emojis in total, got ${emojis}`, { statusCode: 400 });
    }
    if (pack.packId !== undefined && !PACK_ID_REGEX.test(pack.packId)) {
        throw new boom_1.Boom('packId may only use letters, digits, ".", "_" and "-", up to 128 characters', { statusCode: 400 });
    }
};

const prepareStickerPackMessage = async (pack, options) => {
    validate(pack, options.jid);
    const { logger } = options;
    const lib = await loadImageLibrary();
    const coverData = await readMedia('the sticker pack cover', pack.cover, options, MAX_STICKER_PACK_SOURCE_BYTES);
    const webps = [];
    for (const [index, sticker] of pack.stickers.entries()) {
        const data = await readMedia(`sticker ${index}`, sticker.data, options, MAX_STICKER_PACK_SOURCE_BYTES, MAX_STICKER_PACK_ENTRY_BYTES);
        webps.push(await toStickerWebp(data, index, lib));
    }
    const fileNames = new Map();
    const stickers = webps.map((webp, index) => {
        if (webp.length > MAX_STICKER_PACK_ENTRY_BYTES) {
            throw new boom_1.Boom(`sticker ${index} is ${webp.length} bytes; WhatsApp takes at most 1 MB per sticker`, { statusCode: 400 });
        }
        const fileName = `${(0, crypto_2.sha256)(webp).toString('base64').replace(/\//g, '-')}.webp`;
        const duplicateOf = fileNames.get(fileName);
        if (duplicateOf !== undefined) {
            throw new boom_1.Boom(`sticker ${index} is the same image as sticker ${duplicateOf}`, { statusCode: 400 });
        }
        fileNames.set(fileName, index);
        const { emojis, accessibilityLabel } = pack.stickers[index];
        return {
            fileName,
            isAnimated: isAnimatedWebp(webp),
            emojis: emojis ?? [],
            ...(accessibilityLabel ? { accessibilityLabel } : {}),
            mimetype: 'image/webp'
        };
    });
    const stickerPackId = pack.packId ?? (0, crypto_1.randomUUID)();
    const trayIconFileName = `${stickerPackId}.png`;
    const trayIcon = await toTrayIcon(coverData, lib);
    if (trayIcon.length > MAX_STICKER_PACK_ENTRY_BYTES) {
        throw new boom_1.Boom('the sticker pack cover is larger than 1 MB', { statusCode: 400 });
    }
    const zip = buildStoredZip([
        ...stickers.map((sticker, index) => ({ name: sticker.fileName, data: webps[index] })),
        { name: trayIconFileName, data: trayIcon }
    ]);
    const preview = await renderPreview(webps, lib).catch(error => {
        logger?.warn({ err: error }, 'failed to render sticker pack preview');
        return undefined;
    });
    const packUpload = await messages_media_1.encryptedStream(zip, 'sticker-pack', { logger, opts: options.options });
    const previewUpload = preview
        ? await messages_media_1.encryptedStream(preview, 'thumbnail-sticker-pack', { logger, opts: options.options, mediaKey: packUpload.mediaKey })
        : undefined;
    const [packResult, previewResult] = await Promise.all([
        options.upload(packUpload.encWriteStream, {
            fileEncSha256B64: packUpload.fileEncSha256.toString('base64'),
            mediaType: 'sticker-pack',
            timeoutMs: options.mediaUploadTimeoutMs
        }),
        previewUpload &&
            options.upload(previewUpload.encWriteStream, {
                fileEncSha256B64: previewUpload.fileEncSha256.toString('base64'),
                mediaType: 'thumbnail-sticker-pack',
                timeoutMs: options.mediaUploadTimeoutMs
            })
    ]);
    logger?.debug?.({ stickerPackId, stickers: stickers.length }, 'uploaded sticker pack');
    if (!packResult.directPath) {
        throw new boom_1.Boom('the sticker pack upload returned no directPath', { statusCode: 500 });
    }
    const thumbnailDirectPath = previewResult?.directPath;
    if (previewResult && !thumbnailDirectPath) {
        logger?.warn?.({ stickerPackId }, 'sticker pack preview upload returned no directPath, sending without it');
    }
    return {
        stickerPackId,
        name: pack.name,
        publisher: pack.publisher,
        stickers,
        fileLength: packUpload.fileLength,
        fileSha256: packUpload.fileSha256,
        fileEncSha256: packUpload.fileEncSha256,
        mediaKey: packUpload.mediaKey,
        directPath: packResult.directPath,
        mediaKeyTimestamp: (0, generics_1.unixTimestampSeconds)(),
        ...(pack.description ? { packDescription: pack.description } : {}),
        trayIconFileName,
        ...(previewUpload && thumbnailDirectPath
            ? {
                thumbnailDirectPath,
                thumbnailSha256: previewUpload.fileSha256,
                thumbnailEncSha256: previewUpload.fileEncSha256
            }
            : {}),
        stickerPackSize: zip.length
    };
};
exports.prepareStickerPackMessage = prepareStickerPackMessage;

// Legacy IDAM helper kept for compatibility with earlier modded packs.
const DEFAULT_EMOJIS = ['\u{1F600}', '\u{1F602}', '\u{1F60D}', '\u{1F525}', '\u{1F44D}', '\u{1F389}', '\u{1F60E}', '\u{1F929}', '\u{1F4AF}', '\u{1F973}'];
const normalizeSticker = (entry, index) => {
    if (Buffer.isBuffer(entry) || (entry && typeof entry === 'object' && 'url' in entry && !('sticker' in entry) && !('data' in entry))) {
        return {
            sticker: entry,
            emojis: [DEFAULT_EMOJIS[index % DEFAULT_EMOJIS.length]],
            accessibilityLabel: ''
        };
    }
    return {
        sticker: entry.sticker || entry.data,
        emojis: entry.emojis || [DEFAULT_EMOJIS[index % DEFAULT_EMOJIS.length]],
        accessibilityLabel: entry.accessibilityLabel || ''
    };
};
const makeStickerPack = ({ name, publisher = 'Cloud AI', description = '', packId, stickers = [], cover, contextInfo } = {}) => {
    if (!name) throw new Error('makeStickerPack: name is required');
    if (!stickers.length) throw new Error('makeStickerPack: at least one sticker is required');
    const normalizedStickers = stickers.map(normalizeSticker);
    const resolvedCover = cover ?? normalizedStickers[0].sticker;
    return {
        stickerPack: {
            name,
            publisher,
            description,
            ...(packId ? { packId } : {}),
            stickers: normalizedStickers,
            cover: resolvedCover
        },
        ...(contextInfo ? { contextInfo } : {})
    };
};
exports.makeStickerPack = makeStickerPack;
