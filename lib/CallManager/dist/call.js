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
var call_exports = {};
__export(call_exports, {
  Call: () => Call,
  CallStatus: () => CallStatus
});
module.exports = __toCommonJS(call_exports);
var import_node_events = require("node:events");
var import_receiver = require("./receiver.js");
var import_video_player = require("./video-player.js");
var import_video_receiver = require("./video-receiver.js");
var CallStatus;
(function(CallStatus2) {
  CallStatus2["Offering"] = "offering";
  CallStatus2["Ringing"] = "ringing";
  CallStatus2["Waiting"] = "waiting";
  CallStatus2["Connecting"] = "connecting";
  CallStatus2["Active"] = "active";
  CallStatus2["Ended"] = "ended";
})(CallStatus || (CallStatus = {}));
const userOf = (jid) => jid.replace(/:\d+@/, "@");
class Call extends import_node_events.EventEmitter {
  wasm;
  direction;
  receiver;
  /** Incoming video, per sender. Also reachable as `call.receiver.video(jid)`. */
  videoReceiver;
  current;
  player;
  videoPlayer;
  /** Identity of the current subscription of each kind, so a stale handle cannot detach a newer one. */
  audioSubscription;
  videoSubscription;
  framesDropped = 0;
  videoFramesDropped = 0;
  localHangup = false;
  hangingUp;
  peerReason;
  mediaClose;
  lostConnection = false;
  eventsDrained = false;
  sendingVideo;
  /**
   * Bumped by stopVideo(), so a start that completes after a stop leaves video off. A start that
   * fails changes nothing, so it cannot cancel an earlier start.
   */
  videoStops = 0;
  /**
   * Video starts and stops reach the engine one at a time, in call order. A start can wait on the
   * engine (a group call's lock), and a stop that overtook it would leave the engine sending.
   */
  videoQueue = Promise.resolve();
  grouped;
  /** Connected participants of the last roster, by user jid. */
  connected = /* @__PURE__ */ new Map();
  sink = {
    ready: () => this.current.status === CallStatus.Active,
    writeFrame: (frame) => {
      if (!this.wasm.pushPcm(frame))
        this.framesDropped++;
    }
  };
  videoSink = {
    ready: () => this.current.status === CallStatus.Active && this.sendingVideo,
    writeVideoFrame: (frame) => {
      if (!this.wasm.pushVideo(frame.data, frame.timestamp >>> 0))
        this.videoFramesDropped++;
    }
  };
  /** @internal */
  constructor(wasm, direction, options = {}) {
    super();
    this.wasm = wasm;
    this.direction = direction;
    this.grouped = options.kind === "group";
    this.sendingVideo = options.video ?? false;
    this.videoReceiver = new import_video_receiver.VideoReceiver({ requestKeyframe: () => this.wasm.requestPeerKeyframe(true) });
    this.receiver = new import_receiver.CallReceiver(() => this.peer, this.videoReceiver);
    this.current = { status: direction === "outgoing" ? CallStatus.Offering : CallStatus.Connecting };
    void this.pumpEvents();
    void this.pumpAudio();
    void this.pumpVideo();
    void this.wasm.waitEnded().then(() => this.refresh());
  }
  get id() {
    return this.wasm.id;
  }
  /**
   * The other side: the answering device (or the user, before one answered) of a 1:1 call, and
   * `<call-id>@call` for a group call.
   */
  get peer() {
    return this.wasm.peer;
  }
  /** Who started the call. */
  get creator() {
    return this.wasm.creator;
  }
  get kind() {
    if (!this.grouped && this.wasm.groupState() !== void 0)
      this.grouped = true;
    return this.grouped ? "group" : "direct";
  }
  get isGroup() {
    return this.kind === "group";
  }
  get state() {
    return this.current;
  }
  get status() {
    return this.current.status;
  }
  get muted() {
    return this.wasm.isMuted();
  }
  /** True while we send video. */
  get videoEnabled() {
    return this.sendingVideo;
  }
  /** WhatsApp's video state of each direction, or undefined once the call ended. */
  get videoStates() {
    return this.wasm.videoStates();
  }
  /** @internal The media engine's counters as a debug string, for diagnostics. Not a stable format. */
  get mediaStats() {
    return this.wasm.mediaStats();
  }
  /** Roster, waiting room, raised hands and screen shares. Undefined for a 1:1 call. */
  get groupState() {
    return this.wasm.groupState();
  }
  /** Everyone connected to a group call (you included), from the latest roster. Empty for a 1:1 call. */
  get participants() {
    return (this.groupState?.snapshot?.participants ?? []).filter((participant) => participant.state === "connected");
  }
  /** The waiting room of a call-link call, when it has one. */
  get waitingRoom() {
    return this.groupState?.waitingRoom ?? void 0;
  }
  subscribe(player) {
    const subscription = {};
    if (player instanceof import_video_player.VideoPlayer) {
      this.videoPlayer?.unsubscribe(this.videoSink);
      this.videoPlayer = player;
      this.videoSubscription = subscription;
      player.subscribe(this.videoSink);
      return {
        player,
        unsubscribe: () => {
          if (this.videoSubscription !== subscription)
            return;
          player.unsubscribe(this.videoSink);
          this.videoPlayer = void 0;
          this.videoSubscription = void 0;
        }
      };
    }
    this.player?.unsubscribe(this.sink);
    this.player = player;
    this.audioSubscription = subscription;
    player.subscribe(this.sink);
    return {
      player,
      unsubscribe: () => {
        if (this.audioSubscription !== subscription)
          return;
        player.unsubscribe(this.sink);
        this.player = void 0;
        this.audioSubscription = void 0;
      }
    };
  }
  /** Mutes the microphone side and tells the other side, like the mute button in the app. */
  async setMuted(muted) {
    await this.wasm.setMuted(muted);
  }
  /**
   * Turns our video on. In a 1:1 call this asks the peer to upgrade to video; in a group call
   * whose media is video it starts sending. Frames come from the subscribed VideoPlayer.
   */
  async startVideo(options = {}) {
    const stops = this.videoStops;
    await this.queueVideo(() => this.wasm.startVideo(this.fps(options)));
    this.videoStarted(stops);
  }
  /** Accepts the peer's request to upgrade to video (`videoUpgradeRequest`), sending ours too. */
  async acceptVideo(options = {}) {
    const stops = this.videoStops;
    await this.queueVideo(() => this.wasm.acceptVideo(this.fps(options)));
    this.videoStarted(stops);
  }
  /** Turns our video back on after `stopVideo()` in a call that is already video. */
  async resumeVideo(options = {}) {
    const stops = this.videoStops;
    await this.queueVideo(() => this.wasm.resumeVideo(this.fps(options)));
    this.videoStarted(stops);
  }
  /**
   * The engine turned our video on. A call that ended meanwhile stays without video, and so does
   * one where stopVideo() was called meanwhile.
   */
  videoStarted(stops) {
    if (this.current.status === CallStatus.Ended || stops !== this.videoStops)
      return;
    this.sendingVideo = true;
    this.videoPlayer?.requestKeyframe();
  }
  /** Stops sending video. The other side's video keeps arriving. */
  async stopVideo() {
    this.videoStops++;
    this.sendingVideo = false;
    await this.queueVideo(() => this.wasm.stopVideo());
  }
  /** Runs `op` after every video start or stop called before it, whether those succeeded or not. */
  queueVideo(op) {
    const run = this.videoQueue.then(op, op);
    this.videoQueue = run.then(() => {
    }, () => {
    });
    return run;
  }
  /** Re-sends a video upgrade request the peer has not answered yet. */
  async reRequestVideoUpgrade() {
    await this.wasm.reRequestVideoUpgrade();
  }
  /** Rotation of our camera in quarter turns clockwise (0 to 3). */
  async setVideoOrientation(quarterTurns) {
    await this.wasm.setVideoOrientation(quarterTurns);
  }
  /** Asks the other side (every video sender, in a group) for a keyframe. Throttled. */
  requestKeyframe() {
    this.wasm.requestPeerKeyframe(true);
  }
  /** Forward error correction on our video in a 1:1 call. On by default. */
  setVideoFec(enabled) {
    this.wasm.setVideoFec(enabled);
  }
  /** Invites `jid` (a user not in the call yet). A 1:1 call becomes a group call. */
  async invite(jid) {
    await this.wasm.inviteParticipant(jid);
    this.grouped = true;
  }
  /** Rings `jid` again, a roster member who is not connected. */
  async ring(jid) {
    await this.wasm.ringParticipant(jid);
  }
  /** Raises (or lowers) our hand in a group call. */
  async raiseHand(raised = true) {
    await this.wasm.setHandRaised(raised);
  }
  /** Sends an emoji reaction in a group call; an empty string removes ours. */
  react(emoji) {
    this.wasm.sendReaction(emoji);
  }
  /** Marks our video as a screen share, or back as camera with `stopScreenShare()`. */
  async startScreenShare(screenShareId) {
    await this.wasm.startScreenShare(screenShareId);
  }
  async stopScreenShare() {
    await this.wasm.stopScreenShare();
  }
  /** Call links: require (or stop requiring) an admin to admit people. */
  async setApprovalRequired(required) {
    await this.wasm.setApprovalRequired(required);
  }
  /** Call links: lets `jid` in from the waiting room. */
  async admit(jid) {
    await this.wasm.admitWaitingUser(jid);
  }
  /** Call links: turns `jid` away from the waiting room. */
  async deny(jid) {
    await this.wasm.denyWaitingUser(jid);
  }
  stats() {
    return {
      codec: "mlow",
      ...this.wasm.stats(),
      framesDropped: this.framesDropped,
      videoFramesDropped: this.videoFramesDropped
    };
  }
  /** Hangs up (leaves, in a group call). Safe to call more than once, also concurrently. */
  hangup() {
    if (this.current.status === CallStatus.Ended)
      return Promise.resolve();
    this.hangingUp ??= (async () => {
      this.localHangup = true;
      await this.wasm.terminate();
      this.end({ by: "local" });
    })();
    return this.hangingUp;
  }
  /** Alias of `hangup()`, for discord.js muscle memory. */
  destroy() {
    return this.hangup();
  }
  /** @internal A signaling stanza for this call arrived. */
  signal(action) {
    if (!this.isGroup) {
      if (action.type === "terminate")
        this.peerReason = action.reason ?? "terminate";
      if (action.type === "reject" && !action.reason)
        this.peerReason = "declined";
    } else if (action.type === "terminate" && action.reason === "group_call_ended") {
      this.peerReason = action.reason;
    }
    this.refresh();
  }
  /** @internal WhatsApp reported the peer's device ringing. */
  ringing() {
    if (this.direction === "outgoing" && this.current.status === CallStatus.Offering)
      this.setStatus(CallStatus.Ringing);
  }
  /** @internal The socket closed; the engine is ending every call locally. */
  connectionLost() {
    this.lostConnection = true;
  }
  /** @internal Re-reads the engine's phase. */
  refresh() {
    if (this.current.status === CallStatus.Ended)
      return;
    const phase = this.wasm.phase();
    const groupUp = this.isGroup && (this.groupState?.snapshot?.participants ?? []).filter((participant) => participant.state === "connected").length > 1;
    if (groupUp && (phase === "calling" || phase === "ringing" || phase === "connecting")) {
      return this.setStatus(CallStatus.Active);
    }
    switch (phase) {
      case "calling":
        return this.setStatus(this.direction === "outgoing" ? CallStatus.Offering : CallStatus.Connecting);
      case "ringing":
        return this.setStatus(this.direction === "outgoing" ? CallStatus.Ringing : CallStatus.Connecting);
      case "waiting":
        return this.setStatus(CallStatus.Waiting);
      case "connecting":
        return this.setStatus(CallStatus.Connecting);
      case "active":
        return this.setStatus(this.wasm.mediaConnected() || this.isGroup ? CallStatus.Active : CallStatus.Connecting);
      default:
        return this.endedByEngine();
    }
  }
  fps(options) {
    if (options.fps)
      return options.fps;
    const state = this.videoPlayer?.state;
    return state && "resource" in state ? state.resource.fps : void 0;
  }
  /**
   * The engine says the call is over. The reason comes from what we saw: a local hangup, a peer
   * terminate, a closed socket, or a media failure (which arrives on the event stream, so wait for
   * that stream to drain before blaming the peer).
   */
  endedByEngine() {
    if (this.localHangup)
      return this.end({ by: "local" });
    if (this.lostConnection)
      return this.end({ by: "connection" });
    if (this.peerReason)
      return this.end({ by: "peer", reason: this.peerReason });
    if (this.mediaClose)
      return this.end({ by: "media", ...this.mediaClose });
    if (!this.eventsDrained) {
      setTimeout(() => {
        this.eventsDrained = true;
        this.refresh();
      }, 1e3).unref?.();
      return;
    }
    this.end({ by: "peer" });
  }
  setStatus(status) {
    if (this.current.status === status)
      return;
    const previous = this.current;
    this.current = { status };
    this.emit("stateChange", previous, this.current);
    this.emit(status, previous, this.current);
  }
  end(reason) {
    if (this.current.status === CallStatus.Ended)
      return;
    const previous = this.current;
    this.current = { status: CallStatus.Ended, endReason: reason };
    this.player?.unsubscribe(this.sink);
    this.player = void 0;
    this.audioSubscription = void 0;
    this.videoPlayer?.unsubscribe(this.videoSink);
    this.videoPlayer = void 0;
    this.videoSubscription = void 0;
    this.sendingVideo = false;
    this.receiver.close();
    this.videoReceiver.close();
    this.emit("stateChange", previous, this.current);
    this.emit(CallStatus.Ended, previous, this.current);
  }
  /** Emits join and leave events against the previous roster's connected set. */
  roster(update) {
    this.grouped = true;
    const next = new Map(update.participants.filter((participant) => participant.state === "connected").map((participant) => [participant.jid, participant]));
    const previous = this.connected;
    this.connected = next;
    this.emit("rosterUpdate", update);
    for (const [jid, participant] of next) {
      if (!previous.has(jid))
        this.emit("participantJoin", participant);
    }
    for (const [jid, participant] of previous) {
      if (!next.has(jid))
        this.emit("participantLeave", participant);
    }
    this.refresh();
  }
  handle(event) {
    switch (event.type) {
      case "mediaConnected":
        this.refresh();
        break;
      case "closed": {
        const { reason, detail } = event;
        if (reason !== "local") {
          this.mediaClose = { reason: reason ?? "unknown", detail };
          if (!this.localHangup && !this.peerReason && !this.lostConnection)
            this.end({ by: "media", ...this.mediaClose });
        }
        break;
      }
      case "relayAllocateFailed":
      case "relayAllocateTimedOut":
      case "mediaSetupFailed":
      case "relayReconnectTimedOut": {
        const { code, reason } = event;
        const detail = code ?? reason;
        if (this.listenerCount("error")) {
          const suffix = detail === void 0 || detail === "" ? "" : ` (${detail})`;
          this.emit("error", new Error(`call media failed: ${event.type}${suffix}`));
        }
        break;
      }
      case "videoKeyframeNeeded":
        this.videoPlayer?.requestKeyframe();
        this.emit("keyframeNeeded");
        break;
      case "peerVideoStateChanged": {
        const { source, state, upgradeRequest } = event;
        this.emit("peerVideo", state, source);
        if (upgradeRequest)
          this.emit("videoUpgradeRequest", source);
        break;
      }
      case "groupUpdated":
        this.roster(event.update);
        break;
      case "waitingRoomUpdated":
        this.grouped = true;
        this.emit("waitingRoom", event.room);
        this.refresh();
        break;
      case "handRaised": {
        const { participant, raised } = event;
        this.emit("handRaised", participant, raised);
        break;
      }
      case "screenShareChanged": {
        const { participant, state } = event;
        this.emit("screenShare", participant, state);
        break;
      }
      case "reaction": {
        const { participant, device, emoji, removed } = event;
        this.emit("reaction", { participant, device, emoji, removed });
        break;
      }
    }
    this.emit("debug", event);
  }
  async pumpEvents() {
    for (; ; ) {
      const event = await this.wasm.nextEvent();
      if (!event)
        break;
      this.handle(event);
    }
    this.eventsDrained = true;
    this.refresh();
  }
  async pumpAudio() {
    for (; ; ) {
      const frame = await this.wasm.pullPcm();
      if (!frame)
        break;
      this.receiver.frame(frame);
    }
  }
  async pumpVideo() {
    for (; ; ) {
      const frame = await this.wasm.pullVideo();
      if (!frame)
        break;
      const device = frame.device ?? this.peer;
      this.videoReceiver.frame({
        data: frame.data,
        keyframe: frame.keyframe,
        orientation: (frame.orientation & 3) * 90,
        sender: frame.sender ?? userOf(device),
        device,
        timestamp: frame.timestamp
      });
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Call,
  CallStatus
});
