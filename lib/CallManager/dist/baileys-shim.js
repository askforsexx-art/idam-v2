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
var baileys_shim_exports = {};
__export(baileys_shim_exports, {
  DEF_TAG_PREFIX: () => import_Defaults.DEF_TAG_PREFIX,
  assertMeId: () => assertMeId,
  decodeBinaryNode: () => import_decode.decodeBinaryNode,
  encodeBinaryNode: () => import_encode.encodeBinaryNode,
  encodeSignedDeviceIdentity: () => import_validate_connection.encodeSignedDeviceIdentity,
  isHostedLidUser: () => import_jid_utils.isHostedLidUser,
  isHostedPnUser: () => import_jid_utils.isHostedPnUser,
  isLidUser: () => import_jid_utils.isLidUser,
  isPnUser: () => import_jid_utils.isPnUser,
  issueTcTokenIfNeeded: () => import_tc_token.issueTcTokenIfNeeded,
  jidDecode: () => import_jid_utils.jidDecode,
  jidEncode: () => import_jid_utils.jidEncode,
  jidNormalizedUser: () => import_jid_utils.jidNormalizedUser,
  readTcToken: () => import_tc_token.readTcToken,
  transferDevice: () => import_jid_utils.transferDevice
});
module.exports = __toCommonJS(baileys_shim_exports);
var import_boom = require("@hapi/boom");
var import_Defaults = require("../../Defaults/index.js");
var import_validate_connection = require("../../Utils/validate-connection.js");
var import_tc_token = require("./tc-token.js");
var import_decode = require("../../WABinary/decode.js");
var import_encode = require("../../WABinary/encode.js");
var import_jid_utils = require("../../WABinary/jid-utils.js");
const assertMeId = (creds) => {
  const id = creds?.me?.id;
  if (!id) {
    throw new import_boom.Boom("Cannot proceed: socket is not authenticated yet (creds.me.id is missing)", { statusCode: 401 });
  }
  return id;
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEF_TAG_PREFIX,
  assertMeId,
  decodeBinaryNode,
  encodeBinaryNode,
  encodeSignedDeviceIdentity,
  isHostedLidUser,
  isHostedPnUser,
  isLidUser,
  isPnUser,
  issueTcTokenIfNeeded,
  jidDecode,
  jidEncode,
  jidNormalizedUser,
  readTcToken,
  transferDevice
});
