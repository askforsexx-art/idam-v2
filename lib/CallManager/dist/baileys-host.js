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
var baileys_host_exports = {};
__export(baileys_host_exports, {
  createVoipHost: () => createVoipHost,
  tapCallStanzas: () => tapCallStanzas
});
module.exports = __toCommonJS(baileys_host_exports);
var import_node_buffer = require("node:buffer");
var import_baileys_shim = require("./baileys-shim.js");
function createVoipHost(sock, dialRelay) {
  const { authState, signalRepository, ws } = sock;
  const { lidMapping } = signalRepository;
  const userDevices = async (users) => {
    if (!users.length)
      return [];
    const devices = await sock.getUSyncDevices(users.map((user) => (0, import_baileys_shim.jidNormalizedUser)(user)), true, false);
    return [
      ...new Set(devices.map(({ jid }) => jid).filter((jid) => !(0, import_baileys_shim.isHostedPnUser)(jid) && !(0, import_baileys_shim.isHostedLidUser)(jid) && (0, import_baileys_shim.jidDecode)(jid)?.device !== 99))
    ];
  };
  const encryptForDevices = async (devices, plaintext, policy = "skipUnverifiablePrekeys") => {
    const requireAll = policy === "requireAll";
    (0, import_baileys_shim.assertMeId)(authState.creds);
    const ringDevices = [...new Set(devices)];
    if (!ringDevices.length)
      throw new Error("No devices to key");
    await sock.assertSessions(ringDevices);
    const account = authState.creds.account;
    const deviceKeys = [];
    let requiresIdentity = false;
    for (const jid of ringDevices) {
      try {
        const { type, ciphertext } = await signalRepository.encryptMessage({ jid, data: plaintext });
        if (type === "pkmsg") {
          requiresIdentity = true;
          if (!account)
            throw new Error("Missing call device identity");
        }
        deviceKeys.push({ jid, type, ciphertext });
      } catch (err) {
        if (requireAll)
          throw err;
        sock.onUnexpectedError(err instanceof Error ? err : new Error(String(err)), "encrypting a call key");
      }
    }
    if (!deviceKeys.length) {
      throw new Error(requiresIdentity && !account ? "Missing call device identity" : "No devices could be keyed");
    }
    return {
      deviceKeys,
      ringDevices,
      ...requiresIdentity && account ? { deviceIdentity: (0, import_baileys_shim.encodeSignedDeviceIdentity)(account, true) } : {}
    };
  };
  return {
    ownLid: () => authState.creds.me?.lid,
    ownPn: () => authState.creds.me?.id,
    isConnected: () => sock.getStatus() === "open" && ws.isOpen,
    generateRequestId: () => sock.generateMessageTag(),
    async namespaceAlias(jid) {
      if ((0, import_baileys_shim.isHostedLidUser)(jid)) {
        const lid2 = (0, import_baileys_shim.jidDecode)(jid);
        const pn2 = lid2 && await lidMapping.getPNForLID((0, import_baileys_shim.jidEncode)(lid2.user, "lid"));
        const user = (0, import_baileys_shim.jidDecode)(pn2 || void 0)?.user;
        return user ? (0, import_baileys_shim.transferDevice)(jid, (0, import_baileys_shim.jidEncode)(user, "hosted")) : void 0;
      }
      if ((0, import_baileys_shim.isLidUser)(jid)) {
        return await lidMapping.getPNForLID(jid) ?? void 0;
      }
      const pn = (0, import_baileys_shim.isHostedPnUser)(jid) ? jid : (0, import_baileys_shim.jidNormalizedUser)(jid);
      const lid = await lidMapping.getLIDForPN(pn);
      return lid ? (0, import_baileys_shim.transferDevice)(jid, lid) : void 0;
    },
    async learnIdentity(lid, pn, _offline, hasUsername) {
      if (hasUsername)
        return;
      const lidAddress = (0, import_baileys_shim.jidDecode)(lid);
      const pnAddress = (0, import_baileys_shim.jidDecode)(pn);
      if (!lidAddress?.user || !pnAddress?.user || !(0, import_baileys_shim.isLidUser)(lid) && !(0, import_baileys_shim.isHostedLidUser)(lid) || !(0, import_baileys_shim.isPnUser)((0, import_baileys_shim.jidNormalizedUser)(pn)) && !(0, import_baileys_shim.isHostedPnUser)(pn)) {
        return;
      }
      const lidUser = (0, import_baileys_shim.jidEncode)(lidAddress.user, "lid");
      const pnUser = (0, import_baileys_shim.jidEncode)(pnAddress.user, "s.whatsapp.net");
      await lidMapping.storeLIDPNMappings([{ lid: lidUser, pn: pnUser }]);
      await signalRepository.migrateSession((0, import_baileys_shim.transferDevice)(pn, (0, import_baileys_shim.isHostedPnUser)(pn) ? pn : pnUser), lidUser);
    },
    async resolvePeer(jid) {
      const user = (0, import_baileys_shim.jidNormalizedUser)(jid);
      if ((0, import_baileys_shim.isLidUser)(user))
        return user;
      if (!(0, import_baileys_shim.isPnUser)(user))
        throw new Error("Expected a PN or LID call peer");
      let lid = await lidMapping.getLIDForPN(user);
      if (!lid) {
        await sock.getUSyncDevices([user], false, false);
        lid = await lidMapping.getLIDForPN(user);
      }
      if (!lid)
        throw new Error("No known LID for the call peer");
      return (0, import_baileys_shim.jidNormalizedUser)(lid);
    },
    async prepareKeys(peer, plaintext) {
      const ringDevices = await userDevices([peer]);
      if (!ringDevices.length)
        throw new Error("No callable devices for the peer");
      return encryptForDevices(ringDevices, plaintext);
    },
    userDevices,
    async groupParticipants(group) {
      const { participants } = await sock.groupMetadata(group);
      return [...new Set(participants.map(({ id }) => (0, import_baileys_shim.jidNormalizedUser)(id)))];
    },
    encryptForDevices,
    decrypt: (jid, type, ciphertext) => signalRepository.decryptMessage({ jid, type, ciphertext }),
    readToken: (jid) => (0, import_baileys_shim.readTcToken)(sock, jid),
    issueToken: (jid) => (0, import_baileys_shim.issueTcTokenIfNeeded)(sock, jid),
    async sendNode(bytes) {
      await sock.sendNode(await (0, import_baileys_shim.decodeBinaryNode)(import_node_buffer.Buffer.from(bytes)));
    },
    watchAck(id) {
      const event = import_baileys_shim.DEF_TAG_PREFIX + id;
      if (ws.listenerCount(event))
        throw new Error("Duplicate call request ID");
      let fail;
      const promise = new Promise((resolve, reject) => {
        const cleanup = () => {
          ws.off(event, onResponse);
          sock.ev.off("connection.update", onConnectionUpdate);
        };
        const onResponse = (node) => {
          if (node.tag !== "ack" && node.tag !== "receipt" && node.tag !== "iq")
            return;
          try {
            const encoded = (0, import_baileys_shim.encodeBinaryNode)(node);
            cleanup();
            resolve(encoded);
          } catch (err) {
            cleanup();
            reject(err);
          }
        };
        const onConnectionUpdate = ({ connection, lastDisconnect }) => {
          if (connection === "close")
            fail(lastDisconnect?.error ?? new Error("Socket disconnected"));
        };
        fail = (error) => {
          cleanup();
          reject(error);
        };
        ws.on(event, onResponse);
        sock.ev.on("connection.update", onConnectionUpdate);
      });
      void promise.catch(() => {
      });
      return { promise, cancel: () => fail(new Error("Call ack cancelled")) };
    },
    dialRelay
  };
}
const installedHandlers = /* @__PURE__ */ new WeakMap();
function tapCallStanzas(sock, onNode) {
  const report = (err) => sock.onUnexpectedError(err instanceof Error ? err : new Error(String(err)), "forwarding a call stanza");
  const hookable = sock;
  if (hookable.setCallStanzaHandler) {
    const handler = async (node) => {
      try {
        return { ack: await onNode((0, import_baileys_shim.encodeBinaryNode)(node)) === "handled" ? "handled" : "baileys" };
      } catch (err) {
        report(err);
        return { ack: "baileys" };
      }
    };
    hookable.setCallStanzaHandler(handler);
    installedHandlers.set(sock, handler);
    return () => {
      if (installedHandlers.get(sock) !== handler)
        return;
      installedHandlers.delete(sock);
      hookable.setCallStanzaHandler?.(void 0);
    };
  }
  const listener = (node) => {
    try {
      const result = onNode((0, import_baileys_shim.encodeBinaryNode)(node));
      if (result instanceof Promise)
        result.catch(report);
    } catch (err) {
      report(err);
    }
  };
  sock.ws.on("CB:call", listener);
  return () => sock.ws.off("CB:call", listener);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createVoipHost,
  tapCallStanzas
});
