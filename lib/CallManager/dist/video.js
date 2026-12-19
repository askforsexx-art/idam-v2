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
var video_exports = {};
__export(video_exports, {
  VIDEO_CLOCK_RATE: () => VIDEO_CLOCK_RATE,
  VIDEO_CODEC: () => VIDEO_CODEC,
  VideoResource: () => VideoResource,
  VideoStreamType: () => VideoStreamType,
  createVideoFileWriter: () => createVideoFileWriter,
  createVideoResource: () => createVideoResource
});
module.exports = __toCommonJS(video_exports);
var import_node_child_process = require("node:child_process");
var import_node_fs = require("node:fs");
var import_node_stream = require("node:stream");
var import_annexb = require("./annexb.js");
const VIDEO_CLOCK_RATE = 9e4;
const VIDEO_CODEC = "avc1.42E01F";
const PROFILE_BASELINE = 66;
const CONSTRAINT_SET2 = 32;
var VideoStreamType;
(function(VideoStreamType2) {
  VideoStreamType2["Arbitrary"] = "arbitrary";
  VideoStreamType2["Raw"] = "raw";
  VideoStreamType2["H264"] = "h264";
})(VideoStreamType || (VideoStreamType = {}));
function ffmpegPath() {
  return process.env.FFMPEG_PATH ?? "ffmpeg";
}
function toCodecProfile(au) {
  let changed = false;
  const nals = au.nals.map((nal) => {
    if ((0, import_annexb.nalType)(nal) !== import_annexb.NalUnitType.Sps || nal[1] !== PROFILE_BASELINE || nal[2] & CONSTRAINT_SET2)
      return nal;
    const sps = Buffer.from(nal);
    sps[2] = sps[2] | CONSTRAINT_SET2;
    changed = true;
    return sps;
  });
  return changed ? { ...au, nals, data: (0, import_annexb.joinNalUnits)(nals) } : au;
}
function ffmpegOutput(ffmpeg) {
  const output = new import_node_stream.PassThrough();
  ffmpeg.stdout.pipe(output, { end: false });
  ffmpeg.once("close", (code, signal) => {
    if (code === 0)
      output.end();
    else
      output.destroy(new Error(`FFmpeg exited with ${code ?? signal}`));
  });
  return output;
}
class AccessUnitSource {
  output;
  process;
  units = [];
  /** No more units will be added. */
  done = false;
  /** Raw frames written to this encoder. */
  written = 0;
  /** Access units it produced. */
  produced = 0;
  splitter = new import_annexb.AnnexBSplitter();
  killed = false;
  constructor(output, process2, onUnit, onError) {
    this.output = output;
    this.process = process2;
    output.on("data", (chunk) => {
      for (const unit of this.splitter.push(chunk))
        this.add(unit);
      onUnit();
    });
    output.once("end", () => {
      for (const unit of this.splitter.flush())
        this.add(unit);
      this.done = true;
      onUnit();
    });
    output.once("error", (error) => {
      this.done = true;
      onError(error);
    });
    output.once("close", () => {
      this.done = true;
      onUnit();
    });
    if (process2) {
      process2.once("error", (error) => output.destroy(error));
      process2.stdin.on("error", () => {
      });
      process2.once("close", (code, signal) => {
        if (code !== 0 && !this.killed)
          onError(new Error(`FFmpeg encoder exited with ${code ?? signal}`));
      });
    }
  }
  write(frame) {
    this.written++;
    this.process.stdin.write(frame);
  }
  add(unit) {
    this.produced++;
    this.units.push(toCodecProfile(unit));
  }
  end() {
    this.process?.stdin.end();
  }
  kill() {
    this.killed = true;
    this.output.destroy();
    if (this.process && this.process.exitCode === null)
      this.process.kill("SIGKILL");
  }
}
const MAX_QUEUED_UNITS = 4;
const MAX_IN_FLIGHT = 2;
class VideoResource {
  metadata;
  width;
  height;
  fps;
  /** Milliseconds played so far. */
  playbackDuration = 0;
  /** Why the input stopped early, when it did (for example FFmpeg missing or a bad file). */
  error;
  /** Encoders in output order; the head is drained before moving on. */
  sources = [];
  input;
  frameBytes;
  encoderArgs;
  pendingRaw = Buffer.alloc(0);
  inputEnded = false;
  keyframeWanted = false;
  frames = 0;
  destroyed = false;
  /** @internal Use `createVideoResource`. */
  constructor(input, options) {
    this.metadata = options.metadata;
    this.width = options.width;
    this.height = options.height;
    this.fps = options.fps;
    this.frameBytes = options.width * options.height * 3 / 2;
    this.encoderArgs = options.encoderArgs;
    this.input = input;
    input.once("error", (error) => this.fail(error));
    if (!this.encoderArgs) {
      this.sources.push(new AccessUnitSource(input, void 0, this.flow, this.fail));
      return;
    }
    input.on("data", (chunk) => this.raw(chunk));
    input.once("end", () => {
      this.inputEnded = true;
      this.flow();
    });
    input.once("close", () => {
      if (this.inputEnded)
        return;
      this.inputEnded = true;
      this.flow();
    });
    this.spawnEncoder();
  }
  /** True once every frame was read. */
  get ended() {
    return this.destroyed || this.sources.every((source) => source.done && !source.units.length);
  }
  /** True when at least one frame is ready. */
  get readable() {
    return this.sources.some((source) => source.units.length > 0);
  }
  /**
   * Asks for an IDR as soon as possible (the engine's `VideoKeyframeNeeded`). Returns false when
   * the resource cannot produce one on demand (`H264` input) or has ended.
   */
  requestKeyframe() {
    if (!this.encoderArgs || this.destroyed || this.inputEnded)
      return false;
    if (this.frames === 0)
      return true;
    this.keyframeWanted = true;
    return true;
  }
  /** @internal The next access unit, or undefined when none is buffered yet. */
  read() {
    while (this.sources.length) {
      const head = this.sources[0];
      const unit = head.units.shift();
      if (unit) {
        const duration = VIDEO_CLOCK_RATE / this.fps;
        const frame = {
          data: unit.data,
          keyframe: unit.keyframe,
          timestamp: Math.round(this.frames * duration),
          duration
        };
        this.frames++;
        this.playbackDuration = this.frames * 1e3 / this.fps;
        this.flow();
        return frame;
      }
      if (!head.done || this.sources.length === 1)
        break;
      this.sources.shift();
    }
    return void 0;
  }
  /** @internal */
  destroy() {
    this.destroyed = true;
    this.input.destroy();
    for (const source of this.sources)
      source.kill();
  }
  fail = (error) => {
    this.error ??= error;
    this.destroy();
  };
  spawnEncoder() {
    const encoder = (0, import_node_child_process.spawn)(ffmpegPath(), this.encoderArgs, { stdio: ["pipe", "pipe", "inherit"] });
    const source = new AccessUnitSource(encoder.stdout, encoder, this.flow, this.fail);
    this.sources.push(source);
    return source;
  }
  raw(chunk) {
    this.pendingRaw = this.pendingRaw.length ? Buffer.concat([this.pendingRaw, chunk]) : chunk;
    this.flow();
  }
  /** Units queued for reading, across encoders. */
  get queued() {
    return this.sources.reduce((sum, source) => sum + source.units.length, 0);
  }
  /**
   * Feeds raw frames to the encoder while little is queued or in flight, and pauses the input
   * otherwise. FFmpeg reads its input ahead, so frames are held back here rather than in the
   * encoder: a frame still here can go to a fresh encoder when an IDR is wanted.
   */
  flow = () => {
    if (this.destroyed)
      return;
    if (!this.encoderArgs) {
      const source = this.sources[0];
      if (source.units.length > MAX_QUEUED_UNITS)
        source.output.pause();
      else
        source.output.resume();
      return;
    }
    while (this.pendingRaw.length >= this.frameBytes) {
      let encoder = this.sources.at(-1);
      if (encoder.written - encoder.produced >= MAX_IN_FLIGHT || this.queued >= MAX_QUEUED_UNITS)
        break;
      const frame = this.pendingRaw.subarray(0, this.frameBytes);
      this.pendingRaw = this.pendingRaw.subarray(this.frameBytes);
      if (this.keyframeWanted) {
        this.keyframeWanted = false;
        if (encoder.written) {
          encoder.end();
          encoder = this.spawnEncoder();
        }
      }
      encoder.write(frame);
    }
    if (this.pendingRaw.length >= this.frameBytes)
      this.input.pause();
    else if (this.inputEnded)
      this.sources.at(-1).end();
    else if (this.input.isPaused())
      this.input.resume();
  };
}
function encoderArgs(width, height, fps, bitrate, gop) {
  return [
    "-hide_banner",
    "-loglevel",
    "error",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "yuv420p",
    "-s",
    `${width}x${height}`,
    "-r",
    String(fps),
    "-i",
    "pipe:0",
    "-an",
    "-c:v",
    "libx264",
    "-profile:v",
    "baseline",
    "-level:v",
    "3.1",
    "-preset",
    "veryfast",
    "-tune",
    "zerolatency",
    "-pix_fmt",
    "yuv420p",
    "-g",
    String(gop),
    "-keyint_min",
    String(gop),
    "-sc_threshold",
    "0",
    "-bf",
    "0",
    "-b:v",
    String(bitrate),
    "-maxrate",
    String(bitrate),
    "-bufsize",
    String(Math.round(bitrate / 2)),
    // SPS and PPS before every IDR, and an AUD in front of each picture.
    "-x264-params",
    "repeat-headers=1",
    "-bsf:v",
    "h264_metadata=aud=insert",
    "-fps_mode",
    "passthrough",
    "-f",
    "h264",
    "pipe:1"
  ];
}
function decodeToRaw(input, width, height, fps, inputArgs) {
  const ffmpeg = (0, import_node_child_process.spawn)(ffmpegPath(), [
    "-hide_banner",
    "-loglevel",
    "error",
    ...inputArgs,
    "-i",
    typeof input === "string" ? input : "pipe:0",
    "-an",
    "-vf",
    `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2,fps=${fps},format=yuv420p`,
    "-f",
    "rawvideo",
    "-pix_fmt",
    "yuv420p",
    "pipe:1"
  ], { stdio: ["pipe", "pipe", "inherit"] });
  const output = ffmpegOutput(ffmpeg);
  ffmpeg.once("error", (error) => output.destroy(error));
  ffmpeg.stdin.on("error", () => {
  });
  if (typeof input === "string") {
    ffmpeg.stdin.end();
  } else {
    input.on("error", (error) => output.destroy(error));
    input.pipe(ffmpeg.stdin);
  }
  output.once("close", () => {
    if (typeof input !== "string") {
      input.unpipe(ffmpeg.stdin);
      input.destroy();
    }
    if (ffmpeg.exitCode === null)
      ffmpeg.kill("SIGKILL");
  });
  return output;
}
function createVideoResource(input, options) {
  const { width, height } = options;
  const fps = options.fps ?? 15;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 || width % 2 || height % 2) {
    throw new Error("Video width and height must be positive even integers");
  }
  if (!Number.isFinite(fps) || fps <= 0)
    throw new Error("Video fps must be a positive finite number");
  const type = options.inputType ?? VideoStreamType.Arbitrary;
  const common = { width, height, fps, metadata: options.metadata };
  if (type === VideoStreamType.H264) {
    return new VideoResource(typeof input === "string" ? (0, import_node_fs.createReadStream)(input) : input, common);
  }
  const gop = options.keyframeInterval ?? Math.max(1, Math.round(fps * 2));
  const args = encoderArgs(width, height, fps, options.bitrate ?? 6e5, gop);
  const raw = type === VideoStreamType.Raw ? typeof input === "string" ? (0, import_node_fs.createReadStream)(input) : input : decodeToRaw(input, width, height, fps, options.inputArgs ?? []);
  return new VideoResource(raw, { ...common, encoderArgs: args });
}
function createVideoFileWriter(path, options = {}) {
  const ffmpeg = (0, import_node_child_process.spawn)(ffmpegPath(), [
    "-hide_banner",
    "-loglevel",
    "error",
    "-f",
    "h264",
    "-framerate",
    String(options.fps ?? 15),
    "-i",
    "pipe:0",
    ...options.transcode ? [] : ["-c:v", "copy"],
    ...options.outputArgs ?? [],
    "-y",
    path
  ], { stdio: ["pipe", "ignore", "pipe"] });
  let stderr = "";
  ffmpeg.stderr.on("data", (chunk) => {
    stderr = (stderr + chunk.toString()).slice(-4096);
  });
  ffmpeg.stdin.on("error", () => {
  });
  const finished = new Promise((resolve, reject) => {
    ffmpeg.once("error", reject);
    ffmpeg.once("close", (code) => {
      if (code === 0)
        resolve();
      else
        reject(new Error(`FFmpeg exited with ${code}: ${stderr.trim()}`));
    });
  });
  void finished.catch(() => {
  });
  return Object.assign(ffmpeg.stdin, { finished });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  VIDEO_CLOCK_RATE,
  VIDEO_CODEC,
  VideoResource,
  VideoStreamType,
  createVideoFileWriter,
  createVideoResource
});
