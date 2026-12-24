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
   
  constructor(manager, wire) {
    this.manager = manager;
    this.wire = wire;
  }
  get id() {
    return this.wire.action.call_id;
  }
   
  get from() {
    return this.wire.from;
  }
   
  get caller() {
    return this.wire.action.call_creator;
  }
   
  get callerPn() {
    return this.wire.action.caller_pn;
  }
   
  get name() {
    return this.wire.notify;
  }
   
  get isVideo() {
    return this.wire.action.is_video ?? false;
  }
   
  get isGroup() {
    return !!(this.wire.action.is_group || this.wire.action.group_jid || this.wire.group);
  }
   
  get groupJid() {
    return this.wire.action.group_jid ?? this.wire.group?.groupJid;
  }
   
  get participants() {
    return this.wire.group?.participants ?? [];
  }
   
  accept(options = {}) {
    return this.manager.accept(this, options);
  }
   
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
  calls =  new Map();
  pending =  new Map();
   
  accepting =  new Set();
  destroyed = false;
  untap;
  onConnection;
  onCallEvent;
  queue = Promise.resolve();
  ready;
   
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
   
  get active() {
    return this.calls;
  }
   
  get ringing() {
    return this.pending;
  }
  get(callId) {
    return this.calls.get(callId);
  }
   
  async place(jid, options = {}) {
    const engine = await this.ready;
    return this.track(engine.call(jid, !!options.video, options.fps), "outgoing", "direct", options);
  }
   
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
   
  async joinCallLink(link, options = {}) {
    const engine = await this.ready;
    const media = linkMedia(link) ?? options.media ?? (options.video ? "video" : "audio");
    return this.track(engine.callLink(link, media, !!options.video, options.fps), "outgoing", "group", options);
  }
   
  async createCallLink(media = "audio") {
    const engine = await this.ready;
    return await engine.createCallLink(media);
  }
   
  async previewCallLink(link, media) {
    const engine = await this.ready;
    return await engine.previewCallLink(link, linkMedia(link) ?? media ?? "audio");
  }
   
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
   
  async destroy() {
    this.destroyed = true;
    this.untap();
    this.sock.ev.off("connection.update", this.onConnection);
    this.sock.ev.off("call", this.onCallEvent);
    await Promise.allSettled([...this.calls.values()].map((call) => call.hangup()));
    this.pending.clear();
    this.engine?.disconnect();
  }
   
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
    const noticed =  new Set();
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


0 && (module.exports = {
  CallManager,
  IncomingCall,
  createCallManager
});
