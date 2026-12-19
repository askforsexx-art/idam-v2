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
var video_player_exports = {};
__export(video_player_exports, {
  VideoPlayer: () => VideoPlayer,
  VideoPlayerStatus: () => VideoPlayerStatus,
  createVideoPlayer: () => createVideoPlayer
});
module.exports = __toCommonJS(video_player_exports);
var import_node_events = require("node:events");
var import_video = require("./video.js");
var VideoPlayerStatus;
(function(VideoPlayerStatus2) {
  VideoPlayerStatus2["Idle"] = "idle";
  VideoPlayerStatus2["Buffering"] = "buffering";
  VideoPlayerStatus2["Playing"] = "playing";
  VideoPlayerStatus2["Paused"] = "paused";
  VideoPlayerStatus2["AutoPaused"] = "autopaused";
})(VideoPlayerStatus || (VideoPlayerStatus = {}));
const MAX_LAG_FRAMES = 3;
class VideoPlayer extends import_node_events.EventEmitter {
  current = { status: VideoPlayerStatus.Idle };
  sinks = /* @__PURE__ */ new Map();
  noSubscriber;
  timer;
  /** A tick is running; a listener it notifies must not start another one inside it. */
  /** The frame read just before a Playing listener paused, delivered first on unpause. */
  held;
  ticking = false;
  nextTick = 0;
  /** Output clock in 90 kHz ticks. */
  clock = 0;
  constructor(options = {}) {
    super();
    this.noSubscriber = options.behaviors?.noSubscriber ?? "pause";
  }
  get state() {
    return this.current;
  }
  /** Calls subscribed to this player that are connected and receiving video. */
  get playable() {
    return [...this.sinks.keys()].filter((sink) => sink.ready()).length;
  }
  /** Starts `resource`, replacing whatever was playing. */
  play(resource) {
    if (resource.ended)
      throw new Error("Cannot play a resource that has already ended");
    if (this.current.status !== VideoPlayerStatus.Idle && this.current.resource !== resource) {
      this.current.resource.destroy();
    }
    this.setState({
      status: resource.readable ? VideoPlayerStatus.Playing : VideoPlayerStatus.Buffering,
      resource
    });
    this.start();
  }
  pause() {
    if (this.current.status !== VideoPlayerStatus.Playing && this.current.status !== VideoPlayerStatus.Buffering) {
      return false;
    }
    this.setState({ status: VideoPlayerStatus.Paused, resource: this.current.resource });
    return true;
  }
  unpause() {
    if (this.current.status !== VideoPlayerStatus.Paused && this.current.status !== VideoPlayerStatus.AutoPaused) {
      return false;
    }
    const { resource } = this.current;
    this.setState({ status: VideoPlayerStatus.Playing, resource });
    if (!this.isPlaying(resource))
      return true;
    resource.requestKeyframe();
    this.start();
    return true;
  }
  /** Stops and goes idle. Returns false when already idle. */
  stop() {
    if (this.current.status === VideoPlayerStatus.Idle)
      return false;
    this.current.resource.destroy();
    this.setState({ status: VideoPlayerStatus.Idle });
    return true;
  }
  /** Asks the playing resource for an IDR. Returns false when it cannot produce one or nothing plays. */
  requestKeyframe() {
    return this.current.status !== VideoPlayerStatus.Idle && this.current.resource.requestKeyframe();
  }
  /** @internal */
  subscribe(sink) {
    this.sinks.set(sink, false);
    if (this.current.status === VideoPlayerStatus.AutoPaused && sink.ready())
      this.unpause();
  }
  /** @internal */
  unsubscribe(sink) {
    this.sinks.delete(sink);
  }
  setState(next) {
    const previous = this.current;
    this.current = next;
    if (this.held && (next.status === VideoPlayerStatus.Idle || next.resource !== this.held.resource)) {
      this.held = void 0;
    }
    if (next.status === VideoPlayerStatus.Idle)
      this.halt();
    if (previous.status !== next.status || "resource" in previous && "resource" in next && previous.resource !== next.resource) {
      this.emit("stateChange", previous, next);
      if (this.current === next)
        this.emit(next.status, previous, next);
    }
  }
  /** Whether `resource` still plays, after listeners notified of a transition had their say. */
  isPlaying(resource) {
    return this.current.status === VideoPlayerStatus.Playing && this.current.resource === resource;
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
    if (this.timer || this.current.status === VideoPlayerStatus.Idle)
      return;
    const interval = 1e3 / this.current.resource.fps;
    const now = performance.now();
    this.nextTick += interval;
    if (now - this.nextTick > MAX_LAG_FRAMES * interval)
      this.nextTick = now + interval;
    this.timer = setTimeout(this.tick, Math.max(0, this.nextTick - now));
  };
  /** Ready sinks; asks for an IDR when one became ready since the last frame. */
  readySinks(resource) {
    const ready = [];
    let joined = false;
    for (const [sink, wasReady] of this.sinks) {
      const isReady = sink.ready();
      if (isReady)
        ready.push(sink);
      if (isReady && !wasReady)
        joined = true;
      this.sinks.set(sink, isReady);
    }
    if (joined)
      resource.requestKeyframe();
    return ready;
  }
  step() {
    const state = this.current;
    if (state.status === VideoPlayerStatus.Idle)
      return;
    const { resource } = state;
    if (resource.error)
      throw resource.error;
    const ready = this.readySinks(resource);
    if (state.status === VideoPlayerStatus.AutoPaused && ready.length) {
      this.setState({ status: VideoPlayerStatus.Playing, resource });
      return;
    }
    if (!ready.length && (state.status === VideoPlayerStatus.Playing || state.status === VideoPlayerStatus.Buffering)) {
      if (this.noSubscriber === "stop") {
        this.stop();
        return;
      }
      if (this.noSubscriber === "pause") {
        this.setState({ status: VideoPlayerStatus.AutoPaused, resource });
        return;
      }
    }
    if (state.status === VideoPlayerStatus.Paused || state.status === VideoPlayerStatus.AutoPaused)
      return;
    const duration = import_video.VIDEO_CLOCK_RATE / resource.fps;
    let frame = this.held?.resource === resource ? this.held.frame : void 0;
    this.held = void 0;
    if (!frame) {
      if (resource.ended) {
        this.setState({ status: VideoPlayerStatus.Idle });
        return;
      }
      frame = resource.read();
      if (!frame) {
        this.clock += duration;
        if (state.status !== VideoPlayerStatus.Buffering)
          this.setState({ status: VideoPlayerStatus.Buffering, resource });
        return;
      }
    }
    if (state.status === VideoPlayerStatus.Buffering) {
      this.setState({ status: VideoPlayerStatus.Playing, resource });
      if (!this.isPlaying(resource)) {
        if (this.current.status !== VideoPlayerStatus.Idle && this.current.resource === resource) {
          this.held = { resource, frame };
        }
        return;
      }
    }
    const out = { ...frame, timestamp: Math.round(this.clock), duration };
    this.clock += duration;
    for (const sink of ready)
      if (this.sinks.has(sink))
        sink.writeVideoFrame(out);
  }
}
function createVideoPlayer(options) {
  return new VideoPlayer(options);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  VideoPlayer,
  VideoPlayerStatus,
  createVideoPlayer
});
