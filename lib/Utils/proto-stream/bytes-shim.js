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
var bytes_shim_exports = {};
__export(bytes_shim_exports, {
  EMPTY_BYTES: () => EMPTY_BYTES,
  toChunkBytes: () => toChunkBytes
});
module.exports = __toCommonJS(bytes_shim_exports);
const EMPTY_BYTES = Object.freeze(new Uint8Array(0));
const TEXT_ENCODER = new TextEncoder();
function toChunkBytes(chunk) {
  if (typeof chunk === "string")
    return TEXT_ENCODER.encode(chunk);
  if (chunk instanceof Uint8Array)
    return chunk;
  if (chunk instanceof ArrayBuffer)
    return new Uint8Array(chunk);
  if (ArrayBuffer.isView(chunk))
    return new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength);
  throw new Error(`unsupported stream chunk type: ${typeof chunk}`);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  EMPTY_BYTES,
  toChunkBytes
});
