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
var __reExport = (target, mod, secondTarget) => (__copyProps(target, mod, "default"), secondTarget && __copyProps(secondTarget, mod, "default"));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var CallManager_exports = {};
__export(CallManager_exports, {
  adaptSocket: () => import_compat2.adaptSocket,
  createCallManager: () => createCallManager
});
module.exports = __toCommonJS(CallManager_exports);
var import_manager = require("./dist/manager.js");
var import_compat = require("./compat.js");
__reExport(CallManager_exports, require("./dist/index.js"), module.exports);
var import_compat2 = require("./compat.js");
const createCallManager = (sock, options) => (0, import_manager.createCallManager)((0, import_compat.adaptSocket)(sock), options);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  adaptSocket,
  createCallManager,
  ...require("./dist/index.js")
});
