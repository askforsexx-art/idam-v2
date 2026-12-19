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
var player_exports = {};
__export(player_exports, {
  AudioPlayer: () => AudioPlayer,
  AudioPlayerStatus: () => AudioPlayerStatus,
  createAudioPlayer: () => createAudioPlayer
});
module.exports = __toCommonJS(player_exports);
var import_node_events = require("node:events");
var import_audio = require("./audio.js");
var AudioPlayerStatus;
(function(AudioPlayerStatus2) {
  AudioPlayerStatus2["Idle"] = "idle";
  AudioPlayerStatus2["Buffering"] = "buffering";
  AudioPlayerStatus2["Playing"] = "playing";
  AudioPlayerStatus2["Paused"] = "paused";
  AudioPlayerStatus2["AutoPaused"] = "autopaused";
})(AudioPlayerStatus || (AudioPlayerStatus = {}));
const MAX_LAG_FRAMES = 3;
class AudioPlayer extends import_node_events.EventEmitter {
  current = { status: AudioPlayerStatus.Idle };
  sinks = /* @__PURE__ */ new Set();
  noSubscriber;
  timer;
  /** A tick is running; a listener it notifies must not start another one inside it. */
  /** The frame read just before a Playing listener paused, delivered first on unpause. */
  held;
  ticking = false;
  nextTick = 0;
  constructor(options = {}) {
    super();
    this.noSubscriber = options.behaviors?.noSubscriber ?? "pause";
  }
  get state() {
    return this.current;
  }
  /** Calls subscribed to this player that are connected and receiving audio. */
  get playable() {
    return [...this.sinks].filter((sink) => sink.ready()).length;
  }
  /** Starts `resource`, replacing whatever was playing. */
  play(resource) {
    if (resource.ended)
      throw new Error("Cannot play a resource that has already ended");
    if (this.current.status !== AudioPlayerStatus.Idle && this.current.resource !== resource) {
      this.current.resource.destroy();
    }
    this.setState({
      status: resource.readable ? AudioPlayerStatus.Playing : AudioPlayerStatus.Buffering,
      resource
    });
    this.start();
  }
  pause() {
    if (this.current.status !== AudioPlayerStatus.Playing && this.current.status !== AudioPlayerStatus.Buffering) {
      return false;
    }
    this.setState({ status: AudioPlayerStatus.Paused, resource: this.current.resource });
    return true;
  }
  unpause() {
    if (this.current.status !== AudioPlayerStatus.Paused && this.current.status !== AudioPlayerStatus.AutoPaused) {
      return false;
    }
    this.setState({ status: AudioPlayerStatus.Playing, resource: this.current.resource });
    this.start();
    return true;
  }
  /** Stops and goes idle. Returns false when already idle. */
  stop() {
    if (this.current.status === AudioPlayerStatus.Idle)
      return false;
    this.current.resource.destroy();
    this.setState({ status: AudioPlayerStatus.Idle });
    return true;
  }
  /** @internal */
  subscribe(sink) {
    this.sinks.add(sink);
    if (this.current.status === AudioPlayerStatus.AutoPaused && sink.ready())
      this.unpause();
  }
  /** @internal */
  unsubscribe(sink) {
    this.sinks.delete(sink);
  }
  setState(next) {
    const previous = this.current;
    this.current = next;
    if (this.held && (next.status === AudioPlayerStatus.Idle || next.resource !== this.held.resource)) {
      this.held = void 0;
    }
    if (next.status === AudioPlayerStatus.Idle)
      this.halt();
    if (previous.status !== next.status || "resource" in previous && "resource" in next && previous.resource !== next.resource) {
      this.emit("stateChange", previous, next);
      if (this.current === next)
        this.emit(next.status, previous, next);
    }
  }
  /** Whether `resource` still plays, after listeners notified of a transition had their say. */
  isPlaying(resource) {
    return this.current.status === AudioPlayerStatus.Playing && this.current.resource === resource;
  }
  start() {
    if (this.timer || this.ticking)
      return;
    this.nextTick = performance.now();
    this.tick();
  }
  halt() {
    clearTimeout(this.timer);
    this.timer = void 0;
  }
  tick = () => {
    this.timer = void 0;
    this.ticking = true;
    try {
      this.step();
    } catch (error) {
      this.stop();
      if (this.listenerCount("error"))
        this.emit("error", error);
    } finally {
      this.ticking = false;
    }
    if (this.timer || this.current.status === AudioPlayerStatus.Idle)
      return;
    const now = performance.now();
    this.nextTick += import_audio.FRAME_MS;
    if (now - this.nextTick > MAX_LAG_FRAMES * import_audio.FRAME_MS)
      this.nextTick = now + import_audio.FRAME_MS;
    this.timer = setTimeout(this.tick, Math.max(0, this.nextTick - now));
  };
  step() {
    const state = this.current;
    if (state.status === AudioPlayerStatus.Idle)
      return;
    const { resource } = state;
    const ready = [...this.sinks].filter((sink) => sink.ready());
    if (state.status === AudioPlayerStatus.AutoPaused && ready.length) {
      this.setState({ status: AudioPlayerStatus.Playing, resource });
      return;
    }
    if (!ready.length && (state.status === AudioPlayerStatus.Playing || state.status === AudioPlayerStatus.Buffering)) {
      if (this.noSubscriber === "stop") {
        this.stop();
        return;
      }
      if (this.noSubscriber === "pause") {
        this.setState({ status: AudioPlayerStatus.AutoPaused, resource });
        return;
      }
    }
    if (state.status === AudioPlayerStatus.Paused || state.status === AudioPlayerStatus.AutoPaused)
      return;
    let frame = this.held?.resource === resource ? this.held.frame : void 0;
    this.held = void 0;
    if (!frame) {
      if (resource.ended) {
        this.setState({ status: AudioPlayerStatus.Idle });
        return;
      }
      frame = resource.read();
      if (!frame) {
        if (state.status !== AudioPlayerStatus.Buffering)
          this.setState({ status: AudioPlayerStatus.Buffering, resource });
        return;
      }
    }
    if (state.status === AudioPlayerStatus.Buffering) {
      this.setState({ status: AudioPlayerStatus.Playing, resource });
      if (!this.isPlaying(resource)) {
        if (this.current.status !== AudioPlayerStatus.Idle && this.current.resource === resource) {
          this.held = { resource, frame };
        }
        return;
      }
    }
    for (const sink of ready)
      if (this.sinks.has(sink))
        sink.writeFrame(frame);
  }
}
function createAudioPlayer(options) {
  return new AudioPlayer(options);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AudioPlayer,
  AudioPlayerStatus,
  createAudioPlayer
});
