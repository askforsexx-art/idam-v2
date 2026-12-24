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
var mex_argo_exports = {};
__export(mex_argo_exports, {
  decodeMexArgoResponse: () => import_argo_decoder.decodeMexArgoResponse,
  isBinaryArgoPayload: () => import_argo_decoder.isBinaryArgoPayload,
  isLabeledArgoWire: () => import_argo_wire.isLabeledArgoWire,
  listMexArgoWireTypeNames: () => import_argo_wire.listMexArgoWireTypeNames,
  registerMexArgoWireType: () => import_argo_wire.registerMexArgoWireType,
  resolveMexArgoWireType: () => import_argo_wire.resolveMexArgoWireType
});
module.exports = __toCommonJS(mex_argo_exports);
var import_argo_decoder = require("./argo-decoder.js");
var import_argo_wire = require("./argo-wire.js");


0 && (module.exports = {
  decodeMexArgoResponse,
  isBinaryArgoPayload,
  isLabeledArgoWire,
  listMexArgoWireTypeNames,
  registerMexArgoWireType,
  resolveMexArgoWireType
});
