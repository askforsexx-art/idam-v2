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
var manager_exports = {};
__export(manager_exports, {
  CallManager: () => CallManager,
  IncomingCall: () => IncomingCall,
  createCallManager: () => createCallManager
});
module.exports = __toCommonJS(manager_exports);
var import_node_events = require("node:events");
var import_baileys_host = require("./baileys-host.js");
var import_call = require("./call.js");
var import_node = require("./relay/node.js");
var import_wasm = require("./wasm.js");
class IncomingCall {
  manager;
  wire;
  /** @internal */
  constructor(manager, wire) {
    this.manager = manager;
    this.wire = wire;
  }
  get id() {
    return this.wire.action.call_id;
  }
  /** The caller's device jid (for a group invitation, the inviting device). */
  get from() {
    return this.wire.from;
  }
  /** The caller's user jid (LID or PN); for a group call, who started it. */
  get caller() {
    return this.wire.action.call_creator;
  }
  /** The caller's phone number jid, when WhatsApp shared it. */
  get callerPn() {
    return this.wire.action.caller_pn;
  }
  /** The caller's push name, when present. */
  get name() {
    return this.wire.notify;
  }
  /** True for a video call. Answer with `accept({ video: true })` to send video back. */
  get isVideo() {
    return this.wire.action.is_video ?? false;
  }
  /** True for a group call or an invitation into one. */
  get isGroup() {
    return !!(this.wire.action.is_group || this.wire.action.group_jid || this.wire.group);
  }
  /** The WhatsApp group the call belongs to, if any. */
  get groupJid() {
    return this.wire.action.group_jid ?? this.wire.group?.groupJid;
  }
  /** Who is in the group call already, from the roster the offer carried. */
  get participants() {
    return this.wire.group?.participants ?? [];
  }
  /**
   * Answers and resolves with the call, in `Connecting` and then `Active`. With `video` a video
   * call is answered with video; it fails for a voice call.
   */
  accept(options = {}) {
    return this.manager.accept(this, options);
  }
  /** Declines the call on every device. */
  reject() {
    return this.manager.reject(this.id, this.from, this.caller);
  }
}
function linkMedia(link) {
  const match = /^https:\/\/(?:call(?:\.[a-z0-9.-]+)?\.whatsapp\.com|web\.whatsapp\.com\/call)\/(voice|audio|video)\//i.exec(link.trim());
  if (!match)
    return void 0;
  return match[1].toLowerCase() === "video" ? "video" : "audio";
}
class CallManager extends import_node_events.EventEmitter {
  sock;
  engine;
  calls = /* @__PURE__ */ new Map();
  pending = /* @__PURE__ */ new Map();
  /** Ringing calls an `accept()` is in flight for. */
  accepting = /* @__PURE__ */ new Set();
  destroyed = false;
  untap;
  onConnection;
  onCallEvent;
  queue = Promise.resolve();
  ready;
  /**
   * @internal Use `createCallManager`. `createEngine` replaces the WASM engine in tests.
   */
  constructor(sock, options = {}, createEngine) {
    super();
    this.sock = sock;
    const host = (0, import_baileys_host.createVoipHost)(sock, options.dialRelay ?? (0, import_node.createNodeDatachannelDialer)());
    const engine = createEngine ? Promise.resolve().then(() => createEngine(host)) : (0, import_wasm.loadEngine)().then((wasm) => {
      (0, import_wasm.forwardEngineLogs)(wasm, sock.logger);
      return new wasm.VoipEngine(host);
    });
    this.ready = engine.then((created) => this.engine = created);
    this.ready.catch((error) => this.reportError(error));
    this.untap = (0, import_baileys_host.tapCallStanzas)(sock, (stanza) => {
      const decision = this.queue.then(() => this.ingest(stanza), () => this.ingest(stanza));
      const settled = decision.catch((error) => {
        this.reportError(error);
        return "baileys";
      });
      this.queue = settled;
      return settled;
    });
    this.onConnection = (update) => {
      if (update.connection !== "close")
        return;
      for (const call of this.calls.values())
        call.connectionLost();
      this.pending.clear();
      this.engine?.disconnect();
    };
    this.onCallEvent = (events) => {
      for (const event of events) {
        if (event.status === "ringing")
          this.calls.get(event.id)?.ringing();
      }
    };
    sock.ev.on("connection.update", this.onConnection);
    sock.ev.on("call", this.onCallEvent);
  }
  /** Calls currently set up or in progress, by call id. */
  get active() {
    return this.calls;
  }
  /** Calls ringing on this device, by call id. */
  get ringing() {
    return this.pending;
  }
  get(callId) {
    return this.calls.get(callId);
  }
  /**
   * Calls `jid` (a PN or LID user jid). Resolves once the offer was sent, with the call in
   * `Offering`; wait for `Active` with `entersState(call, CallStatus.Active, 30_000)`.
   */
  async place(jid, options = {}) {
    const engine = await this.ready;
    return this.track(engine.call(jid, !!options.video, options.fps), "outgoing", "direct", options);
  }
  /**
   * Starts a group call. `targets` is either a list of user jids (two or more, or one with
   * `options.group`) or a group jid (`...@g.us`), which rings every member of that group.
   */
  async placeGroupCall(targets, options = {}) {
    const engine = await this.ready;
    const video = !!options.video;
    const placing = typeof targets === "string" ? engine.groupCallById(targets, video, options.fps) : engine.groupCall(targets, options.group, video, options.fps);
    try {
      return await this.track(placing, "outgoing", "group", options);
    } catch (error) {
      if (!options.linkFallback || typeof targets !== "string" || !/rejected with error 427/.test(error?.message)) {
        throw error;
      }
      const link = await this.createCallLink(video ? "video" : "audio");
      const call = await this.joinCallLink(link.url, options);
      call.link = link.url;
      await this.sock.sendMessage(targets, { text: link.url });
      return call;
    }
  }
  /**
   * Joins a call link (`https://call.whatsapp.com/<media>/<token>` or the bare token). Resolves
   * once WhatsApp accepted the join, in `Waiting` while an admin has to admit you, then `Active`.
   */
  async joinCallLink(link, options = {}) {
    const engine = await this.ready;
    const media = linkMedia(link) ?? options.media ?? (options.video ? "video" : "audio");
    return this.track(engine.callLink(link, media, !!options.video, options.fps), "outgoing", "group", options);
  }
  /** Creates a reusable call link. */
  async createCallLink(media = "audio") {
    const engine = await this.ready;
    return await engine.createCallLink(media);
  }
  /** Looks a call link up without joining it: who made it and whether it has a waiting room. */
  async previewCallLink(link, media) {
    const engine = await this.ready;
    return await engine.previewCallLink(link, linkMedia(link) ?? media ?? "audio");
  }
  /** @internal */
  async accept(incoming, options) {
    const engine = await this.ready;
    if (!this.pending.has(incoming.id) || this.accepting.has(incoming.id)) {
      throw new Error(`Call ${incoming.id} is not ringing`);
    }
    if (options.video && !incoming.isVideo) {
      throw new Error(`Call ${incoming.id} is a voice call; answer it without video, then startVideo()`);
    }
    this.accepting.add(incoming.id);
    try {
      const call = await this.track(engine.accept(incoming.id, !!options.video, options.fps), "incoming", incoming.isGroup ? "group" : "direct", options);
      this.pending.delete(incoming.id);
      return call;
    } catch (error) {
      this.pending.delete(incoming.id);
      throw error;
    } finally {
      this.accepting.delete(incoming.id);
    }
  }
  /** @internal */
  async reject(callId, from, creator) {
    const engine = await this.ready;
    if (this.accepting.has(callId))
      throw new Error(`Call ${callId} is being accepted`);
    const retained = this.pending.delete(callId);
    if (retained) {
      await engine.reject(callId);
    } else {
      await engine.rejectCall(callId, from, creator);
    }
  }
  /** Hangs up every call and stops listening to the socket. */
  async destroy() {
    this.destroyed = true;
    this.untap();
    this.sock.ev.off("connection.update", this.onConnection);
    this.sock.ev.off("call", this.onCallEvent);
    await Promise.allSettled([...this.calls.values()].map((call) => call.hangup()));
    this.pending.clear();
    this.engine?.disconnect();
  }
  /** Emits `error` when someone listens, otherwise logs through the socket's logger. */
  reportError(error) {
    if (this.listenerCount("error"))
      this.emit("error", error);
    else
      this.sock.logger?.error({ err: error }, "baileys-voip: call handling failed");
  }
  async track(creating, direction, kind, options) {
    const created = await creating;
    if (this.destroyed) {
      await created.terminate().catch(() => {
      });
      throw new Error("CallManager was destroyed");
    }
    const call = new import_call.Call(created, direction, { kind, video: !!options.video });
    this.calls.set(call.id, call);
    call.on("ended", () => this.calls.delete(call.id));
    call.refresh();
    return call;
  }
  async ingest(stanza) {
    const engine = await this.ready;
    const ingested = await engine.ingest(stanza);
    const ack = ingested.ack === "engine" ? "handled" : "baileys";
    if (this.destroyed)
      return ack;
    const noticed = /* @__PURE__ */ new Set();
    for (const notice of ingested.notices) {
      noticed.add(notice.call_id);
      this.announce(() => this.notice(notice));
    }
    const { call } = ingested;
    if (call)
      this.announce(() => this.dispatch(call, noticed));
    for (const control of ingested.controls)
      this.announce(() => this.dispatch(control, noticed));
    return ack;
  }
  announce(deliver) {
    try {
      deliver();
    } catch (error) {
      this.reportError(error);
    }
  }
  notice(notice) {
    this.pending.delete(notice.call_id);
    const info = { from: notice.from, timestamp: notice.timestamp };
    if (notice.type === "missed")
      this.emit("missed", notice.call_id, notice.reason, info);
    else
      this.emit("endedElsewhere", notice.call_id, notice.outcome, info);
  }
  dispatch(wire, noticed) {
    const action = wire.action;
    const call = this.calls.get(action.call_id);
    if (call) {
      call.signal(action);
      return;
    }
    switch (action.type) {
      case "offer": {
        if (wire.offline)
          return;
        const incoming = new IncomingCall(this, wire);
        this.pending.set(action.call_id, incoming);
        this.emit("incoming", incoming);
        return;
      }
      case "offer_notice":
        this.emit("groupCallNotice", {
          callId: action.call_id,
          creator: action.call_creator,
          from: wire.from,
          isVideo: !!action.is_video,
          isGroup: !!action.is_group
        });
        return;
      case "terminate":
      case "reject":
        if (this.pending.delete(action.call_id) && !noticed.has(action.call_id)) {
          this.emit("missed", action.call_id, action.reason ?? "remote", { from: wire.from, timestamp: wire.timestamp });
        }
    }
  }
}
function createCallManager(sock, options) {
  return new CallManager(sock, options);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CallManager,
  IncomingCall,
  createCallManager
});
