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
var video_receiver_exports = {};
__export(video_receiver_exports, {
  VideoReceiver: () => VideoReceiver
});
module.exports = __toCommonJS(video_receiver_exports);
var import_node_events = require("node:events");
var import_node_stream = require("node:stream");
const KEYFRAME_REQUEST_INTERVAL_MS = 1e3;
const MAX_BUFFERED_BYTES = 4 * 1024 * 1024;
class VideoReceiver extends import_node_events.EventEmitter {
  options;
  streams = /* @__PURE__ */ new Map();
  lastKeyframeRequest = /* @__PURE__ */ new Map();
  closed = false;
  constructor(options = {}) {
    super();
    this.options = options;
  }
  /**
   * Annex-B video from `jid`, a user or device jid. The stream ends when the call ends; destroy it
   * to unsubscribe.
   */
  subscribe(jid, options = {}) {
    const stream = new import_node_stream.Readable({ read() {
    } });
    if (this.closed) {
      stream.push(null);
      return stream;
    }
    const waitForKeyframe = options.waitForKeyframe ?? true;
    const entry = { stream, started: !waitForKeyframe };
    const set = this.streams.get(jid) ?? /* @__PURE__ */ new Set();
    set.add(entry);
    this.streams.set(jid, set);
    stream.once("close", () => {
      set.delete(entry);
      if (!set.size && this.streams.get(jid) === set)
        this.streams.delete(jid);
    });
    if (waitForKeyframe)
      this.askForKeyframe(jid, true);
    return stream;
  }
  /** Alias of `subscribe`. */
  video(jid, options) {
    return this.subscribe(jid, options);
  }
  /** @internal One access unit from the engine. */
  frame(frame) {
    if (this.closed)
      return;
    this.emit("frame", frame);
    const keys = frame.device === frame.sender ? [frame.sender] : [frame.sender, frame.device];
    for (const jid of keys) {
      const subscribers = this.streams.get(jid);
      if (!subscribers)
        continue;
      for (const entry of subscribers) {
        if (!entry.started) {
          if (!frame.keyframe) {
            this.askForKeyframe(jid, false);
            continue;
          }
          entry.started = true;
        }
        if (entry.stream.readableLength >= MAX_BUFFERED_BYTES) {
          entry.started = false;
          this.askForKeyframe(jid, false);
          continue;
        }
        entry.stream.push(Buffer.from(frame.data));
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
  }
  askForKeyframe(jid, force) {
    const now = performance.now();
    const last = this.lastKeyframeRequest.get(jid);
    if (!force && last !== void 0 && now - last < KEYFRAME_REQUEST_INTERVAL_MS)
      return;
    this.lastKeyframeRequest.set(jid, now);
    this.options.requestKeyframe?.(jid);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  VideoReceiver
});
