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
var compat_exports = {};
__export(compat_exports, {
  adaptSocket: () => adaptSocket
});
module.exports = __toCommonJS(compat_exports);
var import_jid_utils = require("../WABinary/jid-utils.js");
var import_generics = require("../Utils/generics.js");
function adaptSocket(sock) {
  if (!sock?.ws || !sock?.ev || !sock?.authState) {
    throw new TypeError("createCallManager: argumen harus socket hasil makeWASocket()");
  }
  const host = Object.create(sock);
  const define = (name, value) => {
    if (typeof sock[name] === "undefined") {
      Object.defineProperty(host, name, { value, configurable: true, enumerable: false, writable: true });
    }
  };
  define("getStatus", () => sock.ws.isOpen ? "open" : "close");
  define("serverProps", { lidTrustedTokenIssueToLid: false, privacyTokenOn1to1: false, profilePicPrivacyToken: false });
  define("issuePrivacyTokens", async (jids, timestamp) => {
    const t = (timestamp ?? (0, import_generics.unixTimestampSeconds)()).toString();
    return sock.query({
      tag: "iq",
      attrs: { to: import_jid_utils.S_WHATSAPP_NET, type: "set", xmlns: "privacy" },
      content: [
        {
          tag: "tokens",
          attrs: {},
          content: jids.map((jid) => ({
            tag: "token",
            attrs: { jid: (0, import_jid_utils.jidNormalizedUser)(jid), t, type: "trusted_contact" }
          }))
        }
      ]
    });
  });
  return host;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  adaptSocket
});
