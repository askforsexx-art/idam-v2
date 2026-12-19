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
var restriction_utils_exports = {};
__export(restriction_utils_exports, {
  RESTRICTION_ERROR_CODES: () => RESTRICTION_ERROR_CODES,
  getRestrictionFromAckAttrs: () => getRestrictionFromAckAttrs,
  getRestrictionFromBoomError: () => getRestrictionFromBoomError,
  isRestrictionErrorCode: () => isRestrictionErrorCode
});
module.exports = __toCommonJS(restriction_utils_exports);
const RESTRICTION_ERROR_CODES = {
  463: "reachout_timelock",
  471: "new_chat_limit"
};
function getRestrictionFromAckAttrs(attrs) {
  if (!attrs?.error) {
    return null;
  }
  const code = +attrs.error;
  const type = RESTRICTION_ERROR_CODES[code];
  if (!type) {
    return null;
  }
  return {
    type,
    code,
    jid: attrs.from,
    messageId: attrs.id,
    raw: attrs
  };
}
function getRestrictionFromBoomError(err) {
  const code = err?.data ?? err?.output?.payload?.data;
  if (typeof code !== "number") {
    return null;
  }
  const type = RESTRICTION_ERROR_CODES[code];
  if (!type) {
    return null;
  }
  return {
    type,
    code,
    message: err?.message,
    raw: err
  };
}
function isRestrictionErrorCode(code) {
  return Object.prototype.hasOwnProperty.call(RESTRICTION_ERROR_CODES, code);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  RESTRICTION_ERROR_CODES,
  getRestrictionFromAckAttrs,
  getRestrictionFromBoomError,
  isRestrictionErrorCode
});
