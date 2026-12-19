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
var native_backend_exports = {};
__export(native_backend_exports, {
  resolveNativeCryptoBackend: () => resolveNativeCryptoBackend
});
module.exports = __toCommonJS(native_backend_exports);
var import_node_fs = require("node:fs");
var import_node_module = require("node:module");
const WASM_MODULE = "@zapo-js/native/wasm/pkg/zapo_native_wasm.js";
const WASM_BINARY = "@zapo-js/native/wasm/pkg/zapo_native_wasm_bg.wasm";
const isAbsence = (error) => {
  const code = error?.code;
  const message = String(error?.message ?? "");
  return code === "MODULE_NOT_FOUND" || code === "ERR_MODULE_NOT_FOUND" || message.includes("Cannot find native binding");
};
const warn = (backend, error) => process.emitWarning("failed to load native crypto accelerator, falling back", {
  code: "ZAPO_NATIVE_LOAD_FAILED",
  detail: `${backend}: ${error?.message ?? error}`
});
const loadWasm = () => {
  const mod = require(WASM_MODULE);
  mod.initSync({ module: (0, import_node_fs.readFileSync)(require.resolve(WASM_BINARY)) });
  return mod;
};
let cached;
const resolveNativeCryptoBackend = () => {
  if (cached !== void 0)
    return cached;
  const backend = (process.env.ZAPO_NATIVE_BACKEND ?? "auto").toLowerCase();
  cached = null;
  if (backend === "js" || backend === "none")
    return cached;
  if (backend === "napi" || backend === "auto") {
    try {
      cached = require("@zapo-js/native");
    } catch (e) {
      if (!isAbsence(e)) warn("napi", e);
    }
  }
  if (cached === null && (backend === "wasm" || backend === "auto")) {
    try {
      cached = loadWasm();
    } catch (e) {
      if (!isAbsence(e)) warn("wasm", e);
    }
  }
  return cached;
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  resolveNativeCryptoBackend
});
