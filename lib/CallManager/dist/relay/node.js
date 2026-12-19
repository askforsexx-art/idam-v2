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
var node_exports = {};
__export(node_exports, {
  createNodeDatachannelDialer: () => createNodeDatachannelDialer
});
module.exports = __toCommonJS(node_exports);
var import_node_buffer = require("node:buffer");
var import_connection = require("./connection.js");
var import_sdp = require("./sdp.js");
const SHED_ALL_BYTES = 12e4;
function createNodeDatachannelDialer(options = {}) {
  return (endpoint, events) => {
    let peer;
    return (0, import_connection.openRelay)(events, options, async (connection) => {
      let native;
      try {
        const packageName = "node-datachannel";
        native = await import(packageName);
      } catch {
        connection.fail("Could not load node-datachannel. Install it to use the Node relay dialer.");
        return;
      }
      if (connection.closed)
        return;
      const pc = new native.PeerConnection("baileys-voip-relay", { iceServers: [], disableAutoNegotiation: true });
      peer = pc;
      pc.onStateChange((state) => {
        if (state === "failed")
          connection.fail("Relay peer connection failed");
        if (state === "closed")
          connection.close();
      });
      pc.onIceStateChange((state) => {
        if (state === "failed")
          connection.fail("Relay ICE connection failed");
      });
      const channel = pc.createDataChannel(import_connection.RELAY_CHANNEL_LABEL, { ...import_connection.RELAY_CHANNEL_OPTIONS, unordered: true });
      const stats = { sentPackets: 0, sentBytes: 0, shedAll: 0, maxBacklog: 0 };
      let report;
      channel.onOpen(() => {
        if (options.onSendStats) {
          const onSendStats = options.onSendStats;
          report = setInterval(() => {
            onSendStats({ ...stats });
            Object.assign(stats, { sentPackets: 0, sentBytes: 0, shedAll: 0, maxBacklog: 0 });
          }, 5e3);
          report.unref?.();
        }
        connection.open((packet) => {
          if (!channel.isOpen())
            return;
          const backlog = channel.bufferedAmount();
          if (backlog > stats.maxBacklog)
            stats.maxBacklog = backlog;
          if (backlog > SHED_ALL_BYTES)
            return void stats.shedAll++;
          stats.sentPackets++;
          stats.sentBytes += packet.byteLength;
          try {
            channel.sendMessageBinary(import_node_buffer.Buffer.from(packet.buffer, packet.byteOffset, packet.byteLength));
          } catch (error) {
            if (channel.isOpen())
              throw error;
          }
        }, () => channel.bufferedAmount());
      });
      channel.onClosed(() => {
        clearInterval(report);
        connection.close();
      });
      channel.onError(() => connection.fail("Relay data channel failed"));
      channel.onMessage((message) => {
        if (typeof message !== "string") {
          connection.packet(message instanceof ArrayBuffer ? new Uint8Array(message) : message);
        }
      });
      pc.onLocalDescription((sdp) => {
        if (connection.closed)
          return;
        try {
          pc.setRemoteDescription((0, import_sdp.buildRelayAnswerSdp)(sdp, endpoint), "answer");
        } catch {
          connection.fail("Could not negotiate the relay connection");
        }
      });
      pc.setLocalDescription("offer");
    }, () => peer?.close());
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createNodeDatachannelDialer
});
