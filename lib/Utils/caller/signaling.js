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
var signaling_exports = {};
__export(signaling_exports, {
  SignalingBridge: () => SignalingBridge
});
module.exports = __toCommonJS(signaling_exports);
var import_WAProto = require("../../../WAProto/index.js");
var import_WABinary = require("../../WABinary/index.js");
var import_WAUSync = require("../../WAUSync/index.js");
var import_generics = require("../generics.js");
var import_signal = require("../signal.js");
var import_validate_connection = require("../validate-connection.js");
const TC_TOKEN_REQUEST_TIMEOUT_MS = 3500;
const SESSION_CACHE_TTL_MS = 5 * 6e4;
const ACK_TIMEOUT_MS = 15e3;
const getNodeChildren = (node) => Array.isArray(node.content) ? node.content : [];
const setNodeChildren = (node, children) => {
  node.content = children.length ? children : void 0;
};
const replaceNodeChild = (node, tag, nextChild) => {
  const children = getNodeChildren(node);
  const index = children.findIndex((c) => c.tag === tag);
  if (index >= 0) children[index] = nextChild;
  else children.push(nextChild);
  setNodeChildren(node, children);
};
const removeNodeChildrenByTag = (node, tag) => {
  setNodeChildren(node, getNodeChildren(node).filter((c) => c.tag !== tag));
};
const parseCountAttr = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
class SignalingBridge {
  #sock;
  #voip = null;
  #originalKeysSet = null;
  #initialized = false;
  #observedTcTokens = /* @__PURE__ */ new Map();
  #pendingTcTokenWaiters = /* @__PURE__ */ new Map();
  #ensuredSignalSessions = /* @__PURE__ */ new Map();
  #remoteDevicePeerByCallId = /* @__PURE__ */ new Map();
  #remoteObfuscatedPeerByCallId = /* @__PURE__ */ new Map();
  #remoteXmppRoutePeerByCallId = /* @__PURE__ */ new Map();
  #incomingCallPeerById = /* @__PURE__ */ new Map();
  #outgoingSignalingQueue = Promise.resolve();
  #incomingSignalingQueue = Promise.resolve();
  constructor(config) {
    this.#sock = config.sock;
  }
  attachEngine = (voip) => {
    this.#voip = voip;
  };
  init = async () => {
    if (this.#initialized) return;
    this.#initialized = true;
    if (this.#sock?.authState?.keys?.set) {
      const rawSet = this.#sock.authState.keys.set;
      this.#originalKeysSet = rawSet;
      const boundSet = rawSet.bind(this.#sock.authState.keys);
      this.#sock.authState.keys.set = async (data) => {
        const result = await boundSet(data);
        for (const [jid, entry] of Object.entries(data?.tctoken ?? {})) {
          if (entry?.token instanceof Uint8Array && entry.token.length > 0) {
            this.#rememberTcToken(jid, entry.token, entry.timestamp);
          }
        }
        return result;
      };
    }
  };
  destroy = () => {
    if (this.#originalKeysSet && this.#sock?.authState?.keys) {
      this.#sock.authState.keys.set = this.#originalKeysSet;
      this.#originalKeysSet = null;
    }
    this.#voip = null;
    this.#initialized = false;
    this.#pendingTcTokenWaiters.clear();
    this.#remoteDevicePeerByCallId.clear();
    this.#remoteObfuscatedPeerByCallId.clear();
    this.#remoteXmppRoutePeerByCallId.clear();
    this.#incomingCallPeerById.clear();
  };
  sendSignaling = (peerJid, callId, xmlPayload) => {
    this.#outgoingSignalingQueue = this.#outgoingSignalingQueue.then(() => this.#doSendSignaling(peerJid, callId, xmlPayload)).catch(() => {
    });
  };
  processIncomingCall = (node, voip, activeCallId) => {
    this.#incomingSignalingQueue = this.#incomingSignalingQueue.then(() => this.#doProcessIncomingCall(node, voip, activeCallId)).catch(() => {
    });
  };
  processIncomingReceipt = (node, voip, activeCallId) => {
    this.#incomingSignalingQueue = this.#incomingSignalingQueue.then(() => this.#doProcessIncomingReceipt(node, voip, activeCallId)).catch(() => {
    });
  };
  requestTcToken = async (jid) => {
    const userJid = this.#toBareJid(jid);
    const cached = await this.#getTcToken(userJid);
    if (cached?.length) return cached;
    try {
      const privacyFn = this.#sock.issuePrivacyTokens ?? this.#sock.getPrivacyTokens;
      if (typeof privacyFn === "function") {
        const response = await privacyFn.call(this.#sock, [userJid]);
        const tokensNode = (0, import_WABinary.getBinaryNodeChild)(response, "tokens") ?? (0, import_WABinary.getBinaryNodeChild)((0, import_WABinary.getBinaryNodeChild)(response, "iq"), "tokens");
        const tokenNodes = tokensNode ? (0, import_WABinary.getAllBinaryNodeChildren)(tokensNode).filter((c) => c.tag === "token") : [];
        for (const tokenNode of tokenNodes) {
          const tokenJid = String(tokenNode.attrs.jid ?? "");
          if ((0, import_WABinary.jidNormalizedUser)(tokenJid) !== (0, import_WABinary.jidNormalizedUser)(userJid)) continue;
          const content = tokenNode.content;
          if (content instanceof Uint8Array && content.length > 0) {
            const token = Buffer.from(content);
            await this.#sock.authState.keys.set({
              tctoken: { [userJid]: { token, timestamp: String(tokenNode.attrs.t ?? "") } }
            });
            return token;
          }
        }
      }
    } catch {
    }
    return this.#getTcToken(userJid);
  };
  ensureTcToken = async (...jids) => {
    const uniqueJids = [
      ...new Set(jids.map((j) => this.#toBareJid(String(j ?? "").trim())).filter(Boolean))
    ];
    for (const jid of uniqueJids) {
      const cached = await this.#getTcToken(jid);
      if (cached?.length) return cached;
    }
    for (const jid of uniqueJids) {
      const fetched = await Promise.race([
        this.requestTcToken(jid),
        new Promise((r) => setTimeout(() => r(void 0), TC_TOKEN_REQUEST_TIMEOUT_MS))
      ]);
      if (fetched?.length) return fetched;
    }
    return void 0;
  };
  discoverPeerDevices = async (peerLidJid) => {
    const devices = await this.#sock.getUSyncDevices([peerLidJid], true, false);
    return this.#normalizeStartCallPeerList(devices.map((d) => d.jid).filter(Boolean));
  };
  ensureSessionsForPeers = async (jids) => {
    const targets = this.#expandSignalSessionTargets(jids);
    if (targets.length) await this.#ensureSignalSessions(targets, true);
  };
  resolveLid = async (pnJid) => {
    if (!pnJid) return void 0;
    if ((0, import_WABinary.isLidUser)(pnJid)) return this.#toBareJid(pnJid);
    const normalizedPn = this.#toBareJid(pnJid);
    const mapped = await this.#sock.signalRepository?.lidMapping?.getLIDForPN?.(normalizedPn);
    if (mapped) return this.#toBareJid(mapped);
    if (typeof this.#sock.executeUSyncQuery === "function") {
      try {
        const usyncQuery = new import_WAUSync.USyncQuery().withLIDProtocol().withContext("background");
        usyncQuery.withUser(new import_WAUSync.USyncUser().withId(normalizedPn));
        const results = await this.#sock.executeUSyncQuery(usyncQuery);
        const found = results?.list?.find((entry) => !!entry?.lid)?.lid;
        if (found) {
          await this.#sock.signalRepository?.lidMapping?.storeLIDPNMappings?.([
            { lid: found, pn: normalizedPn }
          ]);
          return this.#toBareJid(found);
        }
      } catch {
      }
    }
    return void 0;
  };
  resolvePn = async (lidJid) => {
    if (!lidJid) return void 0;
    if (!(0, import_WABinary.isLidUser)(lidJid)) return this.#toBareJid(lidJid);
    const normalizedLid = this.#toBareJid(lidJid);
    const mapped = await this.#sock.signalRepository?.lidMapping?.getPNForLID?.(normalizedLid);
    return mapped ? this.#toBareJid(mapped) : void 0;
  };
  issueTcToken = async (jid) => {
    const userJid = this.#toBareJid(jid);
    const issuedAt = Math.floor(Date.now() / 1e3);
    try {
      if (typeof this.#sock.issuePrivacyTokens === "function") {
        await this.#sock.issuePrivacyTokens([userJid], issuedAt);
        return true;
      }
      await this.#sock.query({
        tag: "iq",
        attrs: {
          to: import_WABinary.S_WHATSAPP_NET,
          type: "set",
          xmlns: "privacy",
          id: this.#sock.generateMessageTag()
        },
        content: [{
          tag: "tokens",
          attrs: {},
          content: [{
            tag: "token",
            attrs: { jid: userJid, t: String(issuedAt), type: "trusted_contact" }
          }]
        }]
      });
      return true;
    } catch {
      return false;
    }
  };
  getRemoteDeviceJid = (callId) => this.#remoteDevicePeerByCallId.get(callId);
  #doSendSignaling = async (peerJid, callId, xmlPayload) => {
    const rawPayload = Buffer.from(xmlPayload);
    let voipNode;
    try {
      voipNode = await (0, import_WABinary.decodeBinaryNode)(Buffer.concat([Buffer.from([0]), rawPayload]));
    } catch {
      voipNode = await (0, import_WABinary.decodeBinaryNode)(rawPayload);
    }
    const signalingTag = String(voipNode.tag);
    const effectivePeerJid = this.#resolveOutboundPeerJid(callId, peerJid);
    if (signalingTag === "offer" && !voipNode.attrs["call-creator"]) {
      const selfLid = this.#sock.authState.creds.me?.lid;
      if (selfLid) voipNode.attrs["call-creator"] = selfLid;
    }
    const destination = (0, import_WABinary.getBinaryNodeChild)(voipNode, "destination");
    if (destination) {
      const destinations = getNodeChildren(destination);
      const destinationJids = destinations.map((n) => String(n.attrs.jid ?? "").trim()).filter(Boolean);
      const sessionTargets = this.#expandSignalSessionTargets(destinationJids);
      if (sessionTargets.length) await this.#ensureSignalSessions(sessionTargets, signalingTag === "offer");
      const rootEnc = (0, import_WABinary.getBinaryNodeChild)(voipNode, "enc");
      const encCount = parseCountAttr(rootEnc?.attrs.count);
      let includeDeviceIdentity = false;
      for (const destNode of destinations) {
        const targetJid = String(destNode.attrs.jid ?? "").trim();
        const destEnc = (0, import_WABinary.getBinaryNodeChild)(destNode, "enc");
        if (!targetJid || !destEnc || !(destEnc.content instanceof Uint8Array)) continue;
        try {
          const encrypted = await this.#encryptCallKey(targetJid, destEnc.content, encCount);
          includeDeviceIdentity = includeDeviceIdentity || encrypted.shouldIncludeDeviceIdentity;
          setNodeChildren(destNode, [encrypted.encNode]);
        } catch {
          for (const d of destinations) removeNodeChildrenByTag(d, "enc");
          break;
        }
      }
      if (includeDeviceIdentity) this.#appendDeviceIdentity(voipNode);
      await this.#sendCallStanza(this.#toBareJid(peerJid), voipNode, signalingTag, effectivePeerJid, peerJid);
      return;
    }
    if (signalingTag === "offer" || signalingTag === "enc_rekey") {
      const enc = (0, import_WABinary.getBinaryNodeChild)(voipNode, "enc");
      if (enc && enc.content instanceof Uint8Array) {
        const targetJid = this.#toCallDeviceJid(effectivePeerJid);
        const encrypted = await this.#encryptCallKey(targetJid, enc.content, parseCountAttr(enc.attrs.count));
        replaceNodeChild(voipNode, "enc", encrypted.encNode);
        if (encrypted.shouldIncludeDeviceIdentity) this.#appendDeviceIdentity(voipNode);
        await this.#sendCallStanza(targetJid, voipNode, signalingTag, effectivePeerJid, peerJid);
        return;
      }
    }
    const routeTo = signalingTag !== "offer" && signalingTag !== "enc_rekey" ? this.#toBareJid(effectivePeerJid) : this.#toCallDeviceJid(effectivePeerJid);
    await this.#sendCallStanza(routeTo, voipNode, signalingTag, effectivePeerJid, peerJid);
  };
  #sendCallStanza = async (routeTo, voipNode, signalingTag, effectivePeerJid, callbackPeerJid) => {
    const stanzaId = this.#sock.generateMessageTag();
    await this.#sock.sendNode({
      tag: "call",
      attrs: { to: routeTo, id: stanzaId },
      content: [voipNode]
    });
    void (async () => {
      try {
        const ackNode = await this.#sock.waitForMessage(stanzaId, ACK_TIMEOUT_MS);
        if (!ackNode || !this.#voip) return;
        const ackPayload = Buffer.from((0, import_WABinary.encodeBinaryNode)(ackNode)).toString("base64");
        const tcToken = await this.ensureTcToken(effectivePeerJid, callbackPeerJid);
        try {
          this.#voip.handleSignalingAck({
            payload: ackPayload,
            ackError: ackNode.attrs?.error ?? "0",
            msgType: ackNode.attrs?.type ?? signalingTag,
            peerJid: effectivePeerJid,
            extraData: tcToken
          });
        } catch {
        }
      } catch {
      }
    })();
  };
  #doProcessIncomingCall = async (node, voip, activeCallId) => {
    const voipChild = (0, import_WABinary.getAllBinaryNodeChildren)(node)[0];
    if (!voipChild) return;
    const incomingCallId = String(voipChild.attrs["call-id"] ?? voipChild.attrs.call_id ?? "");
    const callIdForRouting = incomingCallId || activeCallId;
    if (activeCallId && incomingCallId && incomingCallId !== activeCallId) return;
    const senderDeviceJid = String(voipChild.attrs.participant ?? "") || String(node.attrs.participant ?? "") || String(node.attrs.from ?? "") || String(voipChild.attrs["call-creator"] ?? "");
    const callbackPeerJid = String(node.attrs.from ?? "") || senderDeviceJid;
    const platform = voipChild.attrs.platform ?? node.attrs.platform ?? "";
    const appVersion = voipChild.attrs.version ?? node.attrs.version ?? "";
    const epochId = voipChild.attrs.e ?? node.attrs.e ?? "0";
    const timestamp = voipChild.attrs.t ?? node.attrs.t ?? "0";
    const offline = !!(voipChild.attrs.offline ?? node.attrs.offline);
    let usableNode = voipChild;
    if ((0, import_WABinary.getBinaryNodeChild)(voipChild, "enc")) {
      usableNode = await this.#maybeDecryptEnc(voipChild, senderDeviceJid);
    }
    const b64 = Buffer.from((0, import_WABinary.encodeBinaryNode)(usableNode)).toString("base64");
    const storedPeerJid = callIdForRouting ? this.#incomingCallPeerById.get(callIdForRouting) : void 0;
    let mappedRemoteDeviceJid = callIdForRouting ? this.#remoteDevicePeerByCallId.get(callIdForRouting) : void 0;
    if (callIdForRouting && (callbackPeerJid || senderDeviceJid)) {
      this.#remoteXmppRoutePeerByCallId.set(callIdForRouting, callbackPeerJid || senderDeviceJid);
      const hinted = this.#pickConcreteRouteHint(senderDeviceJid, callbackPeerJid);
      if (hinted && hinted !== mappedRemoteDeviceJid) {
        mappedRemoteDeviceJid = hinted;
        this.#remoteDevicePeerByCallId.set(callIdForRouting, hinted);
      }
    }
    const routedPeerJid = usableNode.tag === "offer" ? this.#preferDeviceRouteJid(senderDeviceJid, callbackPeerJid, storedPeerJid) : this.#preferOrderedRouteJid(mappedRemoteDeviceJid, storedPeerJid, senderDeviceJid, callbackPeerJid);
    if (callIdForRouting && routedPeerJid) {
      this.#incomingCallPeerById.set(callIdForRouting, routedPeerJid);
    }
    const tcToken = await this.ensureTcToken(routedPeerJid, callbackPeerJid);
    switch (usableNode.tag) {
      case "offer":
        voip.handleSignalingOffer({
          payload: b64,
          peerPlatform: Number(platform || 0),
          peerAppVersion: appVersion,
          epochId,
          timestamp,
          isOffline: offline,
          isOfferNotContact: false,
          peerJid: routedPeerJid,
          tcToken
        });
        break;
      case "ack":
        voip.handleSignalingAck({
          payload: b64,
          ackError: usableNode.attrs.error ?? "0",
          msgType: usableNode.attrs.type ?? "",
          peerJid: routedPeerJid,
          extraData: tcToken
        });
        break;
      default:
        voip.handleSignalingMessage({
          payload: b64,
          peerPlatform: platform,
          peerAppVersion: appVersion,
          epochId,
          timestamp,
          isOffline: offline,
          peerJid: routedPeerJid,
          tcToken
        });
        if (callIdForRouting && (usableNode.tag === "terminate" || usableNode.tag === "reject")) {
          this.#incomingCallPeerById.delete(callIdForRouting);
          this.#remoteDevicePeerByCallId.delete(callIdForRouting);
          this.#remoteObfuscatedPeerByCallId.delete(callIdForRouting);
          this.#remoteXmppRoutePeerByCallId.delete(callIdForRouting);
        }
        break;
    }
  };
  #doProcessIncomingReceipt = async (node, voip, activeCallId) => {
    const receiptChild = (0, import_WABinary.getAllBinaryNodeChildren)(node)[0];
    if (!receiptChild) return;
    const incomingCallId = String(receiptChild.attrs["call-id"] ?? receiptChild.attrs.call_id ?? "");
    const callIdForRouting = incomingCallId || activeCallId;
    if (activeCallId && incomingCallId && incomingCallId !== activeCallId) return;
    const callbackPeerJid = String(node.attrs.from ?? receiptChild.attrs["call-creator"] ?? "");
    const storedPeerJid = callIdForRouting ? this.#incomingCallPeerById.get(callIdForRouting) : void 0;
    const routedPeerJid = this.#preferOrderedRouteJid(storedPeerJid, callbackPeerJid);
    if (callIdForRouting && routedPeerJid) this.#incomingCallPeerById.set(callIdForRouting, routedPeerJid);
    const tcToken = await this.ensureTcToken(routedPeerJid, callbackPeerJid);
    voip.handleSignalingReceipt({
      payload: Buffer.from((0, import_WABinary.encodeBinaryNode)(node)).toString("base64"),
      peerJid: routedPeerJid,
      tcToken
    });
  };
  #maybeDecryptEnc = async (voipNode, peerJid) => {
    const enc = (0, import_WABinary.getBinaryNodeChild)(voipNode, "enc");
    if (!enc || !(enc.content instanceof Uint8Array)) return voipNode;
    const type = enc.attrs.type;
    if (type !== "pkmsg" && type !== "msg") return voipNode;
    const candidates = [.../* @__PURE__ */ new Set([peerJid, this.#toCallDeviceJid(peerJid)])].filter(Boolean);
    let lastErr;
    for (const jid of candidates) {
      try {
        const decrypted = await this.#sock.signalRepository.decryptMessage({
          jid,
          type,
          ciphertext: enc.content
        });
        const parsed = import_WAProto.proto.Message.decode((0, import_generics.unpadRandomMax16)(decrypted));
        const callKey = parsed.call?.callKey;
        if (!callKey || callKey.length === 0) {
          throw new Error("decrypted signaling has no call.callKey");
        }
        return {
          ...voipNode,
          content: getNodeChildren(voipNode).map(
            (child) => child === enc ? { ...enc, content: callKey } : child
          )
        };
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr;
  };
  #encryptCallKey = async (targetJid, rawCallKey, count) => {
    const primaryDeviceJid = this.#toPrimaryDeviceJid(targetJid);
    const sessionTargets = primaryDeviceJid && primaryDeviceJid !== targetJid ? [primaryDeviceJid, targetJid] : [targetJid];
    await this.#ensureSignalSessions(sessionTargets, false);
    const { type, ciphertext } = await this.#sock.signalRepository.encryptMessage({
      jid: targetJid,
      data: (0, import_generics.encodeWAMessage)({ call: { callKey: Buffer.from(rawCallKey) } })
    });
    return {
      encNode: {
        tag: "enc",
        attrs: { v: "2", type, count: String(count) },
        content: Buffer.from(ciphertext)
      },
      shouldIncludeDeviceIdentity: type === "pkmsg"
    };
  };
  #ensureSignalSessions = async (jids, refresh) => {
    const missing = [];
    for (const jid of [...new Set(jids.filter(Boolean))]) {
      const signalId = this.#sock.signalRepository.jidToSignalProtocolAddress(jid);
      const cachedAt = this.#ensuredSignalSessions.get(signalId);
      if (!refresh && cachedAt && Date.now() - cachedAt < SESSION_CACHE_TTL_MS) continue;
      if (!refresh) {
        const validation = await this.#sock.signalRepository.validateSession(jid);
        if (validation.exists) {
          this.#ensuredSignalSessions.set(signalId, Date.now());
          continue;
        }
      }
      missing.push(jid);
    }
    if (!missing.length) return;
    const sessionNode = await this.#sock.query({
      tag: "iq",
      attrs: { xmlns: "encrypt", type: "get", to: import_WABinary.S_WHATSAPP_NET },
      content: [{
        tag: "key",
        attrs: {},
        content: missing.map((jid) => ({ tag: "user", attrs: { jid } }))
      }]
    });
    await (0, import_signal.parseAndInjectE2ESessions)(sessionNode, this.#sock.signalRepository);
    for (const jid of missing) {
      this.#ensuredSignalSessions.set(
        this.#sock.signalRepository.jidToSignalProtocolAddress(jid),
        Date.now()
      );
    }
  };
  #appendDeviceIdentity = (voipNode) => {
    if ((0, import_WABinary.getBinaryNodeChild)(voipNode, "device-identity")) return;
    const account = this.#sock.authState.creds.account;
    if (!account) return;
    const children = getNodeChildren(voipNode);
    children.push({
      tag: "device-identity",
      attrs: {},
      content: (0, import_validate_connection.encodeSignedDeviceIdentity)(account, true)
    });
    setNodeChildren(voipNode, children);
  };
  #toBareJid = (jid) => {
    const decoded = (0, import_WABinary.jidDecode)(jid);
    if (!decoded?.user) return jid;
    const server = jid.endsWith("@lid") ? "lid" : "s.whatsapp.net";
    return (0, import_WABinary.jidEncode)(decoded.user, server);
  };
  #toCallDeviceJid = (jid) => {
    const decoded = (0, import_WABinary.jidDecode)(jid);
    if (!decoded?.user) return jid;
    const server = jid.endsWith("@lid") ? "lid" : "s.whatsapp.net";
    if (decoded.device == null) return (0, import_WABinary.jidEncode)(decoded.user, server);
    return `${decoded.user}:${decoded.device}@${server}`;
  };
  #toPrimaryDeviceJid = (jid) => {
    const decoded = (0, import_WABinary.jidDecode)(jid);
    if (!decoded?.user) return void 0;
    const device = decoded.device;
    if (device == null || device === 0) return void 0;
    const server = jid.endsWith("@lid") ? "lid" : "s.whatsapp.net";
    return (0, import_WABinary.jidEncode)(decoded.user, server);
  };
  #hasConcreteDevice = (jid) => {
    const decoded = (0, import_WABinary.jidDecode)(jid);
    return !!decoded?.user && decoded.device != null;
  };
  #preferDeviceRouteJid = (...candidates) => {
    for (const c of candidates) {
      const jid = String(c ?? "").trim();
      if (jid && this.#hasConcreteDevice(jid)) return jid;
    }
    for (const c of candidates) {
      const jid = String(c ?? "").trim();
      if (jid) return this.#toCallDeviceJid(jid);
    }
    return "";
  };
  #preferOrderedRouteJid = (...candidates) => {
    for (const c of candidates) {
      const jid = String(c ?? "").trim();
      if (jid) return this.#toCallDeviceJid(jid);
    }
    return "";
  };
  #pickConcreteRouteHint = (...candidates) => {
    for (const c of candidates) {
      const jid = String(c ?? "").trim();
      if (jid && this.#hasConcreteDevice(jid)) return jid;
    }
    return "";
  };
  #resolveOutboundPeerJid = (callId, wasmPeerJid) => {
    const peerJid = String(wasmPeerJid ?? "").trim();
    if (!peerJid || !callId) return peerJid;
    return this.#remoteDevicePeerByCallId.get(callId) ?? peerJid;
  };
  #expandSignalSessionTargets = (jids) => [...new Set(jids.flatMap((jid) => {
    const primary = this.#toPrimaryDeviceJid(jid);
    return primary && primary !== jid ? [primary, jid] : [jid];
  }))];
  #normalizeStartCallPeerList = (jids) => {
    const result = /* @__PURE__ */ new Set();
    for (const jid of jids) {
      const decoded = (0, import_WABinary.jidDecode)(jid);
      if (!decoded?.user) {
        result.add(jid);
        continue;
      }
      const server = jid.endsWith("@lid") ? "lid" : "s.whatsapp.net";
      result.add((0, import_WABinary.jidEncode)(decoded.user, server));
      if (decoded.device != null) {
        result.add(`${decoded.user}:${decoded.device}@${server}`);
      }
    }
    return [...result].slice(0, 5);
  };
  #rememberTcToken = (jid, token, timestamp = "") => {
    const bareJid = this.#toBareJid(jid);
    if (!token.length) return;
    this.#observedTcTokens.set(bareJid, { token: Buffer.from(token), timestamp });
    const waiters = this.#pendingTcTokenWaiters.get(bareJid);
    if (waiters?.length) {
      this.#pendingTcTokenWaiters.delete(bareJid);
      for (const w of waiters) w(Buffer.from(token));
    }
  };
  #getTcToken = async (jid) => {
    const userJid = this.#toBareJid(jid);
    const observed = this.#observedTcTokens.get(userJid)?.token;
    if (observed?.length) return Buffer.from(observed);
    try {
      const data = await this.#sock.authState.keys.get("tctoken", [userJid]);
      const token = data?.[userJid]?.token;
      if (token && token.length > 0) {
        this.#rememberTcToken(userJid, token, data[userJid]?.timestamp);
        return token;
      }
    } catch {
    }
    return void 0;
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SignalingBridge
});
