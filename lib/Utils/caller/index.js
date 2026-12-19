var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var caller_exports = {};
__export(caller_exports, {
  ActiveCall: () => ActiveCall,
  AudioFeeder: () => import_audio_feeder2.AudioFeeder,
  BaileysCaller: () => BaileysCaller,
  CallState: () => import_types2.CallState,
  RelayRtcTransport: () => import_relay_transport2.RelayRtcTransport,
  SignalingBridge: () => import_signaling2.SignalingBridge,
  VoipClient: () => VoipClient,
  WasmEngine: () => import_wasm_engine2.WasmEngine,
  createSocketCaller: () => createSocketCaller
});
module.exports = __toCommonJS(caller_exports);
var import_node_crypto = require("node:crypto");
var import_node_events = require("node:events");
var import_node_path = require("node:path");
var import_Types = require("../../Types/index.js");
var import_WABinary = require("../../WABinary/index.js");
var import_use_multi_file_auth_state = require("../use-multi-file-auth-state.js");
var import_audio_feeder = require("./audio-feeder.js");
var import_relay_transport = require("./relay-transport.js");
var import_signaling = require("./signaling.js");
var import_types = require("./types.js");
var import_wasm_engine = require("./wasm-engine.js");
var import_types2 = require("./types.js");
var import_audio_feeder2 = require("./audio-feeder.js");
var import_relay_transport2 = require("./relay-transport.js");
var import_signaling2 = require("./signaling.js");
var import_wasm_engine2 = require("./wasm-engine.js");
const SHA256_LEN = 32;
const toBareJid = (jid) => {
  if (!jid) return jid;
  const at = jid.indexOf("@");
  if (at < 0) return jid;
  const user = jid.slice(0, at).split(":")[0];
  return `${user}@${jid.slice(at + 1)}`;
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
  callId;
  engine;
  #state = import_types.CallState.Idle;
  #endResolver;
  #endPromise;
  #endTimer = null;
  #ended = false;
  _audioSource = "silence";
  _audioLoop = false;
  constructor(callId, engine, durationMs) {
    super();
    this.callId = callId;
    this.engine = engine;
    this.#endPromise = new Promise((res) => {
      this.#endResolver = res;
    });
    if (durationMs > 0) {
      this.#endTimer = setTimeout(() => this.end("timeout"), durationMs);
      this.#endTimer.unref?.();
    }
  }
  get state() {
    return this.#state;
  }
  end = (reason = "hangup") => {
    if (this.#ended) return;
    try {
      this.engine.endCall(0, true);
    } catch {
    }
    this._forceEnd(reason);
  };
  mute = (muted) => {
    try {
      this.engine.setMute(Boolean(muted));
    } catch {
    }
  };
  waitForEnd = () => this.#endPromise;
  _updateState = (state) => {
    this.#state = state;
    if (state === import_types.CallState.PreacceptReceived) this.emit("ringing");
    else if (state === import_types.CallState.Active) this.emit("connected");
    else if (state === import_types.CallState.Idle || state === import_types.CallState.Ending) {
      this._forceEnd("ended");
    }
  };
  _emitAudio = (pcm) => {
    this.emit("audio", pcm);
  };
  _forceEnd = (reason) => {
    if (this.#ended) return;
    this.#ended = true;
    if (this.#endTimer) {
      clearTimeout(this.#endTimer);
      this.#endTimer = null;
    }
    this.emit("ended", reason);
    this.#endResolver(reason);
  };
}
class BaileysCaller {
  #sock;
  #options;
  #engine = null;
  #relay = null;
  #signaling = null;
  #activeCall = null;
  #initPromise = null;
  #boundWs = null;
  #onCallNode = null;
  #onReceiptNode = null;
  #capturePtr = 0;
  #captureChunkBytes = 0;
  #captureSampleRate = 16e3;
  #captureChannels = 1;
  #captureFramesPerChunk = 320;
  #feeder = null;
  constructor(sock, options = {}) {
    this.#sock = sock;
    this.#options = options;
    this.#signaling = new import_signaling.SignalingBridge({ sock });
    void this.#signaling.init();
  }
  isInitialized = () => Boolean(this.#engine?.isInitialized());
  getActiveCall = () => this.#activeCall;
  init = async () => {
    if (this.#engine?.isInitialized()) {
      this.#attachWsListeners();
      return;
    }
    if (this.#initPromise) {
      return this.#initPromise;
    }
    this.#initPromise = this.#doInit();
    try {
      await this.#initPromise;
    } finally {
      this.#initPromise = null;
    }
  };
  #doInit = async () => {
    if (!this.#signaling) {
      this.#signaling = new import_signaling.SignalingBridge({ sock: this.#sock });
    }
    await this.#signaling.init();
    this.#relay = new import_relay_transport.RelayRtcTransport({
      onTransportMessage: (data, ip, port) => this.#engine?.handleOnTransportMessage(data, ip, port),
      onIceRtt: (rttMs, ip, port) => this.#engine?.updateIceRtt(rttMs, ip, port)
    });
    this.#engine = new import_wasm_engine.WasmEngine({
      resourcesPath: this.#options.resourcesPath,
      wasmPath: this.#options.wasmPath,
      enableLogs: this.#options.enableLogs ?? false,
      callbacks: {
        onSignalingXmpp: (peerJid, callId, xmlPayload) => this.#signaling?.sendSignaling(peerJid, callId, xmlPayload),
        onCallEvent: (eventType, eventData) => this.#handleCallEvent(eventType, eventData),
        sendDataToRelay: (data, ip, port) => this.#relay?.send(data, ip, port) ?? 0,
        onAudioCaptureInit: (config) => this.#handleAudioCaptureInit(config),
        onAudioCaptureStart: () => this.#handleAudioCaptureStart(),
        onAudioCaptureStop: () => this.#handleAudioCaptureStop(),
        onAudioPlaybackData: (audioData) => this.#activeCall?._emitAudio(audioData),
        cryptoHkdf: computeHkdf,
        hmacSha256: computeHmacSha256
      }
    });
    await this.#engine.initialize();
    this.#signaling.attachEngine(this.#engine);
    const selfPnJid = this.#sock.authState?.creds?.me?.id;
    const selfLidJid = this.#sock.authState?.creds?.me?.lid;
    if (!selfPnJid || !selfLidJid) {
      throw new Error("WhatsApp socket is not authenticated with me.id and me.lid yet");
    }
    this.#engine.initVoipStack(selfPnJid, toBareJid(selfPnJid), selfLidJid);
    await this.#engine.waitForVoipStackReady();
    try {
      this.#engine.updateNetworkMedium(2, 0);
    } catch {
    }
    this.#attachWsListeners();
  };
  #attachWsListeners = () => {
    const ws = this.#sock?.ws;
    if (!ws || typeof ws.on !== "function" || this.#boundWs === ws) return;
    this.#detachWsListeners();
    this.#boundWs = ws;
    this.#onCallNode = (node) => {
      if (this.#signaling && this.#engine) {
        this.#signaling.processIncomingCall(node, this.#engine, this.#activeCall?.callId ?? "");
      }
    };
    this.#onReceiptNode = (node) => {
      if (!isCallReceiptNode(node)) return;
      if (this.#signaling && this.#engine) {
        this.#signaling.processIncomingReceipt(node, this.#engine, this.#activeCall?.callId ?? "");
      }
    };
    ws.on("CB:call", this.#onCallNode);
    ws.on("CB:receipt", this.#onReceiptNode);
  };
  #detachWsListeners = () => {
    if (this.#boundWs && typeof this.#boundWs.off === "function") {
      if (this.#onCallNode) this.#boundWs.off("CB:call", this.#onCallNode);
      if (this.#onReceiptNode) this.#boundWs.off("CB:receipt", this.#onReceiptNode);
    }
    this.#boundWs = null;
    this.#onCallNode = null;
    this.#onReceiptNode = null;
  };
  call = async (targetOrOpts, opts = {}) => {
    const resolvedOpts = typeof targetOrOpts === "object" && targetOrOpts !== null && !Buffer.isBuffer(targetOrOpts) ? targetOrOpts : opts;
    const rawTarget = typeof targetOrOpts === "object" && targetOrOpts !== null && !Buffer.isBuffer(targetOrOpts) ? targetOrOpts.to : targetOrOpts;
    if (this.#activeCall) {
      throw new Error("A call is already active.");
    }
    await this.init();
    const parsed = normalizeTargetInput(rawTarget);
    const durationMs = resolvedOpts.durationMs ?? 12e4;
    const audioSource = resolvedOpts.audio ?? resolvedOpts.audioSource ?? "silence";
    const audioLoop = Boolean(resolvedOpts.loop);
    let peerLid = parsed.lidJid;
    let targetPnJid = parsed.pnJid;
    if (parsed.isLid) {
      targetPnJid = await this.#signaling.resolvePn(peerLid) || peerLid;
    } else {
      peerLid = await this.#signaling.resolveLid(targetPnJid);
      if (!peerLid) {
        throw new Error(`Could not resolve LID for ${targetPnJid}`);
      }
    }
    for (const jid of [...new Set([targetPnJid, peerLid].filter(Boolean))]) {
      try {
        await this.#sock.presenceSubscribe(jid);
      } catch {
      }
    }
    await new Promise((r) => setTimeout(r, 750));
    const peerDeviceJids = await this.#signaling.discoverPeerDevices(peerLid);
    const deviceList = peerDeviceJids.length ? peerDeviceJids : [toBareJid(peerLid)];
    await this.#signaling.ensureSessionsForPeers(deviceList);
    await new Promise((r) => setTimeout(r, 500));
    await this.#signaling.issueTcToken(peerLid);
    const tcToken = await this.#signaling.ensureTcToken(peerLid, targetPnJid);
    const callId = ("00" + (0, import_node_crypto.randomBytes)(16).toString("hex").slice(2)).toUpperCase();
    const activeCall = new ActiveCall(callId, this.#engine, durationMs);
    activeCall._audioSource = audioSource;
    activeCall._audioLoop = audioLoop;
    this.#activeCall = activeCall;
    activeCall.once("ended", () => {
      if (this.#activeCall === activeCall) {
        this.#activeCall = null;
        this.#handleAudioCaptureStop();
      }
    });
    this.#engine.startCall({
      peerJid: peerLid,
      peerPn: targetPnJid,
      peerList: deviceList,
      callId,
      isVideo: false,
      isLidCall: true,
      isFromDialer: false,
      extraData: tcToken
    });
    return activeCall;
  };
  endCall = (reason = "hangup") => {
    this.#activeCall?.end(reason);
  };
  mute = (muted = true) => {
    this.#activeCall?.mute(muted);
  };
  destroy = () => {
    this.#activeCall?._forceEnd("disconnect");
    this.#activeCall = null;
    this.#handleAudioCaptureStop();
    this.#detachWsListeners();
    void this.#relay?.closeAll();
    this.#engine?.destroy();
    this.#signaling?.destroy();
    this.#engine = null;
    this.#relay = null;
    this.#signaling = null;
  };
  #handleCallEvent = (eventType, eventData) => {
    if (eventType === 16 && eventData) {
      try {
        const parsed = JSON.parse(eventData);
        const info = parsed.call_info ?? parsed.callInfo ?? {};
        const callState = Number(info.call_state ?? info.callState ?? 0);
        this.#activeCall?._updateState(callState);
      } catch {
      }
    } else if (eventType === 156 && eventData) {
      try {
        const update = JSON.parse(eventData);
        this.#relay?.updateRelayList(update);
      } catch {
      }
    } else if (eventType === 2) {
      this.#activeCall?._forceEnd("remote_end");
    }
  };
  #handleAudioCaptureInit = (config) => {
    if (!this.#engine) return;
    this.#captureSampleRate = config.sampleRate || 16e3;
    this.#captureChannels = config.channels || 1;
    this.#captureFramesPerChunk = config.framesPerChunk || 320;
    const chunkSamples = this.#captureFramesPerChunk * this.#captureChannels;
    this.#captureChunkBytes = chunkSamples * Float32Array.BYTES_PER_ELEMENT;
    this.#capturePtr = this.#engine.malloc(this.#captureChunkBytes);
  };
  #handleAudioCaptureStart = () => {
    if (!this.#engine || !this.#capturePtr) return;
    const audioSource = this.#activeCall?._audioSource ?? "silence";
    const audioLoop = this.#activeCall?._audioLoop ?? false;
    this.#feeder?.stop();
    this.#feeder = new import_audio_feeder.AudioFeeder(
      this.#captureSampleRate,
      this.#captureChannels,
      this.#captureFramesPerChunk,
      (chunk) => {
        if (this.#engine && this.#capturePtr) {
          this.#engine.sendAudioData(chunk, this.#capturePtr);
        }
      },
      audioSource,
      audioLoop
    );
    this.#feeder.start();
  };
  #handleAudioCaptureStop = () => {
    this.#feeder?.stop();
    this.#feeder = null;
    if (this.#engine && this.#capturePtr) {
      try {
        this.#engine.free(this.#capturePtr);
      } catch {
      }
      this.#capturePtr = 0;
    }
  };
}
const createSocketCaller = (sock, options = {}) => {
  const caller = new BaileysCaller(sock, options);
  if (typeof sock?.registerSocketEndHandler === "function") {
    sock.registerSocketEndHandler(() => {
      caller.destroy();
    });
  }
  return caller;
};
class VoipClient {
  #config;
  #caller = null;
  #sock = null;
  #ownsSocket = false;
  constructor(config = {}) {
    this.#config = config;
    if (config.sock) {
      this.#sock = config.sock;
      this.#ownsSocket = false;
    }
  }
  getSocket = () => this.#sock;
  getActiveCall = () => this.#caller?.getActiveCall() ?? null;
  connect = async () => {
    if (this.#caller?.isInitialized()) return;
    if (!this.#sock) {
      if (!this.#config.authDir) {
        throw new Error("Either config.sock or config.authDir must be provided to VoipClient");
      }
      const { default: makeWASocket } = await import("../../Socket/index.js");
      const authDir = (0, import_node_path.resolve)(this.#config.authDir);
      const { state, saveCreds } = await (0, import_use_multi_file_auth_state.useMultiFileAuthState)(authDir);
      const silentLogger = {
        level: "silent",
        child: () => silentLogger,
        trace: () => {
        },
        debug: () => {
        },
        info: () => {
        },
        warn: () => {
        },
        error: () => {
        },
        fatal: () => {
        }
      };
      const createSocket = () => makeWASocket({
        auth: state,
        emitOwnEvents: true,
        logger: silentLogger
      });
      this.#ownsSocket = true;
      await new Promise((resolveOpen, rejectOpen) => {
        let opened = false;
        let retries = 0;
        const maxRetries = 5;
        const connectSocket = () => {
          this.#sock = createSocket();
          this.#sock.ev.on("creds.update", saveCreds);
          this.#sock.ev.on("connection.update", (update) => {
            if (update.qr) {
              void import("qrcode-terminal").then((qrt) => (qrt.default ?? qrt).generate(update.qr, { small: true })).catch(() => {
                console.log("Scan this QR code in WhatsApp > Linked Devices:");
                console.log(update.qr);
              });
            }
            if (update.connection === "open") {
              opened = true;
              resolveOpen();
              return;
            }
            if (update.connection === "close" && !opened) {
              const statusCode = update.lastDisconnect?.error?.output?.statusCode;
              const shouldReconnect = statusCode === 515 || statusCode === import_Types.DisconnectReason.restartRequired;
              if (shouldReconnect && retries < maxRetries) {
                retries += 1;
                setTimeout(connectSocket, 1e3);
              } else {
                rejectOpen(update.lastDisconnect?.error ?? new Error("socket closed before open"));
              }
            }
          });
        };
        connectSocket();
      });
    } else if (!this.#sock.authState?.creds?.me?.id && typeof this.#sock.waitForConnectionUpdate === "function") {
      await this.#sock.waitForConnectionUpdate((u) => u.connection === "open", 3e4);
    }
    this.#caller = this.#sock.caller instanceof BaileysCaller ? this.#sock.caller : new BaileysCaller(this.#sock, {
      resourcesPath: this.#config.resourcesPath,
      wasmPath: this.#config.wasmPath,
      enableLogs: this.#config.enableLogs
    });
    await this.#caller.init();
  };
  call = async (phoneNumberOrJid, opts = {}) => {
    if (!this.#caller) {
      if (this.#sock) {
        await this.connect();
      } else {
        throw new Error("Not connected. Call connect() first.");
      }
    }
    return this.#caller.call(phoneNumberOrJid, opts);
  };
  disconnect = () => {
    this.#caller?.destroy();
    this.#caller = null;
    if (this.#ownsSocket) {
      this.#sock?.end?.(void 0);
      this.#sock = null;
    }
  };
}
globalThis.CallState ??= import_types.CallState;
globalThis.ActiveCall ??= ActiveCall;
globalThis.BaileysCaller ??= BaileysCaller;
globalThis.VoipClient ??= VoipClient;
globalThis.createSocketCaller ??= createSocketCaller;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ActiveCall,
  AudioFeeder,
  BaileysCaller,
  CallState,
  RelayRtcTransport,
  SignalingBridge,
  VoipClient,
  WasmEngine,
  createSocketCaller
});
