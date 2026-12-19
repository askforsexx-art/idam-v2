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
var util_exports = {};
__export(util_exports, {
  entersState: () => entersState
});
module.exports = __toCommonJS(util_exports);
var import_node_events = require("node:events");
async function entersState(target, status, timeoutOrSignal) {
  if (target.state.status === status)
    return target;
  if (typeof timeoutOrSignal !== "number") {
    await (0, import_node_events.once)(target, status, { signal: timeoutOrSignal });
    return target;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new DOMException("The operation was aborted due to timeout", "TimeoutError")), timeoutOrSignal);
  try {
    await (0, import_node_events.once)(target, status, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
  return target;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  entersState
});
