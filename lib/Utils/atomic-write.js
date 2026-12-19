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
var atomic_write_exports = {};
__export(atomic_write_exports, {
  makeCoalescedWriter: () => makeCoalescedWriter,
  writeFileAtomic: () => writeFileAtomic
});
module.exports = __toCommonJS(atomic_write_exports);
var import_promises = require("fs/promises");
const writeFileAtomic = async (filePath, data) => {
  const tmpPath = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  try {
    await (0, import_promises.writeFile)(tmpPath, data);
    await (0, import_promises.rename)(tmpPath, filePath);
  } catch (error) {
    await (0, import_promises.unlink)(tmpPath).catch(() => {
    });
    throw error;
  }
};
const makeCoalescedWriter = (write) => {
  let running = null;
  let dirty = false;
  return () => {
    dirty = true;
    if (!running) {
      running = (async () => {
        try {
          while (dirty) {
            dirty = false;
            await write();
          }
        } finally {
          running = null;
        }
      })();
    }
    return running;
  };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  makeCoalescedWriter,
  writeFileAtomic
});
