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
var browser_exports = {};
__export(browser_exports, {
  createBrowserDatachannelDialer: () => createBrowserDatachannelDialer
});
module.exports = __toCommonJS(browser_exports);
var import_connection = require("./connection.js");
var import_sdp = require("./sdp.js");
function createBrowserDatachannelDialer(options = {}) {
  return (endpoint, events) => {
    let peer;
    return (0, import_connection.openRelay)(events, options, async (connection) => {
      if (typeof RTCPeerConnection === "undefined") {
        connection.fail("RTCPeerConnection is unavailable in this environment");
        return;
      }
      const pc = new RTCPeerConnection();
      peer = pc;
      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "failed")
          connection.fail("Relay peer connection failed");
        if (pc.connectionState === "closed")
          connection.close();
      };
      pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === "failed")
          connection.fail("Relay ICE connection failed");
      };
      const channel = pc.createDataChannel(import_connection.RELAY_CHANNEL_LABEL, { ...import_connection.RELAY_CHANNEL_OPTIONS, ordered: false });
      channel.binaryType = "arraybuffer";
      channel.onopen = () => {
        connection.open((packet) => {
          if (channel.readyState !== "open")
            return;
          const bytes = packet.buffer instanceof ArrayBuffer ? new Uint8Array(packet.buffer, packet.byteOffset, packet.byteLength) : Uint8Array.from(packet);
          try {
            channel.send(bytes);
          } catch (error) {
            if (channel.readyState === "open")
              throw error;
          }
        }, () => channel.bufferedAmount);
      };
      channel.onclose = connection.close;
      channel.onerror = () => connection.fail("Relay data channel failed");
      channel.onmessage = ({ data }) => {
        if (data instanceof ArrayBuffer)
          connection.packet(new Uint8Array(data));
      };
      const offer = await pc.createOffer();
      if (connection.closed)
        return;
      if (!offer.sdp)
        throw new Error("Missing relay offer SDP");
      await pc.setLocalDescription(offer);
      if (connection.closed)
        return;
      await pc.setRemoteDescription({ type: "answer", sdp: (0, import_sdp.buildRelayAnswerSdp)(offer.sdp, endpoint) });
    }, () => peer?.close());
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createBrowserDatachannelDialer
});
