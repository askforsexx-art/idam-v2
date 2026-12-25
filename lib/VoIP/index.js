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
var VoIP_exports = {};
__export(VoIP_exports, {
  ActiveCall: () => ActiveCall,
  AudioFeeder: () => import_audio_feeder2.AudioFeeder,
  CallState: () => import_types.CallState,
  VIDEO_FORMAT_I420: () => import_video_feeder2.VIDEO_FORMAT_I420,
  VideoFeeder: () => import_video_feeder2.VideoFeeder,
  VoipClient: () => VoipClient,
  default: () => VoIP_default,
  makeVoipClient: () => makeVoipClient
});
module.exports = __toCommonJS(VoIP_exports);
var import_node_events = require("node:events");
var import_node_crypto = require("node:crypto");
var import_WABinary = require("../WABinary/index.js");
var import_wasm_engine = require("./wasm-engine.js");
var import_relay_transport = require("./relay-transport.js");
var import_signaling = require("./signaling.js");
var import_audio_feeder = require("./audio-feeder.js");
var import_video_feeder = require("./video-feeder.js");
var import_types = require("./types.js");
var import_video_feeder2 = require("./video-feeder.js");
var import_audio_feeder2 = require("./audio-feeder.js");
const SHA256_LEN = 32;
const toBareJid = (jid) => {
  if (!jid) return jid;
  const value = String(jid);
  const at = value.indexOf("@");
  if (at < 0) return value;
  const user = value.slice(0, at).split(":")[0];
  return `${user}@${value.slice(at + 1)}`;
};
const normalizeTargetInput = (target) => {
  const raw = String(target ?? "").trim();
  if (!raw) throw new Error("Target phone number or JID is required");
  if ((0, import_WABinary.isLidUser)(raw)) {
    return { isLid: true, lidJid: toBareJid(raw), pnJid: "" };
  }
  if (raw.includes("@")) {
    const decoded = (0, import_WABinary.jidDecode)(raw);
    const digits2 = String(decoded?.user ?? raw.split("@")[0]).replace(/\D/g, "");
    if (!digits2) throw new Error(`Invalid target JID: ${raw}`);
    return { isLid: false, lidJid: "", pnJid: `${digits2}@s.whatsapp.net` };
  }
  const digits = raw.replace(/\D/g, "");
  if (!digits) throw new Error(`Invalid phone number: ${raw}`);
  return { isLid: false, lidJid: "", pnJid: `${digits}@s.whatsapp.net` };
};
const computeHkdf = (key, salt, info, length) => {
  const effectiveSalt = salt && salt.length > 0 ? Buffer.from(salt) : Buffer.alloc(SHA256_LEN, 0);
  const prk = (0, import_node_crypto.createHmac)("sha256", effectiveSalt).update(key).digest();
  const blocks = Math.ceil(length / SHA256_LEN);
  const okm = Buffer.alloc(blocks * SHA256_LEN);
  let prev = Buffer.alloc(0);
  for (let i = 1; i <= blocks; i += 1) {
    prev = (0, import_node_crypto.createHmac)("sha256", prk).update(prev).update(info).update(Buffer.from([i])).digest();
    prev.copy(okm, (i - 1) * SHA256_LEN);
  }
  return new Uint8Array(okm.buffer, okm.byteOffset, length);
};
const computeHmacSha256 = (data, key) => {
  const result = (0, import_node_crypto.createHmac)("sha256", Buffer.from(key)).update(data).digest();
  return new Uint8Array(result.buffer, result.byteOffset, result.byteLength);
};
const isCallReceiptNode = (node) => {
  if (node?.tag !== "receipt") return false;
  const child = Array.isArray(node.content) ? node.content[0] : null;
  return !!(child?.attrs?.["call-id"] || child?.attrs?.call_id);
};
class ActiveCall extends import_node_events.EventEmitter {
  constructor(callId, engine, durationMs) {
    super();
    this.callId = callId;
    this.engine = engine;
    this._state = import_types.CallState.Idle;
    this._endResolver = void 0;
    this._endPromise = void 0;
    this._endTimer = null;
    this._ended = false;
    this._audioSource = "silence";
    this._audioLoop = false;
    this.end = (reason = "hangup") => {
      if (this._ended) return;
      try {
        this.engine.endCall(0, true);
      } catch {
      }
      this._forceEnd(reason);
    };
    this.mute = (muted) => {
      try {
        this.engine.setMute(muted);
      } catch {
      }
    };
    this.waitForEnd = () => this._endPromise;
    this._playlist = [];
    this._feeder = null;
    this._idleTimer = null;
    this._endWhenQueueEmpty = true;
    this._idleGraceMs = 0;
    this._attachFeeder = (feeder) => {
      this._feeder = feeder;
    };
    this.play = (source) => {
      this._clearIdleTimer();
      this._playlist = [];
      if (this._feeder) {
        const hadCurrent = !!this._feeder.currentTrack;
        this._feeder.clearPlaylist();
        this._feeder.enqueue(source);
        if (hadCurrent) {
          this._feeder.skip();
        }
        return true;
      }
      this._playlist.push(source);
      return false;
    };
    this.enqueue = (source) => {
      this._clearIdleTimer();
      if (this._feeder) {
        return this._feeder.enqueue(source);
      }
      const tracks = Array.isArray(source) ? source : [source];
      for (const track of tracks) {
        if (track) {
          this._playlist.push(track);
        }
      }
      return this._playlist.length;
    };
    this.skip = () => this._feeder?.skip() ?? false;
    this.pause = () => { this._feeder?.pause(); };
    this.resume = () => { this._feeder?.resume(); };
    this.pausePlayback = this.pause;
    this.resumePlayback = this.resume;
    this.isPaused = () => !!this._feeder?.isPaused;
    this.queued = () => this._feeder?.playlistLength ?? this._playlist.length;
    this.nowPlaying = () => this._feeder?.currentTrack ?? null;
    this._video = false;
    this._videoSource = "black";
    this._videoPlaylist = [];
    this._videoFeeder = null;
    this._attachVideoFeeder = (feeder) => {
      this._videoFeeder = feeder;
    };
    this.playVideo = (source) => {
      this._videoPlaylist = [];
      if (this._videoFeeder) {
        const hadCurrent = !!this._videoFeeder.currentTrack;
        this._videoFeeder.clearPlaylist();
        this._videoFeeder.enqueue(source);
        if (hadCurrent) {
          this._videoFeeder.skip();
        }
        return true;
      }
      this._videoPlaylist.push(source);
      return false;
    };
    this.enqueueVideo = (source) => {
      if (this._videoFeeder) {
        return this._videoFeeder.enqueue(source);
      }
      const tracks = Array.isArray(source) ? source : [source];
      for (const track of tracks) {
        if (track) {
          this._videoPlaylist.push(track);
        }
      }
      return this._videoPlaylist.length;
    };
    this.skipVideo = () => this._videoFeeder?.skip() ?? false;
    this.queuedVideo = () => this._videoFeeder?.playlistLength ?? this._videoPlaylist.length;
    this.nowPlayingVideo = () => this._videoFeeder?.currentTrack ?? null;
    this.isVideo = () => this._video;
    this._screenShare = false;
    this.startScreenShare = () => {
      if (!this._video) {
        throw new Error("screen share needs a video call: pass video: true, or screenShare: true which implies it");
      }
      this._screenShare = true;
      try {
        return this.engine.startScreenShare();
      } catch {
        return void 0;
      }
    };
    this.stopScreenShare = () => {
      this._screenShare = false;
      try {
        return this.engine.stopScreenShare();
      } catch {
        return void 0;
      }
    };
    this.isScreenShare = () => this._screenShare;
    this._onVideoTrackStart = (track) => {
      this.emit("videotrack", track);
    };
    this._onVideoTrackEnd = (track) => {
      this.emit("videotrackend", track);
    };
    this._clearIdleTimer = () => {
      if (this._idleTimer) {
        clearTimeout(this._idleTimer);
        this._idleTimer = null;
      }
    };
    this._onTrackStart = (track) => {
      this._clearIdleTimer();
      this.emit("track", track);
    };
    this._onTrackEnd = (track) => {
      this.emit("trackend", track);
    };
    this._onPlaylistIdle = () => {
      this.emit("idle");
      if (!this._endWhenQueueEmpty) {
        return;
      }
      this._clearIdleTimer();
      this._idleTimer = setTimeout(() => {
        this._idleTimer = null;
        if (this._feeder?.playlistLength || this._feeder?.currentTrack) {
          return;
        }
        this.end("local_end");
      }, this._idleGraceMs);
    };
    this._updateState = (state) => {
      this._state = state;
      if (state === import_types.CallState.PreacceptReceived) {
        this.emit("ringing");
      } else if (state === import_types.CallState.Active) {
        this.emit("connected");
        if (this._screenShare) {
          try {
            this.engine.startScreenShare();
          } catch {
          }
        }
      } else if (state === import_types.CallState.Idle || state === import_types.CallState.ActiveElsewhere || state === import_types.CallState.Ending) {
        this._forceEnd("ended");
      }
    };
    this._emitAudio = (pcm) => {
      this.emit("audio", pcm);
    };
    this._forceEnd = (reason) => {
      if (this._ended) return;
      this._ended = true;
      this._clearIdleTimer();
      if (this._endTimer) {
        clearTimeout(this._endTimer);
        this._endTimer = null;
      }
      this.emit("ended", reason);
      this._endResolver(reason);
    };
    this._endPromise = new Promise((resolve) => {
      this._endResolver = resolve;
    });
    if (durationMs > 0) {
      this._endTimer = setTimeout(() => this.end("timeout"), durationMs);
    }
  }
  get state() {
    return this._state;
  }
}
class VoipClient {
  constructor(config = {}) {
    this._config = config;
    this._log = typeof config.logger === "function" ? config.logger : config.debug ? (...args) => console.log(...args) : () => {
    };
    this._engine = null;
    this._relay = null;
    this._signaling = null;
    this._sock = config.socket || config.sock || config.conn || null;
    this._activeCall = null;
    this._externalSocket = !!this._sock;
    this._capturePtr = 0;
    this._captureChunkBytes = 0;
    this._captureSampleRate = 16e3;
    this._captureChannels = 1;
    this._captureFramesPerChunk = 320;
    this._feeder = null;
    this._videoFeeder = null;
    this._wsCallHandler = null;
    this._wsReceiptHandler = null;
    this._captureStartRequested = false;
    this._audioStartTimer = null;
    this._videoFeederMode = null;
    this._initPromise = null;
    this._onCallEvent = null;
    this._onConnectionUpdate = null;
    this._boundEv = null;
    this._sockClosed = false;
    this._cleanupActiveCall = (reason) => {
      const hadActiveCall = !!this._activeCall;
      try {
        this._activeCall?._forceEnd(reason);
      } catch {
      }
      if (hadActiveCall) {
        try {
          this._engine?.endCall?.(0, true);
        } catch {
        }
      }
      try {
        this._feeder?.stop();
      } catch {
      }
      this._feeder = null;
      try {
        this._videoFeeder?.stop();
      } catch {
      }
      this._videoFeeder = null;
      this._videoFeederMode = null;
      try {
        this._engine?.releaseVideoFrameBuffer?.();
      } catch {
      }
      if (this._audioStartTimer) {
        clearTimeout(this._audioStartTimer);
        this._audioStartTimer = null;
      }
      this._captureStartRequested = false;
      this._activeCall = null;
    };
    this.connect = async () => {
      if (!this._sock) {
        throw new Error("VoipClient needs the socket you are already logged in with: new VoipClient({ socket: sock }). It never opens a session of its own, so there is no second pairing or QR scan.");
      }
      if (!this._sock.ws) {
        throw new Error('the socket has no websocket yet; call connect() once connection.update reports "open"');
      }
      if (this._sockClosed || this._sock.ws.isClosed || this._sock.ws.isClosing) {
        throw new Error("The socket this VoipClient is bound to is closed. After a reconnect Baileys creates a NEW socket: call connectWithSocket(newSock) again, or use sock.voip.");
      }
      await this._ensureInit();
    };
    this._ensureInit = async () => {
      if (this.isInitialized()) {
        this._bindSocketHandlers();
        return;
      }
      if (this._initPromise) return this._initPromise;
      this._initPromise = this._initVoipStack();
      try {
        await this._initPromise;
      } catch (err) {
        try {
          this._teardown();
        } catch {
        }
        throw err;
      } finally {
        this._initPromise = null;
      }
    };
    this.isInitialized = () => Boolean(this._engine?.isInitialized?.());
    this.getActiveCall = () => this._activeCall;
    this.getSocket = () => this._sock;
    this.connectWithSocket = async (existingSock) => {
      if (this._sock && existingSock && this._sock !== existingSock) {
        this._teardown();
      }
      this._sock = existingSock ?? this._sock;
      if (!this._sock) throw new Error("A WhatsApp socket is required.");
      if (existingSock) this._sockClosed = false;
      this._externalSocket = true;
      await this.connect();
    };
    this.endCall = (reason = "hangup") => {
      this._activeCall?.end(reason);
    };
    this.mute = (muted = true) => {
      this._activeCall?.mute(muted);
    };
    this.attach = async (socket) => {
      if (!socket) {
        throw new Error("attach needs the reconnected socket");
      }
      this._detachSocketHandlers();
      this._sock = socket;
      this._externalSocket = true;
      this._signaling?.setSocket?.(socket);
      this._bindSocketHandlers();
    };
    this.call = async (targetOrOpts, maybeOpts = {}) => {
      const isOptsObject = typeof targetOrOpts === "object" && targetOrOpts !== null;
      const opts = isOptsObject ? targetOrOpts : maybeOpts;
      const rawTarget = isOptsObject ? targetOrOpts.to : targetOrOpts;
      if (!this.isInitialized()) {
        if (!this._sock) throw new Error("Not connected. Call connect() or connectWithSocket() first.");
        await this.connect();
      } else if (this._sockClosed || this._sock?.ws?.isClosed) {
        throw new Error("The socket this VoipClient is bound to is closed. Call connectWithSocket(newSock) with the reconnected socket, or use sock.voip.");
      }
      if (!this._engine || !this._signaling) {
        throw new Error("Not connected. Call connect() first.");
      }
      const parsed = normalizeTargetInput(rawTarget);
      this._cleanupActiveCall("replaced");
      let targetPnJid = parsed.pnJid;
      const durationMs = opts.durationMs ?? 12e4;
      const audioSource = opts.audioSource ?? opts.audio ?? "silence";
      let peerLid = parsed.lidJid;
      if (parsed.isLid) {
        targetPnJid = await this._signaling.resolvePn(peerLid) || peerLid;
      } else {
        peerLid = await this._signaling.resolveLid(targetPnJid);
      }
      if (!peerLid) {
        throw new Error(`Could not resolve LID for ${targetPnJid}. Make sure the target is valid and a LID/PN mapping is stored or reachable through USync.`);
      }
      const peerJid = peerLid;
      const peerPn = targetPnJid;
      const isLidCall = true;
      for (const jid of [targetPnJid, peerLid]) {
        try {
          await this._sock.presenceSubscribe(jid);
        } catch {
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 150));
      let peerDeviceJids = [];
      try {
        peerDeviceJids = await this._signaling.discoverPeerDevices(peerLid);
      } catch (err) {
        this._log("[RTC DISCOVER DEVICES ERROR]", err?.message || err);
      }
      const deviceList = peerDeviceJids.length ? peerDeviceJids : [toBareJid(peerLid)];
      try {
        await this._signaling.ensureSessionsForPeers(deviceList);
      } catch (err) {
        this._log("[RTC ENSURE SESSIONS WARNING]", err?.message || err);
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
      let tcToken = null;
      try {
        this._signaling.issueTcToken(peerLid).catch((err) => {
          this._log("[RTC ISSUE TC TOKEN ASYNC ERROR]", err?.message || err);
        });
        tcToken = await Promise.race([
          this._signaling.ensureTcToken(peerLid, targetPnJid).catch((err) => {
            this._log("[RTC ENSURE TC TOKEN ERROR]", err?.message || err);
            return null;
          }),
          new Promise((resolve) => setTimeout(() => resolve(null), 1500))
        ]);
      } catch (err) {
        this._log("[RTC TC TOKEN FAST PATH ERROR]", err?.message || err);
      }
      if (!tcToken || !tcToken.length) {
        this._log("[RTC TC TOKEN WARNING] TC token kosong, lanjut startCall dengan token kosong.");
        tcToken = void 0;
      }
      const callId = ("00" + (0, import_node_crypto.randomBytes)(16).toString("hex").slice(2)).toUpperCase();
      const call = new ActiveCall(callId, this._engine, durationMs);
      call._audioSource = audioSource;
      call._audioLoop = Boolean(opts.loop);
      call._audioStartDelayMs = Number(opts.audioStartDelayMs ?? opts.audioDelayMs ?? 1800) || 0;
      call._playlist = Array.isArray(opts.playlist) ? opts.playlist.filter(Boolean) : [];
      call._endWhenQueueEmpty = opts.endWhenQueueEmpty ?? true;
      call._idleGraceMs = Number(opts.idleGraceMs ?? 0) || 0;
      call._screenShare = !!opts.screenShare;
      call._video = !!(opts.video ?? opts.isVideo) || call._screenShare;
      call._videoSource = opts.videoSource ?? "black";
      call._videoPlaylist = Array.isArray(opts.videoPlaylist) ? opts.videoPlaylist.filter(Boolean) : [];
      this._activeCall = call;
      call.once("ended", () => {
        if (this._activeCall === call) this._activeCall = null;
      });
      call.once("error", () => {
        if (this._activeCall === call) this._activeCall = null;
      });
      this._log("[RTC START CALL PARAMS]", {
        peerJid,
        peerPn,
        peerList: deviceList,
        callId,
        isLidCall,
        targetPnJid,
        peerLid,
        hasTcToken: !!tcToken,
        tcTokenLength: tcToken?.length || 0
      });
      try {
        const startResult = this._engine.startCall({
          peerJid,
          peerPn,
          peerList: deviceList,
          callId,
          isVideo: call._video,
          isLidCall,
          isFromDialer: false,
          extraData: tcToken
        });
        this._log("[RTC START CALL RESULT]", startResult);
      } catch (err) {
        if (this._activeCall === call) this._activeCall = null;
        try {
          call._forceEnd("start_call_failed");
        } catch {
        }
        throw err;
      }
      return call;
    };
    this.callGroup = async (groupJid, opts = {}) => {
      if (!this._engine || !this._signaling) {
        throw new Error("Not connected. Call connect() first.");
      }
      if (typeof groupJid !== "string" || !groupJid.endsWith("@g.us")) {
        throw new Error(`${JSON.stringify(groupJid)} is not a group jid`);
      }
      this._cleanupActiveCall("replaced");
      const metadata = opts.metadata ?? await this._sock.groupMetadata(groupJid);
      const selfPn = toBareJid(this._sock.authState?.creds?.me?.id ?? this._sock.user?.id ?? "");
      const selfLid = toBareJid(this._sock.authState?.creds?.me?.lid ?? "");
      const isSelf = (member) => [member.id, member.pn, member.lid].some((jid) => jid && (jid === selfPn || jid === selfLid));
      const members = (metadata?.participants ?? []).map((participant) => {
        const id = toBareJid(participant.id ?? participant.jid ?? "");
        const pn = toBareJid(participant.phoneNumber ?? (id && !id.endsWith("@lid") ? id : ""));
        const lid = toBareJid(participant.lid ?? (id.endsWith("@lid") ? id : ""));
        return { id, pn, lid };
      }).filter((member) => (member.pn || member.lid) && !isSelf(member));
      const wanted = Array.isArray(opts.participants) && opts.participants.length ? opts.participants.map(toBareJid).filter(Boolean).map((jid) => {
        const known = members.find((member) => member.id === jid || member.pn === jid || member.lid === jid);
        return known ?? {
          id: jid,
          pn: jid.endsWith("@lid") ? "" : jid,
          lid: jid.endsWith("@lid") ? jid : ""
        };
      }).filter((member) => !isSelf(member)) : members;
      if (!wanted.length) {
        throw new Error(`no one to call in ${groupJid}`);
      }
      const pnUserJids = [];
      const lidUserJids = [];
      const deviceJidsCsv = [];
      const seenMembers =   new Set();
      for (const member of wanted) {
        let lid = member.lid;
        let pn = member.pn;
        if (!lid && pn) {
          lid = await this._signaling.resolveLid(pn).catch(() => null);
        }
        if (!pn && lid) {
          try {
            pn = toBareJid(await this._sock.signalRepository?.lidMapping?.getPNForLID?.(lid) ?? "");
          } catch {
          }
        }
        const memberKey = lid || pn;
        if (!memberKey || seenMembers.has(memberKey)) continue;
        seenMembers.add(memberKey);
        if (pn) {
          pnUserJids.push(pn);
        }
        if (lid) {
          lidUserJids.push(lid);
          let devices = [];
          try {
            devices = await this._signaling.discoverPeerDevices(lid);
          } catch (err) {
            this._log("[RTC GROUP DISCOVER DEVICES ERROR]", member.id, err?.message || err);
          }
          deviceJidsCsv.push((devices.length ? devices : [lid]).join(","));
        }
      }
      if (!lidUserJids.length) {
        throw new Error(`could not resolve a LID for anyone in ${groupJid}`);
      }
      const flatDevices = deviceJidsCsv.join(",").split(",").filter(Boolean);
      try {
        await this._signaling.ensureSessionsForPeers(flatDevices);
      } catch (err) {
        this._log("[RTC GROUP ENSURE SESSIONS WARNING]", err?.message || err);
      }
      const callId = ("00" + (0, import_node_crypto.randomBytes)(16).toString("hex").slice(2)).toUpperCase();
      const call = new ActiveCall(callId, this._engine, opts.durationMs ?? 12e4);
      call._audioSource = opts.audioSource ?? "silence";
      call._audioStartDelayMs = Number(opts.audioStartDelayMs ?? opts.audioDelayMs ?? 1800) || 0;
      call._playlist = Array.isArray(opts.playlist) ? opts.playlist.filter(Boolean) : [];
      call._endWhenQueueEmpty = opts.endWhenQueueEmpty ?? true;
      call._idleGraceMs = Number(opts.idleGraceMs ?? 0) || 0;
      call._screenShare = !!opts.screenShare;
      call._video = !!(opts.video ?? opts.isVideo) || call._screenShare;
      call._videoSource = opts.videoSource ?? "black";
      call._videoPlaylist = Array.isArray(opts.videoPlaylist) ? opts.videoPlaylist.filter(Boolean) : [];
      call.groupJid = groupJid;
      this._activeCall = call;
      call.once("ended", () => {
        if (this._activeCall === call) this._activeCall = null;
      });
      this._log("[RTC START GROUP CALL PARAMS]", { groupJid, callId, pnUserJids, lidUserJids, deviceJidsCsv });
      try {
        const startResult = this._engine.startGroupCall({
          pnUserJids,
          lidUserJids,
          deviceJidsCsv,
          callId,
          isVideo: call._video,
          groupJid,
          chatName: metadata?.subject ?? ""
        });
        this._log("[RTC START GROUP CALL RESULT]", startResult);
        if (startResult !== 0) {
          throw new Error(`startGroupCall failed with status ${startResult}`);
        }
      } catch (err) {
        if (this._activeCall === call) this._activeCall = null;
        try {
          call._forceEnd("start_group_call_failed");
        } catch {
        }
        throw err;
      }
      return call;
    };
    this.joinGroupCall = async (invite, opts = {}) => {
      if (!this._engine || !this._signaling) {
        throw new Error("Not connected. Call connect() first.");
      }
      const callId = invite?.callId ?? invite?.id;
      const groupJid = invite?.groupJid ?? invite?.from;
      const callCreatorJid = invite?.callCreatorJid ?? invite?.creator ?? invite?.from;
      if (!callId || !callCreatorJid) {
        throw new Error("joinGroupCall needs at least { callId, callCreatorJid } from the incoming offer");
      }
      this._cleanupActiveCall("replaced");
      const call = new ActiveCall(callId, this._engine, opts.durationMs ?? 0);
      call._audioSource = opts.audioSource ?? "silence";
      call._audioStartDelayMs = Number(opts.audioStartDelayMs ?? opts.audioDelayMs ?? 1800) || 0;
      call._playlist = Array.isArray(opts.playlist) ? opts.playlist.filter(Boolean) : [];
      call._endWhenQueueEmpty = opts.endWhenQueueEmpty ?? true;
      call._idleGraceMs = Number(opts.idleGraceMs ?? 0) || 0;
      call._screenShare = !!opts.screenShare;
      call._video = !!(opts.video ?? opts.isVideo) || call._screenShare;
      call._videoSource = opts.videoSource ?? "black";
      call._videoPlaylist = Array.isArray(opts.videoPlaylist) ? opts.videoPlaylist.filter(Boolean) : [];
      call.groupJid = groupJid;
      this._activeCall = call;
      call.once("ended", () => {
        if (this._activeCall === call) this._activeCall = null;
      });
      try {
        const result = this._engine.joinOngoingCall({
          callId,
          callCreatorJid,
          initialPeerJid: invite?.initialPeerJid ?? callCreatorJid,
          pnUserJids: invite?.pnUserJids ?? [],
          lidUserJids: invite?.lidUserJids ?? [],
          deviceJidsCsv: invite?.deviceJidsCsv ?? [],
          groupJid: groupJid ?? "",
          isVideo: call._video,
          joinAndAccept: opts.joinAndAccept ?? true,
          chatName: invite?.chatName ?? ""
        });
        this._log("[RTC JOIN CALL RESULT]", result);
        if (result !== 0) {
          throw new Error(`joinOngoingCall failed with status ${result}`);
        }
      } catch (err) {
        if (this._activeCall === call) this._activeCall = null;
        try {
          call._forceEnd("join_call_failed");
        } catch {
        }
        throw err;
      }
      return call;
    };
    this.acceptCall = (isMicEnabled = true) => this._engine?.acceptCall(isMicEnabled, false);
    this._teardown = () => {
      this._activeCall?._forceEnd("disconnect");
      this._activeCall = null;
      this._captureStartRequested = false;
      try {
        this._feeder?.stop();
      } catch {
      }
      this._feeder = null;
      try {
        this._videoFeeder?.stop();
      } catch {
      }
      this._videoFeeder = null;
      this._videoFeederMode = null;
      if (this._audioStartTimer) {
        clearTimeout(this._audioStartTimer);
        this._audioStartTimer = null;
      }
      this._detachSocketHandlers();
      try {
        void this._relay?.closeAll();
      } catch {
      }
      try {
        this._engine?.destroy();
      } catch {
      }
      try {
        this._signaling?.destroy?.();
      } catch {
      }
      this._engine = null;
      this._relay = null;
      this._signaling = null;
    };
    this.disconnect = () => {
      this._activeCall?._forceEnd("disconnect");
      this._activeCall = null;
      this._captureStartRequested = false;
      try {
        this._feeder?.stop();
      } catch {
      }
      this._feeder = null;
      try {
        this._videoFeeder?.stop();
      } catch {
      }
      this._videoFeeder = null;
      this._videoFeederMode = null;
      if (this._audioStartTimer) {
        clearTimeout(this._audioStartTimer);
        this._audioStartTimer = null;
      }
      try {
        this._signaling?.attachEngine?.(null);
      } catch {
      }
      this._detachSocketHandlers();
      try {
        this._signaling?.destroy?.();
      } catch {
      }
      try {
        void this._relay?.closeAll();
      } catch {
      }
      try {
        this._engine?.destroy();
      } catch {
      }
      if (!this._externalSocket) {
        this._sock?.end?.();
      }
      this._engine = null;
      this._relay = null;
      this._signaling = null;
      if (!this._externalSocket) {
        this._sock = null;
      }
    };
    this.resetCallState = () => {
      const hadActiveCall = !!this._activeCall;
      this._cleanupActiveCall("reset");
      if (!hadActiveCall) {
        try {
          this._engine?.endCall?.(0, true);
        } catch {
        }
      }
    };
    this._initVoipStack = async () => {
      if (!this._sock) {
        throw new Error("Baileys socket not available yet.");
      }
      this._signaling = new import_signaling.SignalingBridge({
        sock: this._sock,
        logger: this._config.logger,
        debug: this._config.debug
      });
      await this._signaling.init();
      this._relay = new import_relay_transport.RelayRtcTransport({
        onTransportMessage: (data, ip, port) => this._engine?.handleOnTransportMessage(data, ip, port),
        onIceRtt: (rttMs, ip, port) => this._engine?.updateIceRtt(rttMs, ip, port)
      });
      this._engine = new import_wasm_engine.WasmEngine({
        resourcesPath: this._config.resourcesPath,
        wasmPath: this._config.wasmPath,
        storageDir: this._config.storageDir,
        enableLogs: this._config.enableLogs ?? false,
        callbacks: {
          onSignalingXmpp: (peerJid, callId, xmlPayload) => {
            this._log("[RTC WASM SIGNALING XMPP]", {
              peerJid,
              callId,
              payloadLength: xmlPayload?.length || 0
            });
            return this._signaling.sendSignaling(peerJid, callId, xmlPayload);
          },
          onCallEvent: (eventType, eventData) => this._handleCallEvent(eventType, eventData),
          sendDataToRelay: (data, ip, port) => this._relay.send(data, ip, port),
          onAudioCaptureInit: (config2) => this._handleAudioCaptureInit(config2),
          onAudioCaptureStart: () => this._handleAudioCaptureStart(),
          onAudioCaptureStop: () => this._handleAudioCaptureStop(),
          onAudioPlaybackData: (audioData) => this._activeCall?._emitAudio(audioData),
          onVideoCaptureStart: (config2) => this._handleVideoCaptureStart(config2),
          onVideoCaptureStop: () => this._handleVideoCaptureStop(),
          onDesktopCaptureStart: (config2) => this._handleDesktopCaptureStart(config2),
          onDesktopCaptureStop: () => this._handleDesktopCaptureStop(),
          cryptoHkdf: computeHkdf,
          hmacSha256: computeHmacSha256
        }
      });
      await this._engine.initialize();
      this._signaling.attachEngine(this._engine);
      const selfPnJidRaw = this._sock.authState?.creds?.me?.id || this._sock.authState?.creds?.me?.jid || this._sock.user?.id || this._sock.user?.jid;
      const selfPnJid = toBareJid(selfPnJidRaw);
      const selfLidJid = this._sock.authState?.creds?.me?.lid || this._sock.authState?.creds?.me?.lidJid || "";
      if (!selfPnJid) {
        throw new Error("Cannot read the bot JID from the main socket.");
      }
      this._log("[RTC SELF JID]", { selfPnJid, selfLidJid });
      this._engine.initVoipStack(selfPnJid, selfPnJid, selfLidJid);
      await this._engine.waitForVoipStackReady();
      try {
        this._engine.updateNetworkMedium(2, 0);
      } catch {
      }
      this._bindSocketHandlers();
    };
    this._detachSocketHandlers = () => {
      const ws = this._sock?.ws;
      if (ws?.off) {
        try {
          if (this._wsCallHandler) ws.off("CB:call", this._wsCallHandler);
        } catch {
        }
        try {
          if (this._wsReceiptHandler) ws.off("CB:receipt", this._wsReceiptHandler);
        } catch {
        }
      }
      this._wsCallHandler = null;
      this._wsReceiptHandler = null;
      const ev = this._boundEv;
      if (ev?.off) {
        try {
          if (this._onCallEvent) ev.off("call", this._onCallEvent);
        } catch {
        }
        try {
          if (this._onConnectionUpdate) ev.off("connection.update", this._onConnectionUpdate);
        } catch {
        }
      }
      this._onCallEvent = null;
      this._onConnectionUpdate = null;
      this._boundEv = null;
    };
    this._bindSocketHandlers = () => {
      if (!this._sock?.ws?.on) {
        return;
      }
      this._detachSocketHandlers();
      this._wsCallHandler = (node) => {
        const signaling = this._signaling;
        const engine = this._engine;
        if (!signaling || !engine) return;
        if (typeof engine.isInitialized === "function" && !engine.isInitialized()) return;
        signaling.processIncomingCall(node, engine, this._activeCall?.callId ?? "");
      };
      this._wsReceiptHandler = (node) => {
        if (!isCallReceiptNode(node)) return;
        const signaling = this._signaling;
        const engine = this._engine;
        if (!signaling || !engine) return;
        if (typeof engine.isInitialized === "function" && !engine.isInitialized()) return;
        signaling.processIncomingReceipt(node, engine, this._activeCall?.callId ?? "");
      };
      this._sock.ws.on("CB:call", this._wsCallHandler);
      this._sock.ws.on("CB:receipt", this._wsReceiptHandler);
      const sock = this._sock;
      if (sock.ev?.on) {
        this._boundEv = sock.ev;
        if (this._config.autoRejectIncoming) {
          this._onCallEvent = async (calls) => {
            for (const c of calls) {
              if (c.status !== "offer" || c.id === this._activeCall?.callId) continue;
              try {
                await sock.rejectCall(c.id, c.from);
              } catch {
              }
            }
          };
          sock.ev.on("call", this._onCallEvent);
        }
        this._onConnectionUpdate = (update) => {
          if (update?.connection === "close") {
            this._sockClosed = true;
            this.disconnect();
          }
        };
        sock.ev.on("connection.update", this._onConnectionUpdate);
      }
    };
    this._handleCallEvent = (eventType, eventData) => {
      this._log("[RTC CALL EVENT]", { eventType, hasData: !!eventData, data: eventData });
      const call = this._activeCall;
      let parsed;
      if (eventData) {
        try {
          parsed = JSON.parse(eventData);
        } catch {
        }
      }
      const info = parsed?.call_info ?? parsed?.callInfo ?? {};
      const eventCallId = parsed?.call_id ?? parsed?.callId ?? info.call_id ?? info.callId;
      if (call?.callId && eventCallId && String(eventCallId) !== call.callId) {
        return;
      }
      if (eventType === 16 && parsed) {
        const callState = Number(info.call_state ?? info.callState ?? 0);
        this._log("[RTC CALL STATE]", callState);
        call?._updateState(callState);
        if (callState === import_types.CallState.Active && call) {
          this._captureStartRequested = true;
          setTimeout(() => {
            if (this._activeCall !== call || call.state !== import_types.CallState.Active) return;
            try {
              this._startAudioFeeder?.();
            } catch (err) {
              this._log("[RTC AUDIO START ON ACTIVE ERROR]", err?.message || err);
            }
          }, 300);
        }
      } else if (eventType === 156 && parsed) {
        this._relay?.updateRelayList(parsed);
      } else if (eventType === 10 || eventType === 11 || eventType === 38) {
        call?._forceEnd("remote_end");
      }
    };
    this._handleAudioCaptureInit = (config2) => {
      if (!this._engine) return;
      this._captureSampleRate = config2.sampleRate || 16e3;
      this._captureChannels = config2.channels || 1;
      this._captureFramesPerChunk = config2.framesPerChunk || 320;
      const chunkSamples = this._captureFramesPerChunk * this._captureChannels;
      this._captureChunkBytes = chunkSamples * Float32Array.BYTES_PER_ELEMENT;
      this._capturePtr = this._engine.malloc(this._captureChunkBytes);
      if (this._captureStartRequested && this._activeCall?.state === import_types.CallState.Active) {
        setTimeout(() => {
          try {
            this._startAudioFeeder?.();
          } catch {
          }
        }, 100);
      }
    };
    this._startAudioFeeder = () => {
      this._captureStartRequested = true;
      if (this._activeCall?.state !== import_types.CallState.Active) {
        this._log("[RTC AUDIO] capture siap, tunggu call active sebelum audio start");
        return;
      }
      if (!this._engine || !this._capturePtr) {
        this._log("[RTC AUDIO] capturePtr not ready, audio feeder start cancelled");
        return;
      }
      if (this._feeder) return;
      const audioDelayMs = Number(this._activeCall?._audioStartDelayMs ?? 0) || 0;
      if (audioDelayMs > 0 && !this._audioStartTimer) {
        const delayedCall = this._activeCall;
        this._log("[RTC AUDIO] call active, audio ditunda:", audioDelayMs);
        this._audioStartTimer = setTimeout(() => {
          this._audioStartTimer = null;
          if (this._activeCall === delayedCall && delayedCall?.state === import_types.CallState.Active) {
            delayedCall._audioStartDelayMs = 0;
            this._startAudioFeeder();
          }
        }, audioDelayMs);
        return;
      }
      if (this._audioStartTimer) return;
      const call = this._activeCall;
      const playlist = call?._playlist?.length ? [...call._playlist] : [call?._audioSource ?? "silence"];
      this._log("[RTC AUDIO] start feeder:", {
        playlist,
        sampleRate: this._captureSampleRate,
        channels: this._captureChannels,
        framesPerChunk: this._captureFramesPerChunk
      });
      let loopRestartAt = Date.now();
      this._feeder = new import_audio_feeder.AudioFeeder(
        this._captureSampleRate,
        this._captureChannels,
        this._captureFramesPerChunk,
        (chunk) => {
          if (this._engine && this._capturePtr && (!this._engine.isInitialized || this._engine.isInitialized())) {
            this._engine.sendAudioData(chunk, this._capturePtr);
          }
        },
        void 0,
        {
          onTrackStart: (track) => call?._onTrackStart(track),
          onTrackEnd: (track) => call?._onTrackEnd(track),
          onIdle: () => {
            if (call?._audioLoop && this._feeder && Date.now() - loopRestartAt > 1e3) {
              loopRestartAt = Date.now();
              this._feeder.enqueue(playlist);
              return;
            }
            call?._onPlaylistIdle();
          },
          ffmpegPath: this._config.ffmpegPath
        }
      );
      call?._attachFeeder(this._feeder);
      this._feeder.start(playlist);
    };
    this._startVideoFeeder = (config2, useDesktopCapture) => {
      const call = this._activeCall;
      const label = useDesktopCapture ? "SCREEN" : "VIDEO";
      const mode = useDesktopCapture ? "desktop" : "camera";
      if (!call?._video) {
        this._log(`[RTC ${label}] capture diminta tapi call ini bukan video, diabaikan`);
        return;
      }
      if (this._videoFeeder) {
        if (this._videoFeederMode === mode) {
          return;
        }
        this._stopVideoFeeder(label);
      }
      this._videoFeederMode = mode;
      const width = config2?.width ?? 640;
      const height = config2?.height ?? 480;
      const fps = config2?.fps ?? 24;
      const playlist = call._videoPlaylist?.length ? [...call._videoPlaylist] : [call._videoSource ?? "black"];
      this._log(`[RTC ${label}] start feeder:`, { width, height, fps, playlist });
      this._videoFeeder = new import_video_feeder.VideoFeeder(
        width,
        height,
        fps,
        (frame, w, h, rate) => {
          if (this._engine && (!this._engine.isInitialized || this._engine.isInitialized())) {
            this._engine.sendVideoFrame(frame, w, h, rate, import_video_feeder.VIDEO_FORMAT_I420, 1, useDesktopCapture);
          }
        },
        void 0,
        {
          onTrackStart: (track) => call._onVideoTrackStart(track),
          onTrackEnd: (track) => call._onVideoTrackEnd(track),
          ffmpegPath: this._config.ffmpegPath
        }
      );
      call._attachVideoFeeder(this._videoFeeder);
      this._videoFeeder.start(playlist);
    };
    this._stopVideoFeeder = (label, expectedMode = null) => {
      if (expectedMode && this._videoFeederMode !== expectedMode) {
        this._log(`[RTC ${label}] stop capture lama diabaikan`);
        return;
      }
      this._log(`[RTC ${label}] stop feeder`);
      try {
        this._videoFeeder?.stop();
      } catch {
      }
      this._videoFeeder = null;
      this._videoFeederMode = null;
      try {
        this._engine?.releaseVideoFrameBuffer?.();
      } catch {
      }
    };
    this._handleVideoCaptureStart = (config2) => this._startVideoFeeder(config2, false);
    this._handleVideoCaptureStop = () => this._stopVideoFeeder("VIDEO", "camera");
    this._handleDesktopCaptureStart = (config2) => this._startVideoFeeder(config2, true);
    this._handleDesktopCaptureStop = () => this._stopVideoFeeder("SCREEN", "desktop");
    this._handleAudioCaptureStart = () => {
      this._captureStartRequested = true;
      if (this._activeCall?.state === import_types.CallState.Active) {
        this._startAudioFeeder();
      } else {
        this._log("[RTC AUDIO] startCaptureJS diterima sebelum active, audio ditahan dulu");
      }
    };
    this._handleAudioCaptureStop = () => {
      this._captureStartRequested = false;
      this._feeder?.stop();
      this._feeder = null;
      try {
        this._videoFeeder?.stop();
      } catch {
      }
      this._videoFeeder = null;
      if (this._engine && this._capturePtr) {
        try {
          this._engine.free(this._capturePtr);
        } catch {
        }
        this._capturePtr = 0;
      }
    };
  }
}
const makeVoipClient = async (socket, config = {}) => {
  const client = new VoipClient({ ...config, socket });
  await client.connect();
  return client;
};
var VoIP_default = VoipClient;


0 && (module.exports = {
  ActiveCall,
  AudioFeeder,
  CallState,
  VIDEO_FORMAT_I420,
  VideoFeeder,
  VoipClient,
  makeVoipClient
});

// Innovators VoIP JS stack (MIT) ported in Batch J-13 (lib/VoIP/js-stack).
try {
  const _cm = require('./js-stack/call-manager');
  const _cs = require('./js-stack/call-session');
  const _dg = require('./js-stack/diagnostics');
  const _rm = require('./js-stack/resource-manager');
  Object.assign(module.exports, {
    CallManager: _cm.CallManager,
    CallSession: _cs.CallSession,
    ActiveCall: _cs.ActiveCall || _cs.CallSession,
    parseRelayEndpoints: _cm.parseRelayEndpoints,
    VoipDiagnostics: _dg.VoipDiagnostics,
    voipDiagnostics: _dg.voipDiagnostics,
    sanitizeJid: _dg.sanitizeJid,
    summarizeNode: _dg.summarizeNode,
    VoipResourceManager: _rm.VoipResourceManager,
    JsCallManager: _cm.CallManager,
    JsCallSession: _cs.CallSession,
  });
} catch (e) { /* js-stack is additive; the WASM stack above stays authoritative */ }
