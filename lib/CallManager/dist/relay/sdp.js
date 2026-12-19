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
var sdp_exports = {};
__export(sdp_exports, {
  buildRelayAnswerSdp: () => buildRelayAnswerSdp
});
module.exports = __toCommonJS(sdp_exports);
const RELAY_FINGERPRINT = "F9:CA:0C:98:A3:CC:71:D6:42:CE:5A:E2:53:D2:15:20:D3:1B:BA:D8:57:A4:F0:AF:BE:0B:FB:F3:6B:0C:A0:68";
function buildRelayAnswerSdp(offer, { ip, port, iceUfrag, icePwd }) {
  if (!/^[\da-f:.]+$/i.test(ip) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Invalid relay address");
  }
  if (!/^\S+$/.test(iceUfrag) || !/^\S+$/.test(icePwd)) {
    throw new Error("Invalid relay ICE credentials");
  }
  return offer.trimEnd().split(/\r?\n/).filter((line) => !/^a=(?:candidate:|end-of-candidates$|ice-options:)/.test(line)).map((line) => {
    if (line === "a=setup:actpass")
      return "a=setup:passive";
    if (line.startsWith("a=ice-ufrag:"))
      return `a=ice-ufrag:${iceUfrag}`;
    if (line.startsWith("a=ice-pwd:"))
      return `a=ice-pwd:${icePwd}`;
    if (line.startsWith("a=fingerprint:"))
      return `a=fingerprint:sha-256 ${RELAY_FINGERPRINT}`;
    if (line.startsWith("a=max-message-size:"))
      return "a=max-message-size:1500";
    return line;
  }).concat(`a=candidate:2 1 udp 2122262783 ${ip} ${port} typ host generation 0 network-cost 5`, "a=end-of-candidates", "").join("\r\n");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildRelayAnswerSdp
});
