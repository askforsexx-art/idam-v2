"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readAudioMimetype = exports.readAudioDuration = exports.readMp4TrackDuration = exports.readMp4TimedHeader = exports.readMp4BoxData = exports.readMp4Boxes = exports.newMp4BoxBudget = exports.fileSource = exports.bufferSource = void 0;

const CHUNK_SIZE = 64 * 1024;
const MAX_FRAMES = 1 << 20;

const bufferSource = (buffer) => ({
    size: buffer.length,
    read: async (offset, length) => buffer.subarray(offset, offset + Math.min(length, CHUNK_SIZE * 2))
});
exports.bufferSource = bufferSource;

const READ_AHEAD_SIZE = 4096;

const fileSource = async (file) => {
    const { size } = await file.stat();
    const readFile = async (offset, length) => {
        const data = Buffer.alloc(Math.max(0, Math.min(length, CHUNK_SIZE * 2, size - offset)));
        const { bytesRead } = await file.read(data, 0, data.length, offset);
        return data.subarray(0, bytesRead);
    };
    let block = Buffer.alloc(0);
    let blockStart = 0;
    return {
        size,
        read: async (offset, length) => {
            if (length > READ_AHEAD_SIZE) {
                return readFile(offset, length);
            }
            const wanted = Math.max(0, Math.min(length, size - offset));
            if (offset < blockStart || offset + wanted > blockStart + block.length) {
                block = await readFile(offset, READ_AHEAD_SIZE);
                blockStart = offset;
            }
            return block.subarray(offset - blockStart, offset - blockStart + wanted);
        }
    };
};
exports.fileSource = fileSource;

class WindowedReader {
    constructor(source) {
        this.window = Buffer.alloc(0);
        this.windowStart = 0;
        this.source = source;
    }
    async get(offset, length) {
        if (offset < this.windowStart || offset + length > this.windowStart + this.window.length) {
            this.window = await this.source.read(offset, CHUNK_SIZE);
            this.windowStart = offset;
        }
        const start = offset - this.windowStart;
        return start + length <= this.window.length ? this.window.subarray(start, start + length) : undefined;
    }
}

const startsWith = (data, text, offset = 0) => data.length >= offset + text.length && data.toString('latin1', offset, offset + text.length) === text;

const MAX_MP4_BOXES = 65536;

const newMp4BoxBudget = () => ({ boxes: MAX_MP4_BOXES });
exports.newMp4BoxBudget = newMp4BoxBudget;

const readMp4Boxes = async (source, start, end, budget) => {
    const boxes = [];
    let offset = start;
    while (offset + 8 <= end && budget.boxes > 0) {
        budget.boxes--;
        const header = await source.read(offset, 16);
        if (header.length < 8) {
            break;
        }
        let size = header.readUInt32BE(0);
        let headerSize = 8;
        if (size === 1) {
            if (header.length < 16) {
                break;
            }
            size = Number(header.readBigUInt64BE(8));
            headerSize = 16;
        }
        else if (size === 0) {
            size = end - offset;
        }
        if (size < headerSize || offset + size > end) {
            break;
        }
        boxes.push({ type: header.toString('latin1', 4, 8), start: offset + headerSize, end: offset + size });
        offset += size;
    }
    return boxes;
};
exports.readMp4Boxes = readMp4Boxes;

const readMp4BoxData = async (source, box, length) => source.read(box.start, Math.min(length, box.end - box.start));
exports.readMp4BoxData = readMp4BoxData;

const readMp4Children = async (source, box, budget) => box ? readMp4Boxes(source, box.start, box.end, budget) : [];

const readMp4TimedHeader = async (source, box) => {
    if (!box) {
        return undefined;
    }
    const data = await readMp4BoxData(source, box, 32);
    const isV1 = data[0] === 1;
    if ((data[0] !== 0 && !isV1) || data.length < (isV1 ? 32 : 20)) {
        return undefined;
    }
    const timescale = data.readUInt32BE(isV1 ? 20 : 12);
    const duration = isV1 ? data.readBigUInt64BE(24) : BigInt(data.readUInt32BE(16));
    const unknownDuration = isV1 ? 0xffffffffffffffffn : 0xffffffffn;
    if (!timescale || !duration || duration === unknownDuration) {
        return undefined;
    }
    return { timescale, duration: Number(duration) };
};
exports.readMp4TimedHeader = readMp4TimedHeader;

const MAX_EDIT_LIST_ENTRIES = 64;

const readMp4EditListDuration = async (source, elst) => {
    const header = await readMp4BoxData(source, elst, 8);
    if (header.length < 8 || header[0] > 1) {
        return undefined;
    }
    const isV1 = header[0] === 1;
    const entrySize = isV1 ? 20 : 12;
    const count = header.readUInt32BE(4);
    if (!count || count > MAX_EDIT_LIST_ENTRIES) {
        return undefined;
    }
    const data = await readMp4BoxData(source, elst, 8 + count * entrySize);
    if (data.length < 8 + count * entrySize) {
        return undefined;
    }
    let total = 0;
    for (let i = 0; i < count; i++) {
        const entry = 8 + i * entrySize;
        total += isV1 ? Number(data.readBigUInt64BE(entry)) : data.readUInt32BE(entry);
    }
    return total || undefined;
};

const readMp4FullBox = async (source, box, length) => {
    const data = box ? await readMp4BoxData(source, box, length) : Buffer.alloc(0);
    return data.length >= 4 ? { version: data[0], flags: data.readUInt32BE(0) & 0xffffff, data } : undefined;
};

const readMp4Field = (box, offset, offsetV1, isWideInV1 = false) => {
    const at = box.version ? offsetV1 : offset;
    const isWide = box.version === 1 && isWideInV1;
    if (box.version > 1 || box.data.length < at + (isWide ? 8 : 4)) {
        return undefined;
    }
    return isWide ? Number(box.data.readBigUInt64BE(at)) : box.data.readUInt32BE(at);
};

const readMp4TrunDuration = async (source, reader, trunBox, defaultDuration, walked) => {
    const trun = await readMp4FullBox(source, trunBox, 8);
    if (!trun || trun.data.length < 8) {
        return undefined;
    }
    const count = trun.data.readUInt32BE(4);
    if (!(trun.flags & 0x100)) {
        return defaultDuration === undefined ? undefined : count * defaultDuration;
    }
    const recordSize = 4 * [0x100, 0x200, 0x400, 0x800].filter(flag => trun.flags & flag).length;
    const first = trunBox.start + 8 + (trun.flags & 0x01 ? 4 : 0) + (trun.flags & 0x04 ? 4 : 0);
    walked.samples += count;
    if (first + count * recordSize > trunBox.end || walked.samples > MAX_FRAMES) {
        return undefined;
    }
    let total = 0;
    for (let i = 0; i < count; i++) {
        const record = await reader.get(first + i * recordSize, 4);
        if (!record) {
            return undefined;
        }
        total += record.readUInt32BE(0);
    }
    return total;
};

const readMp4FragmentsDuration = async (source, topLevel, budget, trackId, trexDefaultDuration) => {
    const reader = new WindowedReader(source);
    const walked = { samples: 0 };
    let total = 0;
    let start;
    let isFirst = true;
    for (const moof of topLevel.filter(box => box.type === 'moof')) {
        for (const traf of (await readMp4Children(source, moof, budget)).filter(box => box.type === 'traf')) {
            const trafChildren = await readMp4Children(source, traf, budget);
            const tfhd = await readMp4FullBox(source, trafChildren.find(box => box.type === 'tfhd'), 28);
            if (!tfhd || tfhd.data.length < 8 || tfhd.data.readUInt32BE(4) !== trackId) {
                continue;
            }
            const durationOffset = 8 + (tfhd.flags & 0x01 ? 8 : 0) + (tfhd.flags & 0x02 ? 4 : 0);
            const defaultDuration = tfhd.flags & 0x08 && tfhd.data.length >= durationOffset + 4
                ? tfhd.data.readUInt32BE(durationOffset)
                : trexDefaultDuration;
            for (const trunBox of trafChildren.filter(box => box.type === 'trun')) {
                const duration = await readMp4TrunDuration(source, reader, trunBox, defaultDuration, walked);
                if (duration === undefined) {
                    return undefined;
                }
                total += duration;
            }
            if (isFirst && total) {
                const tfdt = await readMp4FullBox(source, trafChildren.find(box => box.type === 'tfdt'), 12);
                start = tfdt && readMp4Field(tfdt, 4, 4, true);
                isFirst = false;
            }
        }
    }
    return total ? { total, start } : undefined;
};

const readMp4TrackDuration = async (source, handlerType) => {
    const budget = newMp4BoxBudget();
    const topLevel = await readMp4Boxes(source, 0, source.size, budget);
    const moovChildren = await readMp4Children(source, topLevel.find(box => box.type === 'moov'), budget);
    const mvhdBox = moovChildren.find(box => box.type === 'mvhd');
    const mvhd = await readMp4TimedHeader(source, mvhdBox);
    const mvexChildren = await readMp4Children(source, moovChildren.find(box => box.type === 'mvex'), budget);
    const readFragments = async (trackId) => {
        let defaultDuration;
        for (const trexBox of mvexChildren.filter(box => box.type === 'trex')) {
            const trex = await readMp4BoxData(source, trexBox, 20);
            if (trex.length >= 20 && trex.readUInt32BE(4) === trackId) {
                defaultDuration = trex.readUInt32BE(12);
            }
        }
        return readMp4FragmentsDuration(source, topLevel, budget, trackId, defaultDuration);
    };
    let track;
    for (const trak of moovChildren.filter(box => box.type === 'trak')) {
        const trakChildren = await readMp4Children(source, trak, budget);
        const mdiaChildren = await readMp4Children(source, trakChildren.find(box => box.type === 'mdia'), budget);
        const hdlr = mdiaChildren.find(box => box.type === 'hdlr');
        if (!hdlr || (await readMp4BoxData(source, hdlr, 12)).toString('latin1', 8, 12) !== handlerType) {
            continue;
        }
        const mdhdBox = mdiaChildren.find(box => box.type === 'mdhd');
        const mdhd = await readMp4TimedHeader(source, mdhdBox);
        const tkhd = await readMp4FullBox(source, trakChildren.find(box => box.type === 'tkhd'), 24);
        const mdhdHeader = await readMp4FullBox(source, mdhdBox, 24);
        const id = tkhd && readMp4Field(tkhd, 12, 20);
        const timescale = mdhdHeader && readMp4Field(mdhdHeader, 12, 20);
        track = id && timescale ? { id, timescale } : undefined;
        const elst = (await readMp4Children(source, trakChildren.find(box => box.type === 'edts'), budget)).find(box => box.type === 'elst');
        const edited = mvhd && elst ? await readMp4EditListDuration(source, elst) : undefined;
        const editsPastHeader = !!(edited && mvhd && mdhd && edited / mvhd.timescale > mdhd.duration / mdhd.timescale);
        if (mdhd && track && mvexChildren.length) {
            const fragments = await readFragments(track.id);
            if (fragments && (fragments.start ?? mdhd.duration) >= mdhd.duration && !editsPastHeader) {
                return (mdhd.duration + fragments.total) / mdhd.timescale;
            }
        }
        if (mvhd && edited) {
            return edited / mvhd.timescale;
        }
        if (mdhd) {
            return mdhd.duration / mdhd.timescale;
        }
        break;
    }
    if (mvhd) {
        return mvhd.duration / mvhd.timescale;
    }
    const mehd = await readMp4FullBox(source, mvexChildren.find(box => box.type === 'mehd'), 12);
    const mvhdHeader = await readMp4FullBox(source, mvhdBox, 24);
    const movieTimescale = mvhdHeader && readMp4Field(mvhdHeader, 12, 20);
    const fragmentDuration = mehd && readMp4Field(mehd, 4, 4, true);
    if (movieTimescale && fragmentDuration) {
        return fragmentDuration / movieTimescale;
    }
    const fragments = track && (await readFragments(track.id));
    return track && fragments && fragments.total / track.timescale;
};
exports.readMp4TrackDuration = readMp4TrackDuration;

const OGG_HEADER_SIZE = 27;
const OGG_MAX_PAGE_SIZE = OGG_HEADER_SIZE + 255 + 255 * 255;
const MAX_OGG_TAIL_CANDIDATES = 64;

let oggCrcTable;
const oggCrc = (page) => {
    if (!oggCrcTable) {
        oggCrcTable = new Uint32Array(256);
        for (let i = 0; i < 256; i++) {
            let value = i << 24;
            for (let bit = 0; bit < 8; bit++) {
                value = value & 0x80000000 ? (value << 1) ^ 0x04c11db7 : value << 1;
            }
            oggCrcTable[i] = value >>> 0;
        }
    }
    let crc = 0;
    for (let i = 0; i < page.length; i++) {
        const byte = i >= 22 && i < 26 ? 0 : page[i];
        crc = ((crc << 8) ^ oggCrcTable[((crc >>> 24) ^ byte) & 0xff]) >>> 0;
    }
    return crc;
};

const parseOggPage = (data, offset, checkCrc) => {
    if (offset + OGG_HEADER_SIZE > data.length || !startsWith(data, 'OggS', offset) || data[offset + 4] !== 0) {
        return undefined;
    }
    const segmentCount = data[offset + 26];
    const payloadStart = offset + OGG_HEADER_SIZE + segmentCount;
    if (payloadStart > data.length) {
        return undefined;
    }
    let end = payloadStart;
    for (let i = 0; i < segmentCount; i++) {
        end += data[offset + OGG_HEADER_SIZE + i];
    }
    if (end > data.length || (checkCrc && oggCrc(data.subarray(offset, end)) !== data.readUInt32LE(offset + 22))) {
        return undefined;
    }
    const low = data.readUInt32LE(offset + 6);
    const high = data.readInt32LE(offset + 10);
    const granule = high < 0 || high > 0x1fffff ? undefined : high * 0x100000000 + low;
    return { serial: data.readUInt32LE(offset + 14), granule, payloadStart, end };
};

const readOggStreamInfo = (data, page) => {
    const packet = data.subarray(page.payloadStart, page.end);
    if (startsWith(packet, 'OpusHead') && packet.length >= 19) {
        return { codec: 'opus', sampleRate: 48000, preSkip: packet.readUInt16LE(10) };
    }
    if (startsWith(packet, '\x01vorbis') && packet.length >= 16) {
        return { codec: 'vorbis', sampleRate: packet.readUInt32LE(12), preSkip: 0 };
    }
    if (startsWith(packet, 'Speex   ') && packet.length >= 40) {
        return { codec: 'speex', sampleRate: packet.readUInt32LE(36), preSkip: 0 };
    }
    if (startsWith(packet, '\x7fFLAC') && startsWith(packet, 'fLaC', 9) && packet.length >= 30) {
        return { codec: 'flac', sampleRate: (packet[27] << 12) | (packet[28] << 4) | (packet[29] >> 4), preSkip: 0 };
    }
    return undefined;
};

const MAX_OGG_STREAMS = 16;

const findOggAudioStream = async (source) => {
    const head = await source.read(0, OGG_MAX_PAGE_SIZE);
    let offset = 0;
    for (let i = 0; i < MAX_OGG_STREAMS; i++) {
        const page = parseOggPage(head, offset, true);
        if (!page || !(head[offset + 5] & 0x02)) {
            return undefined;
        }
        const info = readOggStreamInfo(head, page);
        if (info) {
            return { serial: page.serial, info };
        }
        offset = page.end;
    }
    return undefined;
};

const readOggDuration = async (source) => {
    const stream = await findOggAudioStream(source);
    if (!stream?.info.sampleRate) {
        return undefined;
    }
    const { serial, info } = stream;
    const tailStart = Math.max(0, source.size - 2 * OGG_MAX_PAGE_SIZE);
    const tail = await source.read(tailStart, source.size - tailStart);
    let offset = tail.lastIndexOf('OggS');
    for (let i = 0; i < MAX_OGG_TAIL_CANDIDATES && offset >= 0; i++) {
        const page = parseOggPage(tail, offset, true);
        if (page?.serial === serial && page.granule !== undefined) {
            const samples = page.granule - info.preSkip;
            return samples > 0 ? samples / info.sampleRate : undefined;
        }
        offset = offset > 0 ? tail.lastIndexOf('OggS', offset - 1) : -1;
    }
    return undefined;
};

const readFlacDuration = async (source, start) => {
    const data = await source.read(start, 26);
    if (data.length < 26 || !startsWith(data, 'fLaC') || (data[4] & 0x7f) !== 0) {
        return undefined;
    }
    const sampleRate = (data[18] << 12) | (data[19] << 4) | (data[20] >> 4);
    const samples = (data[21] & 0x0f) * 0x100000000 + data.readUInt32BE(22);
    return sampleRate && samples ? samples / sampleRate : undefined;
};

const MAX_RIFF_CHUNKS = 256;

const readWavDuration = async (source) => {
    let byteRate;
    let size64;
    let offset = 12;
    for (let i = 0; i < MAX_RIFF_CHUNKS && offset + 8 <= source.size; i++) {
        const header = await source.read(offset, 24);
        if (header.length < 8) {
            break;
        }
        const id = header.toString('latin1', 0, 4);
        const size = header.readUInt32LE(4);
        if (id === 'fmt ') {
            if (size < 16 || header.length < 20) {
                return undefined;
            }
            byteRate = header.readUInt32LE(16);
        }
        else if (id === 'ds64' && header.length >= 24) {
            size64 = Number(header.readBigUInt64LE(16));
        }
        else if (id === 'data') {
            const available = source.size - offset - 8;
            const declared = size === 0xffffffff && size64 ? size64 : size;
            const dataSize = declared === 0 || declared > available ? available : declared;
            return byteRate ? dataSize / byteRate : undefined;
        }
        offset += 8 + size + (size % 2);
    }
    return undefined;
};

const countFrames = async (source, start, headerSize, frameAt) => {
    const reader = new WindowedReader(source);
    let offset = start;
    let samples = 0;
    let frames = 0;
    for (; frames < MAX_FRAMES; frames++) {
        const header = await reader.get(offset, headerSize);
        const frame = header && frameAt(header);
        if (!frame || offset + frame.length > source.size) {
            break;
        }
        samples += frame.samples;
        offset += frame.length;
    }
    if (frames === MAX_FRAMES && offset < source.size) {
        samples *= (source.size - start) / (offset - start);
        offset = source.size;
    }
    return { samples, end: offset };
};

const ADTS_SAMPLE_RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];

const isAdtsHeader = (data, offset = 0) => data.length >= offset + 7 && data[offset] === 0xff && (data[offset + 1] & 0xf6) === 0xf0;

const readAdtsDuration = async (source, start) => {
    const first = await source.read(start, 7);
    const sampleRateIndex = (first[2] >> 2) & 0x0f;
    const sampleRate = ADTS_SAMPLE_RATES[sampleRateIndex];
    if (!isAdtsHeader(first) || !sampleRate) {
        return undefined;
    }
    const { samples } = await countFrames(source, start, 7, header => {
        const length = ((header[3] & 0x03) << 11) | (header[4] << 3) | (header[5] >> 5);
        if (!isAdtsHeader(header) || ((header[2] >> 2) & 0x0f) !== sampleRateIndex || length < 7) {
            return undefined;
        }
        return { length, samples: ((header[6] & 0x03) + 1) * 1024 };
    });
    return samples / sampleRate;
};

const AMR_NB_FRAME_SIZES = [13, 14, 16, 18, 20, 21, 27, 32, 6, 1, 1, 1, 1, 1, 1, 1];
const AMR_WB_FRAME_SIZES = [18, 24, 33, 37, 41, 47, 51, 59, 61, 6, 1, 1, 1, 1, 1, 1];

const readAmrDuration = async (source, start, frameSizes) => {
    const { samples } = await countFrames(source, start, 1, header => {
        if (header[0] & 0x80) {
            return undefined;
        }
        return { length: frameSizes[(header[0] >> 3) & 0x0f], samples: 1 };
    });
    return samples * 0.02;
};

const MP3_BITRATES = {
    v1l1: [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448],
    v1l2: [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
    v1l3: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
    v2l1: [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
    v2l23: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]
};

const MP3_SAMPLE_RATES = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };

const parseMp3Header = (data, offset) => {
    if (offset + 4 > data.length || data[offset] !== 0xff || (data[offset + 1] & 0xe0) !== 0xe0) {
        return undefined;
    }
    const version = (data[offset + 1] >> 3) & 0x03;
    const layer = (data[offset + 1] >> 1) & 0x03;
    const bitrateIndex = data[offset + 2] >> 4;
    const sampleRate = MP3_SAMPLE_RATES[version]?.[(data[offset + 2] >> 2) & 0x03];
    const padding = (data[offset + 2] >> 1) & 0x01;
    const mono = data[offset + 3] >> 6 === 3;
    if (version === 1 || layer === 0 || !sampleRate) {
        return undefined;
    }
    const isV1 = version === 3;
    const table = layer === 3
        ? isV1 ? MP3_BITRATES.v1l1 : MP3_BITRATES.v2l1
        : isV1
            ? layer === 2 ? MP3_BITRATES.v1l2 : MP3_BITRATES.v1l3
            : MP3_BITRATES.v2l23;
    const bitrate = (table[bitrateIndex] ?? 0) * 1000;
    if (!bitrate) {
        return undefined;
    }
    const samples = layer === 3 ? 384 : layer === 1 && !isV1 ? 576 : 1152;
    const length = layer === 3
        ? (Math.floor((12 * bitrate) / sampleRate) + padding) * 4
        : Math.floor(((samples / 8) * bitrate) / sampleRate) + padding;
    const sideInfo = isV1 ? (mono ? 17 : 32) : mono ? 9 : 17;
    return { bitrate, sampleRate, samples, length, sideInfo };
};

const findMp3Frame = async (source, start, searchForSync) => {
    const data = await source.read(start, CHUNK_SIZE);
    for (let offset = 0; offset <= (searchForSync ? data.length - 4 : 0); offset++) {
        const frame = parseMp3Header(data, offset);
        const next = offset + (frame?.length ?? 0);
        if (frame && (parseMp3Header(data, next) || (next >= data.length && start + data.length >= source.size))) {
            return { data, frame, offset };
        }
    }
    return undefined;
};

const readMp3Duration = async (source, start, searchForSync) => {
    const found = await findMp3Frame(source, start, searchForSync);
    if (!found) {
        return undefined;
    }
    const { data, frame, offset } = found;
    const xing = offset + 4 + frame.sideInfo;
    if (startsWith(data, 'Xing', xing) || startsWith(data, 'Info', xing)) {
        const flags = data.length >= xing + 12 ? data.readUInt32BE(xing + 4) : 0;
        if (flags & 0x01) {
            return (data.readUInt32BE(xing + 8) * frame.samples) / frame.sampleRate;
        }
    }
    const vbri = offset + 4 + 32;
    if (startsWith(data, 'VBRI', vbri) && data.length >= vbri + 18) {
        return (data.readUInt32BE(vbri + 14) * frame.samples) / frame.sampleRate;
    }
    const end = source.size >= 128 && startsWith(await source.read(source.size - 128, 3), 'TAG') ? source.size - 128 : source.size;
    const audioStart = start + offset;
    const counted = await countFrames(source, audioStart, 4, header => {
        const next = parseMp3Header(header, 0);
        return next?.sampleRate === frame.sampleRate && next.samples === frame.samples ? next : undefined;
    });
    const walked = counted.end - audioStart;
    return walked > 0
        ? (counted.samples * (Math.max(end, counted.end) - audioStart)) / walked / frame.sampleRate
        : undefined;
};

const MAX_ID3_TAGS = 4;

const skipId3Tags = async (source) => {
    let offset = 0;
    for (let i = 0; i < MAX_ID3_TAGS; i++) {
        const header = await source.read(offset, 10);
        if (header.length < 10 || !startsWith(header, 'ID3')) {
            break;
        }
        const size = (header[6] << 21) | (header[7] << 14) | (header[8] << 7) | header[9];
        const hasFooter = (header[5] & 0x10) !== 0;
        offset += 10 + size + (hasFooter ? 10 : 0);
    }
    return offset;
};

const MP4_TOP_LEVEL_BOXES = new Set(['ftyp', 'moov', 'mdat', 'free', 'skip', 'wide', 'pnot']);

const detectAudioFormat = async (source) => {
    const head = await source.read(0, 16);
    if (startsWith(head, 'OggS')) {
        return { format: 'ogg', start: 0 };
    }
    if ((startsWith(head, 'RIFF') || startsWith(head, 'RF64')) && startsWith(head, 'WAVE', 8)) {
        return { format: 'wav', start: 0 };
    }
    if (startsWith(head, '#!AMR-WB\n')) {
        return { format: 'amr-wb', start: 9 };
    }
    if (startsWith(head, '#!AMR\n')) {
        return { format: 'amr', start: 6 };
    }
    if (MP4_TOP_LEVEL_BOXES.has(head.toString('latin1', 4, 8))) {
        return { format: 'mp4', start: 0 };
    }
    const start = await skipId3Tags(source);
    const frame = await source.read(start, 7);
    if (startsWith(frame, 'fLaC')) {
        return { format: 'flac', start };
    }
    if (isAdtsHeader(frame)) {
        return { format: 'aac', start };
    }
    const isMp3 = start > 0 ? await findMp3Frame(source, start, true) : parseMp3Header(frame, 0);
    return isMp3 ? { format: 'mp3', start } : undefined;
};

const readAudioDuration = async (source) => {
    const detected = await detectAudioFormat(source);
    if (!detected) {
        return undefined;
    }
    const { format, start } = detected;
    const read = {
        ogg: () => readOggDuration(source),
        wav: () => readWavDuration(source),
        amr: () => readAmrDuration(source, start, AMR_NB_FRAME_SIZES),
        'amr-wb': () => readAmrDuration(source, start, AMR_WB_FRAME_SIZES),
        mp4: () => readMp4TrackDuration(source, 'soun'),
        flac: () => readFlacDuration(source, start),
        aac: () => readAdtsDuration(source, start),
        mp3: () => readMp3Duration(source, start, start > 0)
    };
    const duration = await read[format]();
    return duration !== undefined && Number.isFinite(duration) && duration > 0 && duration <= 0xffffffff
        ? duration
        : undefined;
};
exports.readAudioDuration = readAudioDuration;

const AUDIO_MIMETYPES = {
    wav: 'audio/wav',
    amr: 'audio/amr',
    mp4: 'audio/mp4',
    aac: 'audio/aac',
    mp3: 'audio/mpeg'
};

const readAudioMimetype = async (source) => {
    const format = (await detectAudioFormat(source))?.format;
    if (format === 'ogg') {
        return (await findOggAudioStream(source))?.info.codec === 'opus' ? 'audio/ogg; codecs=opus' : undefined;
    }
    return format && AUDIO_MIMETYPES[format];
};
exports.readAudioMimetype = readAudioMimetype;
