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
var dist_exports = {};
__export(dist_exports, {
  AnnexBSplitter: () => import_annexb.AnnexBSplitter,
  AudioPlayer: () => import_player.AudioPlayer,
  AudioPlayerStatus: () => import_player.AudioPlayerStatus,
  AudioResource: () => import_resource.AudioResource,
  Call: () => import_call.Call,
  CallManager: () => import_manager.CallManager,
  CallReceiver: () => import_receiver.CallReceiver,
  CallStatus: () => import_call.CallStatus,
  FRAME_MS: () => import_audio.FRAME_MS,
  FRAME_SAMPLES: () => import_audio.FRAME_SAMPLES,
  IncomingCall: () => import_manager.IncomingCall,
  NalUnitType: () => import_annexb.NalUnitType,
  SAMPLE_RATE: () => import_audio.SAMPLE_RATE,
  SpeakingMap: () => import_receiver.SpeakingMap,
  StreamType: () => import_resource.StreamType,
  VIDEO_CLOCK_RATE: () => import_video.VIDEO_CLOCK_RATE,
  VIDEO_CODEC: () => import_video.VIDEO_CODEC,
  VideoPlayer: () => import_video_player.VideoPlayer,
  VideoPlayerStatus: () => import_video_player.VideoPlayerStatus,
  VideoReceiver: () => import_video_receiver.VideoReceiver,
  VideoResource: () => import_video.VideoResource,
  VideoStreamType: () => import_video.VideoStreamType,
  createAudioPlayer: () => import_player.createAudioPlayer,
  createAudioResource: () => import_resource.createAudioResource,
  createBrowserDatachannelDialer: () => import_browser.createBrowserDatachannelDialer,
  createCallManager: () => import_manager.createCallManager,
  createNodeDatachannelDialer: () => import_node.createNodeDatachannelDialer,
  createVideoFileWriter: () => import_video.createVideoFileWriter,
  createVideoPlayer: () => import_video_player.createVideoPlayer,
  createVideoResource: () => import_video.createVideoResource,
  entersState: () => import_util.entersState,
  joinNalUnits: () => import_annexb.joinNalUnits,
  nalType: () => import_annexb.nalType,
  splitAccessUnits: () => import_annexb.splitAccessUnits,
  splitNalUnits: () => import_annexb.splitNalUnits,
  spsCodec: () => import_annexb.spsCodec
});
module.exports = __toCommonJS(dist_exports);
var import_manager = require("./manager.js");
var import_call = require("./call.js");
var import_receiver = require("./receiver.js");
var import_player = require("./player.js");
var import_resource = require("./resource.js");
var import_video = require("./video.js");
var import_video_player = require("./video-player.js");
var import_video_receiver = require("./video-receiver.js");
var import_annexb = require("./annexb.js");
var import_util = require("./util.js");
var import_audio = require("./audio.js");
var import_node = require("./relay/node.js");
var import_browser = require("./relay/browser.js");
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AnnexBSplitter,
  AudioPlayer,
  AudioPlayerStatus,
  AudioResource,
  Call,
  CallManager,
  CallReceiver,
  CallStatus,
  FRAME_MS,
  FRAME_SAMPLES,
  IncomingCall,
  NalUnitType,
  SAMPLE_RATE,
  SpeakingMap,
  StreamType,
  VIDEO_CLOCK_RATE,
  VIDEO_CODEC,
  VideoPlayer,
  VideoPlayerStatus,
  VideoReceiver,
  VideoResource,
  VideoStreamType,
  createAudioPlayer,
  createAudioResource,
  createBrowserDatachannelDialer,
  createCallManager,
  createNodeDatachannelDialer,
  createVideoFileWriter,
  createVideoPlayer,
  createVideoResource,
  entersState,
  joinNalUnits,
  nalType,
  splitAccessUnits,
  splitNalUnits,
  spsCodec
});
