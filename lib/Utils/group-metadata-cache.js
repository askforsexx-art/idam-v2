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
var group_metadata_cache_exports = {};
__export(group_metadata_cache_exports, {
  GROUP_ADDRESSING_MODES: () => GROUP_ADDRESSING_MODES,
  describeUnusableGroupMetadata: () => describeUnusableGroupMetadata,
  isUsableGroupMetadata: () => isUsableGroupMetadata
});
module.exports = __toCommonJS(group_metadata_cache_exports);
const GROUP_ADDRESSING_MODES = Object.freeze(["pn", "lid"]);
const isUsableGroupMetadata = (metadata) => {
  if (!metadata || typeof metadata !== "object") {
    return false;
  }
  if (!Array.isArray(metadata.participants)) {
    return false;
  }
  return GROUP_ADDRESSING_MODES.includes(metadata.addressingMode);
};
const describeUnusableGroupMetadata = (metadata) => {
  if (!metadata || typeof metadata !== "object") {
    return "nothing cached";
  }
  if (!Array.isArray(metadata.participants)) {
    return "no participants";
  }
  if (metadata.addressingMode === void 0 || metadata.addressingMode === null) {
    return "no addressingMode";
  }
  return `addressingMode ${JSON.stringify(metadata.addressingMode)} is not pn or lid`;
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  GROUP_ADDRESSING_MODES,
  describeUnusableGroupMetadata,
  isUsableGroupMetadata
});
