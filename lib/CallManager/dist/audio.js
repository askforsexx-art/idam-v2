var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var audio_exports = {};
__export(audio_exports, {
  FRAME_BYTES: () => FRAME_BYTES,
  FRAME_MS: () => FRAME_MS,
  FRAME_SAMPLES: () => FRAME_SAMPLES,
  FrameSplitter: () => FrameSplitter,
  SAMPLE_RATE: () => SAMPLE_RATE,
  frameLevel: () => frameLevel,
  frameToBuffer: () => frameToBuffer
});
module.exports = __toCommonJS(audio_exports);
const SAMPLE_RATE = 16e3;
const FRAME_SAMPLES = 960;
const FRAME_MS = 60;
const FRAME_BYTES = FRAME_SAMPLES * 2;
function frameLevel(frame) {
  let sum = 0;
  for (const sample of frame)
    sum += sample * sample;
  return Math.sqrt(sum / Math.max(1, frame.length)) / 32768;
}
class FrameSplitter {
  pending = Buffer.alloc(0);
  push(chunk) {
    this.pending = this.pending.length ? Buffer.concat([this.pending, chunk]) : chunk;
    const frames = [];
    while (this.pending.length >= FRAME_BYTES) {
      const bytes = this.pending.subarray(0, FRAME_BYTES);
      const frame = new Int16Array(FRAME_SAMPLES);
      for (let i = 0; i < FRAME_SAMPLES; i++)
        frame[i] = bytes.readInt16LE(i * 2);
      frames.push(frame);
      this.pending = this.pending.subarray(FRAME_BYTES);
    }
    return frames;
  }
  /** The remainder, zero-padded to a full frame, or undefined when not even one sample is left. */
  flush() {
    if (this.pending.length < 2) {
      this.pending = Buffer.alloc(0);
      return void 0;
    }
    const frame = new Int16Array(FRAME_SAMPLES);
    for (let i = 0; i + 1 < this.pending.length; i += 2)
      frame[i / 2] = this.pending.readInt16LE(i);
    this.pending = Buffer.alloc(0);
    return frame;
  }
}
function frameToBuffer(frame) {
  const out = Buffer.alloc(frame.length * 2);
  for (let i = 0; i < frame.length; i++)
    out.writeInt16LE(frame[i], i * 2);
  return out;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  FRAME_BYTES,
  FRAME_MS,
  FRAME_SAMPLES,
  FrameSplitter,
  SAMPLE_RATE,
  frameLevel,
  frameToBuffer
});
