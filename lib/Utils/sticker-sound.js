"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wrapSoundSticker = exports.readStickerSound = exports.canCarryStickerSound = void 0;
const boom_1 = require("@hapi/boom");
const WABinary_1 = require("../WABinary");
const messages_media_1 = require("./messages-media");

const MAX_STICKER_SOUND_BYTES = 1000000;
const MAX_STICKER_SOUND_SECONDS = 30;

const canCarryStickerSound = (jid) => !jid || !((0, WABinary_1.isJidNewsletter)(jid) || (0, WABinary_1.isJidStatusBroadcast)(jid) || (0, WABinary_1.isJidBot)(jid) || (0, WABinary_1.isJidMetaAI)(jid));
exports.canCarryStickerSound = canCarryStickerSound;

const detectSoundMimetype = (sound) => {
    if (sound.toString('latin1', 0, 4) === 'OggS' && sound.subarray(0, 512).includes('OpusHead')) {
        return 'audio/ogg; codecs=opus';
    }
    if (sound.toString('latin1', 4, 8) === 'ftyp') {
        return 'audio/mp4';
    }
    return undefined;
};

const readStickerSound = async (sound, opts) => {
    const { stream } = await (0, messages_media_1.getStream)(sound, opts);
    const chunks = [];
    let length = 0;
    for await (const chunk of stream) {
        length += chunk.length;
        if (length > MAX_STICKER_SOUND_BYTES) {
            throw new boom_1.Boom('Sticker sound must not be larger than 1 MB', { statusCode: 400 });
        }
        chunks.push(Buffer.from(chunk));
    }
    const audio = Buffer.concat(chunks);
    const mimetype = detectSoundMimetype(audio);
    if (!mimetype) {
        throw new boom_1.Boom('Sticker sound must be Ogg Opus or MP4/M4A audio', { statusCode: 400 });
    }
    const duration = await (0, messages_media_1.getAudioDuration)(audio);
    if (!duration || duration > MAX_STICKER_SOUND_SECONDS) {
        throw new boom_1.Boom(`Sticker sound must be readable and at most ${MAX_STICKER_SOUND_SECONDS} seconds long`, { statusCode: 400, data: { duration } });
    }
    return { audio, mimetype, seconds: Math.ceil(duration) };
};
exports.readStickerSound = readStickerSound;

const wrapSoundSticker = (content) => {
    const { stickerMessage, ...rest } = content;
    return stickerMessage?.audioMessage ? { ...rest, audioStickerMessage: { message: { stickerMessage } } } : content;
};
exports.wrapSoundSticker = wrapSoundSticker;
