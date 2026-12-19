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
var receiver_exports = {};
__export(receiver_exports, {
  CallReceiver: () => CallReceiver,
  SpeakingMap: () => SpeakingMap
});
module.exports = __toCommonJS(receiver_exports);
var import_node_events = require("node:events");
var import_node_stream = require("node:stream");
var import_audio = require("./audio.js");
var import_video_receiver = require("./video-receiver.js");
const SPEAKING_LEVEL = 0.01;
const SPEAKING_HANGOVER_MS = 300;
const MAX_BUFFERED_BYTES = 1e4 / import_audio.FRAME_MS * import_audio.FRAME_BYTES;
const FEED = /* @__PURE__ */ Symbol("feed");
class SpeakingMap extends import_node_events.EventEmitter {
  /** jid -> time of the last loud frame. */
  users = /* @__PURE__ */ new Map();
}
class CallReceiver {
  peer;
  videoReceiver;
  speaking = new SpeakingMap();
  streams = /* @__PURE__ */ new Map();
  lastLoud = 0;
  closed = false;
  constructor(peer, videoReceiver = new import_video_receiver.VideoReceiver()) {
    this.peer = peer;
    this.videoReceiver = videoReceiver;
  }
  /**
   * Annex-B H.264 from `jid` (a user or device jid; `call.peer` in a 1:1 call), starting on a
   * keyframe. Pipe it into `createVideoFileWriter` or FFmpeg. Ends with the call.
   */
  video(jid = this.peer(), options) {
    return this.videoReceiver.subscribe(jid, options);
  }
  /**
   * PCM (s16le, mono, 16 kHz) from `jid`, or without one the call's audio, which stays attached when
   * `call.peer` changes from the user to the device that answered. The stream ends when the call
   * ends, or after `end.durationMs` of silence with `{ behavior: 'afterSilence' }`.
   */
  subscribe(jid, options = {}) {
    const stream = new import_node_stream.Readable({ read() {
    } });
    if (this.closed) {
      stream.push(null);
      return stream;
    }
    const key = jid ?? FEED;
    const entry = { stream, end: options.end ?? { behavior: "manual" }, silentMs: 0 };
    const set = this.streams.get(key) ?? /* @__PURE__ */ new Set();
    set.add(entry);
    this.streams.set(key, set);
    stream.once("close", () => set.delete(entry));
    return stream;
  }
  /** @internal One decoded frame from the peer. */
  frame(frame) {
    if (this.closed)
      return;
    const jid = this.peer();
    const now = performance.now();
    const loud = (0, import_audio.frameLevel)(frame) >= SPEAKING_LEVEL;
    if (loud) {
      if (!this.speaking.users.has(jid)) {
        this.speaking.users.set(jid, now);
        this.speaking.emit("start", jid);
      }
      this.speaking.users.set(jid, now);
      this.lastLoud = now;
    } else if (this.speaking.users.has(jid) && now - this.lastLoud >= SPEAKING_HANGOVER_MS) {
      this.speaking.users.delete(jid);
      this.speaking.emit("end", jid);
    }
    const frameMs = frame.length * 1e3 / import_audio.SAMPLE_RATE;
    let bytes;
    for (const subscribers of [this.streams.get(FEED), this.streams.get(jid)]) {
      if (!subscribers)
        continue;
      for (const entry of subscribers) {
        entry.silentMs = loud ? 0 : entry.silentMs + frameMs;
        if (entry.end.behavior === "afterSilence" && entry.silentMs >= entry.end.durationMs) {
          entry.stream.push(null);
          subscribers.delete(entry);
          continue;
        }
        if (entry.stream.readableLength >= MAX_BUFFERED_BYTES)
          continue;
        bytes ??= (0, import_audio.frameToBuffer)(frame);
        entry.stream.push(bytes);
      }
    }
  }
  /** @internal The call ended. */
  close() {
    this.closed = true;
    for (const set of this.streams.values()) {
      for (const entry of set)
        entry.stream.push(null);
    }
    this.streams.clear();
    for (const jid of [...this.speaking.users.keys()]) {
      this.speaking.users.delete(jid);
      this.speaking.emit("end", jid);
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CallReceiver,
  SpeakingMap
});
