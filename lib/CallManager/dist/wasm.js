var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var wasm_exports = {};
__export(wasm_exports, {
  forwardEngineLogs: () => forwardEngineLogs,
  loadEngine: () => loadEngine
});
module.exports = __toCommonJS(wasm_exports);
function forwardEngineLogs(wasm, logger) {
  if (!logger)
    return wasm.setVoipLogger(void 0, "silent");
  const target = logger.child?.({ module: "baileys-voip" }) ?? logger;
  wasm.setVoipLogger((level, origin, message) => {
    target[level]?.({ target: origin }, message);
  }, logger.level ?? "info");
}
let ready;
function loadEngine() {
  if (ready)
    return ready;
  const loading = (async () => {
    const wasm = await import("../pkg/baileys_voip.js");
    const url = require("url").pathToFileURL(require("path").join(__dirname, "../pkg/baileys_voip_bg.wasm"));
    if (url.protocol === "file:") {
      const { readFile } = await import("node:fs/promises");
      wasm.initSync({ module: await readFile(url) });
    } else {
      await wasm.default({ module_or_path: url });
    }
    return wasm;
  })();
  ready = loading;
  loading.catch(() => {
    if (ready === loading)
      ready = void 0;
  });
  return loading;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  forwardEngineLogs,
  loadEngine
});
