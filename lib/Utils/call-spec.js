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
var call_spec_exports = {};
__export(call_spec_exports, {
  ACCEPT_CHILD_ORDER: () => ACCEPT_CHILD_ORDER,
  CALL_ACTIONS: () => CALL_ACTIONS,
  CALL_CAPABILITY_OFFER: () => CALL_CAPABILITY_OFFER,
  CALL_CAPABILITY_PREACCEPT: () => CALL_CAPABILITY_PREACCEPT,
  CallSpecError: () => CallSpecError,
  OFFER_CHILD_ORDER: () => OFFER_CHILD_ORDER,
  PREACCEPT_CHILD_ORDER: () => PREACCEPT_CHILD_ORDER,
  RELAY_LATENCY_OFFSET: () => RELAY_LATENCY_OFFSET,
  TransportMessageType: () => TransportMessageType,
  buildAccept: () => buildAccept,
  buildMute: () => buildMute,
  buildOfferReceipt: () => buildOfferReceipt,
  buildPreaccept: () => buildPreaccept,
  buildReject: () => buildReject,
  buildRelayLatency: () => buildRelayLatency,
  buildSplitRed: () => buildSplitRed,
  buildTerminate: () => buildTerminate,
  buildTransport: () => buildTransport,
  decodeRelayLatency: () => decodeRelayLatency,
  encodeRelayLatency: () => encodeRelayLatency,
  getCallRef: () => getCallRef,
  isVideoOffer: () => isVideoOffer,
  opusFrameMs: () => opusFrameMs,
  parseCallStanza: () => parseCallStanza,
  parseFrameToc: () => parseFrameToc,
  parseMute: () => parseMute,
  parseOffer: () => parseOffer,
  parseOfferNotice: () => parseOfferNotice,
  parseSplitRed: () => parseSplitRed,
  parseTerminate: () => parseTerminate,
  routeAudioFrame: () => routeAudioFrame,
  validateAccept: () => validateAccept,
  validateOffer: () => validateOffer,
  validatePreaccept: () => validatePreaccept,
  validateReject: () => validateReject
});
module.exports = __toCommonJS(call_spec_exports);
const CALL_ACTIONS = Object.freeze([
  "offer",
  "offer_notice",
  "preaccept",
  "accept",
  "reject",
  "terminate",
  "transport",
  "relaylatency",
  "mute_v2"
]);
const CALL_CAPABILITY_OFFER = Buffer.from("0105f709e4bb13", "hex");
const CALL_CAPABILITY_PREACCEPT = Buffer.from("0105f709e4bb07", "hex");
const OFFER_CHILD_ORDER = Object.freeze([
  "privacy",
  "audio",
  "net",
  "capability",
  "destination|enc",
  "encopt",
  "device-identity"
]);
const ACCEPT_CHILD_ORDER = Object.freeze(["audio", "te", "net", "encopt", "capability", "rte", "voip_settings"]);
const PREACCEPT_CHILD_ORDER = Object.freeze(["audio", "encopt", "capability"]);
const RELAY_LATENCY_OFFSET = 33554432;
const TransportMessageType = Object.freeze({
  RelayCandidate: "1",
  PeerCandidate: "3",
  KeepaliveReply: "9"
});
class CallSpecError extends Error {
  constructor(code, message) {
    super(message ?? code);
    this.name = "CallSpecError";
    this.code = code;
  }
}
const children = (node) => Array.isArray(node?.content) ? node.content : [];
const child = (node, tag) => children(node).find((c) => c?.tag === tag);
const toBuf = (v) => Buffer.isBuffer(v) ? v : v instanceof Uint8Array ? Buffer.from(v) : null;
const sameBytes = (a, b) => {
  const x = toBuf(a);
  return !!x && x.equals(b);
};
const isUint32 = (n) => Number.isInteger(n) && n >= 0 && n <= 4294967295;
function parseCallStanza(node) {
  if (node?.tag !== "call") return null;
  const { from, id, t } = node.attrs ?? {};
  const ts = Number(t);
  if (!from || !id || t === void 0 || t === "" || !Number.isFinite(ts)) {
    throw new CallSpecError("malformed_call", "<call> must have from, id, and numeric t");
  }
  const action = children(node).find((c) => CALL_ACTIONS.includes(c?.tag));
  if (!action) return null;
  return {
    from,
    id,
    t: ts,
    offline: node.attrs.e === "1",
    notify: node.attrs.notify,
    platform: node.attrs.platform,
    version: node.attrs.version,
    tag: action.tag,
    action
  };
}
function getCallRef(action) {
  const callId = action?.attrs?.["call-id"];
  const callCreator = action?.attrs?.["call-creator"];
  if (!callId || !callCreator) {
    throw new CallSpecError("missing_call_ref", `<${action?.tag}> must have call-id dan call-creator`);
  }
  return { callId, callCreator };
}
const isVideoOffer = (offer) => children(offer).some((c) => c?.tag === "video");
const parseOfferNotice = (notice) => ({
  isVideo: notice?.attrs?.media === "video",
  isGroup: notice?.attrs?.type === "group"
});
function parseOffer(offer) {
  if (offer?.tag !== "offer") throw new CallSpecError("not_offer", "bukan <offer>");
  const { callId, callCreator } = getCallRef(offer);
  const audio = [];
  for (const c of children(offer)) {
    if (c?.tag !== "audio") continue;
    const rate = Number(c.attrs?.rate);
    if (!c.attrs?.enc || !Number.isInteger(rate) || rate <= 0) {
      throw new CallSpecError("malformed_audio", "<audio> must have enc dan rate numerik");
    }
    audio.push({ enc: c.attrs.enc, rate });
  }
  return {
    callId,
    callCreator,
    audio,
    isVideo: isVideoOffer(offer),
    callerPn: offer.attrs["caller_pn"],
    callerCountryCode: offer.attrs["caller_country_code"],
    deviceClass: offer.attrs["device_class"],
    joinable: offer.attrs.joinable === "1",
    groupJid: offer.attrs["group-jid"]
  };
}
function parseTerminate(action) {
  if (action?.tag !== "terminate") throw new CallSpecError("not_terminate", "bukan <terminate>");
  const { callId, callCreator } = getCallRef(action);
  const counter = (name) => {
    const raw = action.attrs?.[name];
    if (raw === void 0) return void 0;
    const n = Number(raw);
    return isUint32(n) ? n : void 0;
  };
  return {
    callId,
    callCreator,
    reason: action.attrs?.reason,
    duration: counter("duration"),
    audioDuration: counter("audio_duration")
  };
}
function parseMute(action) {
  if (action?.tag !== "mute_v2") throw new CallSpecError("not_mute", "bukan <mute_v2>");
  const { callId, callCreator } = getCallRef(action);
  const muteState = action.attrs?.["mute-state"];
  if (muteState === void 0) throw new CallSpecError("missing_mute_state", "<mute_v2> must have mute-state");
  return { callId, callCreator, muteState };
}
function encodeRelayLatency(rttMs) {
  if (!Number.isInteger(rttMs) || rttMs < 0) throw new CallSpecError("bad_rtt", "rttMs must be an integer >= 0");
  return String(RELAY_LATENCY_OFFSET + rttMs >>> 0);
}
function decodeRelayLatency(value) {
  const n = Number(value);
  if (!isUint32(n) || n < RELAY_LATENCY_OFFSET) return null;
  return n - RELAY_LATENCY_OFFSET;
}
const needRef = ({ callId, callCreator }) => {
  if (!callId || !callCreator) throw new CallSpecError("missing_call_ref", "callId and callCreator are required");
};
function buildOfferReceipt(callStanza, { ownPn, ownLid } = {}) {
  const parsed = parseCallStanza(callStanza);
  if (!parsed || parsed.tag !== "offer") throw new CallSpecError("not_offer", "receipt is only for <offer>");
  const { callId, callCreator } = getCallRef(parsed.action);
  const own = String(parsed.from).endsWith("@lid") ? ownLid : ownPn;
  const attrs = { to: parsed.from, id: parsed.id };
  if (own) attrs.from = own;
  return {
    tag: "receipt",
    attrs,
    content: [{ tag: "offer", attrs: { "call-id": callId, "call-creator": callCreator } }]
  };
}
function buildReject({ to, callId, callCreator }) {
  if (!to) throw new CallSpecError("missing_to", "`to` is required");
  needRef({ callId, callCreator });
  return {
    tag: "call",
    attrs: { to },
    content: [{ tag: "reject", attrs: { "call-id": callId, "call-creator": callCreator } }]
  };
}
const destinationNode = (devices) => devices?.length ? { tag: "destination", attrs: {}, content: devices.map((jid) => ({ tag: "to", attrs: { jid } })) } : null;
function buildTerminate({ to, callId, callCreator, reason, devices }) {
  if (!to) throw new CallSpecError("missing_to", "`to` is required");
  needRef({ callId, callCreator });
  const attrs = { "call-id": callId, "call-creator": callCreator };
  if (reason) attrs.reason = reason;
  const dest = destinationNode(devices);
  return {
    tag: "call",
    attrs: { to },
    content: [{ tag: "terminate", attrs, content: dest ? [dest] : void 0 }]
  };
}
function buildMute({ to, callId, callCreator, muted, muteState }) {
  if (!to) throw new CallSpecError("missing_to", "`to` is required");
  needRef({ callId, callCreator });
  return {
    tag: "call",
    attrs: { to },
    content: [
      {
        tag: "mute_v2",
        attrs: { "call-id": callId, "call-creator": callCreator, "mute-state": muteState ?? (muted ? "1" : "0") }
      }
    ]
  };
}
function buildRelayLatency({ to, callId, callCreator, relayName, address, rttMs, devices }) {
  if (!to) throw new CallSpecError("missing_to", "`to` is required");
  needRef({ callId, callCreator });
  if (!relayName) throw new CallSpecError("missing_relay_name", "relayName is required");
  const bytes = toBuf(address);
  if (!bytes) throw new CallSpecError("bad_address", "address must be a Buffer/Uint8Array");
  const dest = destinationNode(devices);
  const te = { tag: "te", attrs: { latency: encodeRelayLatency(rttMs), relay_name: relayName }, content: bytes };
  return {
    tag: "call",
    attrs: { to },
    content: [
      {
        tag: "relaylatency",
        attrs: { "call-id": callId, "call-creator": callCreator },
        content: dest ? [te, dest] : [te]
      }
    ]
  };
}
function buildTransport({ to, callId, callCreator, relayToken, p2pCandRound, transportMessageType }) {
  if (!to) throw new CallSpecError("missing_to", "`to` is required");
  needRef({ callId, callCreator });
  const attrs = { "call-id": callId, "call-creator": callCreator };
  if (p2pCandRound !== void 0) attrs["p2p-cand-round"] = String(p2pCandRound);
  if (transportMessageType !== void 0) attrs["transport-message-type"] = String(transportMessageType);
  const net = { tag: "net", attrs: { medium: "2" } };
  if (String(transportMessageType) !== TransportMessageType.KeepaliveReply) net.attrs.protocol = "0";
  const nodes = [];
  if (relayToken) {
    const token = toBuf(relayToken);
    if (!token) throw new CallSpecError("bad_relay_token", "relayToken must be a Buffer/Uint8Array");
    nodes.push({ tag: "te", attrs: { priority: "1" }, content: token });
  }
  nodes.push(net);
  return { tag: "call", attrs: { to }, content: [{ tag: "transport", attrs, content: nodes }] };
}
const audioNodes = (rates) => {
  if (!rates?.length) throw new CallSpecError("missing_audio", "at least one rate audio");
  return rates.map((rate) => ({ tag: "audio", attrs: { enc: "opus", rate: String(rate) } }));
};
function buildPreaccept({ to, id, callId, callCreator, rates = [16e3, 8e3] }) {
  if (!to) throw new CallSpecError("missing_to", "`to` is required");
  if (!id) throw new CallSpecError("missing_id", "<call> pada preaccept must have id");
  needRef({ callId, callCreator });
  return {
    tag: "call",
    attrs: { to, id },
    content: [
      {
        tag: "preaccept",
        attrs: { "call-id": callId, "call-creator": callCreator },
        content: [
          ...audioNodes(rates),
          { tag: "encopt", attrs: { keygen: "2" } },
          { tag: "capability", attrs: { ver: "1" }, content: Buffer.from(CALL_CAPABILITY_PREACCEPT) }
        ]
      }
    ]
  };
}
function buildAccept({ to, callId, callCreator, rates = [16e3, 8e3], te, capability = true, rte, voipSettings }) {
  if (!to) throw new CallSpecError("missing_to", "`to` is required");
  needRef({ callId, callCreator });
  const body = [...audioNodes(rates)];
  if (te) body.push({ tag: "te", attrs: { priority: "2" }, content: toBuf(te) });
  body.push({ tag: "net", attrs: { medium: "2" } });
  body.push({ tag: "encopt", attrs: { keygen: "2" } });
  if (capability) body.push({ tag: "capability", attrs: { ver: "1" }, content: Buffer.from(CALL_CAPABILITY_OFFER) });
  if (rte) body.push({ tag: "rte", attrs: {}, content: toBuf(rte) });
  if (voipSettings) body.push({ tag: "voip_settings", attrs: { uncompressed: "1" }, content: toBuf(voipSettings) });
  return {
    tag: "call",
    attrs: { to },
    content: [{ tag: "accept", attrs: { "call-id": callId, "call-creator": callCreator }, content: body }]
  };
}
function checkOrder(action, order, label) {
  const errors = [];
  const rank = (tag) => order.findIndex((slot) => slot.split("|").includes(tag));
  let last = -1;
  for (const c of children(action)) {
    const r = rank(c?.tag);
    if (r === -1) {
      errors.push(`${label}: child <${c?.tag}> unknown in spec`);
      continue;
    }
    if (r < last) errors.push(`${label}: <${c.tag}> salah urut (setelah <${order[last].split("|")[0]}>)`);
    last = Math.max(last, r);
  }
  return errors;
}
function validateOffer(offer) {
  const errors = [];
  if (offer?.tag !== "offer") return { ok: false, errors: ["bukan <offer>"] };
  if (!offer.attrs?.["call-id"] || !offer.attrs?.["call-creator"]) errors.push("offer: call-id dan call-creator is required");
  const view = { ...offer, content: children(offer).filter((c) => c?.tag !== "video") };
  errors.push(...checkOrder(view, OFFER_CHILD_ORDER, "offer"));
  const rates = children(offer).filter((c) => c?.tag === "audio").map((c) => Number(c.attrs?.rate));
  if (!rates.includes(8e3) || !rates.includes(16e3)) errors.push("offer: butuh <audio> rate 8000 dan 16000");
  else if (rates.indexOf(8e3) > rates.indexOf(16e3)) errors.push("offer: <audio rate=8000> must sebelum rate=16000");
  const cap = child(offer, "capability");
  if (!cap) errors.push("offer: <capability> is required");
  else if (!sameBytes(cap.content, CALL_CAPABILITY_OFFER)) errors.push("offer: blob capability bukan 01 05 f7 09 e4 bb 13");
  if (child(offer, "encopt")?.attrs?.keygen !== "2") errors.push('offer: <encopt keygen="2"> is required');
  if (!child(offer, "enc") && !child(offer, "destination")) errors.push("offer: butuh <enc> atau <destination>");
  return { ok: errors.length === 0, errors };
}
function validateAccept(accept) {
  const errors = [];
  if (accept?.tag !== "accept") return { ok: false, errors: ["bukan <accept>"] };
  if (!accept.attrs?.["call-id"] || !accept.attrs?.["call-creator"]) errors.push("accept: call-id dan call-creator is required");
  errors.push(...checkOrder(accept, ACCEPT_CHILD_ORDER, "accept"));
  if (!children(accept).some((c) => c?.tag === "audio")) errors.push("accept: at least one <audio>");
  if (child(accept, "net")?.attrs?.medium !== "2") errors.push('accept: <net medium="2"> is required');
  if (child(accept, "encopt")?.attrs?.keygen !== "2") errors.push('accept: <encopt keygen="2"> is required');
  const te = child(accept, "te");
  if (te && te.attrs?.priority !== "2") errors.push('accept: <te> must priority="2"');
  const cap = child(accept, "capability");
  if (cap && !sameBytes(cap.content, CALL_CAPABILITY_OFFER)) errors.push("accept: blob capability bukan 01 05 f7 09 e4 bb 13");
  const kids = children(accept);
  if (child(accept, "voip_settings") && kids[kids.length - 1]?.tag !== "voip_settings") {
    errors.push("accept: <voip_settings> must be the last child");
  }
  return { ok: errors.length === 0, errors };
}
function validatePreaccept(preaccept) {
  const errors = [];
  if (preaccept?.tag !== "preaccept") return { ok: false, errors: ["bukan <preaccept>"] };
  if (!preaccept.attrs?.["call-id"] || !preaccept.attrs?.["call-creator"]) errors.push("preaccept: call-id dan call-creator is required");
  errors.push(...checkOrder(preaccept, PREACCEPT_CHILD_ORDER, "preaccept"));
  if (!children(preaccept).some((c) => c?.tag === "audio")) errors.push("preaccept: at least one <audio>");
  if (child(preaccept, "encopt")?.attrs?.keygen !== "2") errors.push('preaccept: <encopt keygen="2"> is required');
  const cap = child(preaccept, "capability");
  if (!cap) errors.push("preaccept: <capability> is required");
  else if (!sameBytes(cap.content, CALL_CAPABILITY_PREACCEPT)) errors.push("preaccept: blob capability bukan 01 05 f7 09 e4 bb 07");
  return { ok: errors.length === 0, errors };
}
function validateReject(reject) {
  const errors = [];
  if (reject?.tag !== "reject") return { ok: false, errors: ["bukan <reject>"] };
  if (!reject.attrs?.["call-id"] || !reject.attrs?.["call-creator"]) errors.push("reject: call-id dan call-creator is required");
  if (children(reject).length || reject.content !== void 0 && !Array.isArray(reject.content)) {
    errors.push("reject: must be empty (no children/content)");
  }
  for (const extra of ["reason", "duration", "audio_duration"]) {
    if (reject.attrs?.[extra] !== void 0) errors.push(`reject: attribute ${extra} not in reject spec`);
  }
  return { ok: errors.length === 0, errors };
}
function routeAudioFrame(payload) {
  if (!payload?.length) throw new CallSpecError("empty_payload", "empty payload");
  return (payload[0] & 192) === 192 ? "opus" : "mlow";
}
function opusFrameMs(toc) {
  const config = (toc & 255) >> 3;
  if (config < 12) return [10, 20, 40, 60][config & 3];
  if (config < 16) return [10, 20][config - 12 & 1];
  return [2.5, 5, 10, 20][config & 3];
}
function parseFrameToc(toc) {
  const b = toc & 255;
  if ((b & 192) === 192) {
    const frameMs2 = opusFrameMs(b);
    return { codec: "opus", frameMs: frameMs2, sampleRate: 16e3, outputSamples: 16 * frameMs2, decodeBody: false };
  }
  const sampleRate = b & 32 ? 32e3 : 16e3;
  const frameMs = [10, 20, 60, 120][b >> 3 & 3];
  const sid = b >> 7 & 1;
  const vad = b >> 6 & 1;
  const enable = b >> 1 & 1;
  const voiced = (vad & enable) === 1;
  const active = (vad | enable) === 1;
  return {
    codec: "mlow",
    sid: sid === 1,
    vad: vad === 1,
    lowRate: (b >> 2 & 1) === 1,
    enable: enable === 1,
    voiced,
    active,
    sampleRate,
    frameMs,
    outputSamples: sampleRate / 1e3 * frameMs,
    decodeBody: sid === 0 && active
  };
}
function parseSplitRed(payload) {
  const p = toBuf(payload);
  if (!p || p.length === 0) throw new CallSpecError("PktSizeZero");
  const n = p.length;
  const blocks = [];
  let cur = 0;
  let rem = n;
  for (; ; ) {
    if (rem === 0) throw new CallSpecError("HeaderTooShort");
    const b0 = p[cur];
    if (b0 < 128) {
      if (rem <= 1) throw new CallSpecError("MainTooShort");
      break;
    }
    if (rem <= 2) throw new CallSpecError("RedundantTooShort");
    const size = p[cur + 1];
    if (size + 2 >= rem) throw new CallSpecError("RedundantTooShort");
    blocks.push({ timeCode: b0 & 127, size });
    cur += 2;
    rem -= size + 2;
  }
  const mainCode = p[cur] & 127;
  cur += 1;
  const frames = [];
  for (const blk of blocks) {
    frames.push({ isMain: false, timeCode: blk.timeCode, data: p.subarray(cur, cur + blk.size) });
    cur += blk.size;
  }
  frames.push({ isMain: true, timeCode: mainCode, data: p.subarray(cur, cur + (rem - 1)) });
  return frames;
}
function buildSplitRed({ main, mainTimeCode = 0, redundant = [] }) {
  const mainBuf = toBuf(main);
  if (!mainBuf || mainBuf.length === 0) throw new CallSpecError("bad_main", "main frame must not be empty");
  if (mainTimeCode < 0 || mainTimeCode > 127) throw new CallSpecError("bad_time_code", "timeCode must 0..127");
  const headers = [];
  const bodies = [];
  for (const r of redundant) {
    const data = toBuf(r.data);
    if (!data || data.length > 255) throw new CallSpecError("bad_redundant", "badan redundan is required Buffer <= 255 byte");
    if (r.timeCode < 0 || r.timeCode > 127) throw new CallSpecError("bad_time_code", "timeCode must 0..127");
    headers.push(Buffer.from([128 | r.timeCode, data.length]));
    bodies.push(data);
  }
  return Buffer.concat([...headers, Buffer.from([mainTimeCode]), ...bodies, mainBuf]);
}


0 && (module.exports = {
  ACCEPT_CHILD_ORDER,
  CALL_ACTIONS,
  CALL_CAPABILITY_OFFER,
  CALL_CAPABILITY_PREACCEPT,
  CallSpecError,
  OFFER_CHILD_ORDER,
  PREACCEPT_CHILD_ORDER,
  RELAY_LATENCY_OFFSET,
  TransportMessageType,
  buildAccept,
  buildMute,
  buildOfferReceipt,
  buildPreaccept,
  buildReject,
  buildRelayLatency,
  buildSplitRed,
  buildTerminate,
  buildTransport,
  decodeRelayLatency,
  encodeRelayLatency,
  getCallRef,
  isVideoOffer,
  opusFrameMs,
  parseCallStanza,
  parseFrameToc,
  parseMute,
  parseOffer,
  parseOfferNotice,
  parseSplitRed,
  parseTerminate,
  routeAudioFrame,
  validateAccept,
  validateOffer,
  validatePreaccept,
  validateReject
});
