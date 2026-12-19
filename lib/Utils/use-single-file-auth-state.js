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
var use_single_file_auth_state_exports = {};
__export(use_single_file_auth_state_exports, {
  useSingleFileAuthState: () => useSingleFileAuthState
});
module.exports = __toCommonJS(use_single_file_auth_state_exports);
var import_promises = require("fs/promises");
var import_path = require("path");
var import_WAProto = require("../../WAProto/index.js");
var import_auth_utils = require("./auth-utils.js");
var import_atomic_write = require("./atomic-write.js");
var import_generics = require("./generics.js");
const useSingleFileAuthState = async (filePath) => {
  const readState = async () => {
    try {
      const raw = await (0, import_promises.readFile)(filePath, { encoding: "utf-8" });
      return JSON.parse(raw, import_generics.BufferJSON.reviver);
    } catch {
      return null;
    }
  };
  const writeState = async (state) => {
    await (0, import_promises.mkdir)((0, import_path.dirname)(filePath), { recursive: true });
    await (0, import_atomic_write.writeFileAtomic)(filePath, JSON.stringify(state, import_generics.BufferJSON.replacer));
  };
  const persist = (0, import_atomic_write.makeCoalescedWriter)(() => writeState(data));
  const existing = await readState();
  const data = existing?.creds ? existing : { creds: (0, import_auth_utils.initAuthCreds)(), keys: {} };
  if (!existing?.creds) {
    await persist();
  }
  return {
    state: {
      creds: data.creds,
      keys: {
        get: async (type, ids) => {
          const bucket = data.keys[type] || {};
          const result = {};
          for (const id of ids) {
            let value = bucket[id];
            if (type === "app-state-sync-key" && value) {
              value = import_WAProto.proto.Message.AppStateSyncKeyData.fromObject(value);
            }
            result[id] = value;
          }
          return result;
        },
        set: async (newData) => {
          for (const category in newData) {
            data.keys[category] = data.keys[category] || {};
            for (const id in newData[category]) {
              const value = newData[category][id];
              if (value) {
                data.keys[category][id] = value;
              } else {
                delete data.keys[category][id];
              }
            }
          }
          await persist();
        }
      }
    },
    saveCreds: async () => {
      await persist();
    }
  };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  useSingleFileAuthState
});
