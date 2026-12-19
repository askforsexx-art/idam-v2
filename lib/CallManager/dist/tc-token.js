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
var tc_token_exports = {};
__export(tc_token_exports, {
  isRegularUser: () => isRegularUser,
  issueTcTokenIfNeeded: () => issueTcTokenIfNeeded,
  readTcToken: () => readTcToken
});
module.exports = __toCommonJS(tc_token_exports);
var import_tc_utils = require("./tc-utils.js");
var import_WABinary = require("../../WABinary/index.js");
var import_generics = require("../../Utils/generics.js");
const inFlightIssuances = /* @__PURE__ */ new WeakMap();
const BOT_PHONE_REGEX = /^1313555\d{4}$|^131655500\d{2}$/;
function isRegularUser(jid) {
  if (!jid)
    return false;
  const user = jid.split("@")[0] ?? "";
  if (user === "0")
    return false;
  if (BOT_PHONE_REGEX.test(user))
    return false;
  if ((0, import_WABinary.isJidMetaAI)(jid))
    return false;
  return !!((0, import_WABinary.isPnUser)(jid) || (0, import_WABinary.isLidUser)(jid) || (0, import_WABinary.isHostedPnUser)(jid) || (0, import_WABinary.isHostedLidUser)(jid) || jid.endsWith("@c.us"));
}
async function readTcToken(sock, jid, logger) {
  try {
    const { lidMapping } = sock.signalRepository;
    const storageJid = await (0, import_tc_utils.resolveTcTokenJid)((0, import_WABinary.jidNormalizedUser)(jid), lidMapping.getLIDForPN.bind(lidMapping));
    const { [storageJid]: entry } = await sock.authState.keys.get("tctoken", [storageJid]);
    if (entry?.token?.length && !(0, import_tc_utils.isTcTokenExpired)(entry.timestamp)) {
      return entry.token;
    }
  } catch (err) {
    logger?.debug({ err, jid }, "failed to read tctoken");
  }
}
async function issueTcTokenIfNeeded(sock, jid, logger) {
  try {
    const userJid = (0, import_WABinary.jidNormalizedUser)(jid);
    if (!isRegularUser(userJid))
      return;
    const { keys } = sock.authState;
    const { lidMapping } = sock.signalRepository;
    const getLIDForPN = lidMapping.getLIDForPN.bind(lidMapping);
    const storageJid = await (0, import_tc_utils.resolveTcTokenJid)(userJid, getLIDForPN);
    let inFlight = inFlightIssuances.get(keys);
    if (!inFlight) {
      inFlight = /* @__PURE__ */ new Set();
      inFlightIssuances.set(keys, inFlight);
    }
    if (inFlight.has(storageJid))
      return;
    inFlight.add(storageJid);
    try {
      const { [storageJid]: entry } = await keys.get("tctoken", [storageJid]);
      if (!(0, import_tc_utils.shouldSendNewTcToken)(entry?.senderTimestamp))
        return;
      const issueTimestamp = (0, import_generics.unixTimestampSeconds)();
      const issueJid = await (0, import_tc_utils.resolveIssuanceJid)(userJid, sock.serverProps.lidTrustedTokenIssueToLid, getLIDForPN, lidMapping.getPNForLID.bind(lidMapping));
      const result = await sock.issuePrivacyTokens([issueJid], issueTimestamp);
      await (0, import_tc_utils.storeTcTokensFromIqResult)({ result, fallbackJid: storageJid, keys, getLIDForPN });
      const currentData = await keys.get("tctoken", [storageJid]);
      const currentEntry = currentData[storageJid];
      const indexWrite = await (0, import_tc_utils.buildMergedTcTokenIndexWrite)(keys, [storageJid]);
      await keys.set({
        tctoken: {
          [storageJid]: {
            token: Buffer.alloc(0),
            ...currentEntry,
            senderTimestamp: issueTimestamp
          },
          ...indexWrite
        }
      });
    } finally {
      inFlight.delete(storageJid);
    }
  } catch (err) {
    logger?.debug({ err, jid }, "failed to issue tctoken");
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  isRegularUser,
  issueTcTokenIfNeeded,
  readTcToken
});
