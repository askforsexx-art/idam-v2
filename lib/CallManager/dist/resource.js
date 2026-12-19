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
var resource_exports = {};
__export(resource_exports, {
  AudioResource: () => AudioResource,
  StreamType: () => StreamType,
  createAudioResource: () => createAudioResource
});
module.exports = __toCommonJS(resource_exports);
var import_node_child_process = require("node:child_process");
var import_node_fs = require("node:fs");
var import_node_stream = require("node:stream");
var import_audio = require("./audio.js");
var StreamType;
(function(StreamType2) {
  StreamType2["Raw"] = "raw";
  StreamType2["Arbitrary"] = "arbitrary";
})(StreamType || (StreamType = {}));
class AudioResource {
  metadata;
  /** Milliseconds played so far. */
  playbackDuration = 0;
  volume;
  frames = [];
  splitter = new import_audio.FrameSplitter();
  sourceEnded = false;
  /** Why the input stopped early, when it did (for example FFmpeg missing or a bad file). */
  error;
  stream;
  constructor(stream, options) {
    this.metadata = options.metadata;
    this.stream = stream;
    if (options.inlineVolume) {
      this.volume = {
        volume: 1,
        setVolume(volume) {
          this.volume = Math.max(0, volume);
        }
      };
    }
    stream.on("data", (chunk) => {
      for (const frame of this.splitter.push(chunk))
        this.frames.push(frame);
      if (this.frames.length > 32)
        stream.pause();
    });
    stream.once("end", () => {
      const last = this.splitter.flush();
      if (last)
        this.frames.push(last);
      this.sourceEnded = true;
    });
    stream.once("error", (error) => {
      this.sourceEnded = true;
      this.error = error;
    });
    stream.once("close", () => {
      this.sourceEnded = true;
    });
  }
  /** True once every frame was read. */
  get ended() {
    return this.sourceEnded && this.frames.length === 0;
  }
  /** True when at least one frame is ready. */
  get readable() {
    return this.frames.length > 0;
  }
  /** @internal The next frame, or undefined when none is buffered yet. */
  read() {
    const frame = this.frames.shift();
    if (this.frames.length < 8 && this.stream.isPaused())
      this.stream.resume();
    if (!frame)
      return void 0;
    this.playbackDuration += import_audio.FRAME_MS;
    const gain = this.volume?.volume ?? 1;
    if (gain !== 1) {
      for (let i = 0; i < frame.length; i++)
        frame[i] = Math.max(-32768, Math.min(32767, Math.round(frame[i] * gain)));
    }
    return frame;
  }
  /** @internal */
  destroy() {
    this.stream.destroy();
  }
}
function ffmpegPath() {
  return process.env.FFMPEG_PATH ?? "ffmpeg";
}
function transcode(input) {
  const ffmpeg = (0, import_node_child_process.spawn)(ffmpegPath(), [
    "-hide_banner",
    "-loglevel",
    "error",
    "-i",
    typeof input === "string" ? input : "pipe:0",
    "-f",
    "s16le",
    "-ar",
    String(import_audio.SAMPLE_RATE),
    "-ac",
    "1",
    "pipe:1"
  ], { stdio: ["pipe", "pipe", "inherit"] });
  const output = new import_node_stream.PassThrough();
  ffmpeg.stdout.pipe(output, { end: false });
  ffmpeg.once("close", (code, signal) => {
    if (code === 0)
      output.end();
    else
      output.destroy(new Error(`FFmpeg exited with ${code ?? signal}`));
  });
  ffmpeg.once("error", (error) => output.destroy(error));
  ffmpeg.stdin.on("error", () => {
  });
  if (typeof input !== "string") {
    input.on("error", (error) => output.destroy(error));
    input.pipe(ffmpeg.stdin);
  } else {
    ffmpeg.stdin.end();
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
function createAudioResource(input, options = {}) {
  const type = options.inputType ?? StreamType.Arbitrary;
  let stream;
  if (type === StreamType.Raw) {
    stream = typeof input === "string" ? (0, import_node_fs.createReadStream)(input) : input;
  } else {
    stream = transcode(input);
  }
  return new AudioResource(stream, { inlineVolume: options.inlineVolume, metadata: options.metadata });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AudioResource,
  StreamType,
  createAudioResource
});
