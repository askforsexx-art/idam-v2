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
var auth_store_exports = {};
__export(auth_store_exports, {
  CREDS_KEY: () => CREDS_KEY,
  decodeAuthValue: () => decodeAuthValue,
  encodeAuthValue: () => encodeAuthValue,
  loadOptionalModule: () => loadOptionalModule,
  makeAuthStateFromStore: () => makeAuthStateFromStore
});
module.exports = __toCommonJS(auth_store_exports);
var import_WAProto = require("../../WAProto/index.js");
var import_auth_utils = require("./auth-utils.js");
var import_generics = require("./generics.js");
const CREDS_KEY = "creds";
const encodeAuthValue = (value) => JSON.stringify(value, import_generics.BufferJSON.replacer);
const decodeAuthValue = (type, raw) => {
  if (raw === null || raw === void 0) {
    return null;
  }
  const value = typeof raw === "string" ? JSON.parse(raw, import_generics.BufferJSON.reviver) : raw;
  if (type === "app-state-sync-key" && value) {
    return import_WAProto.proto.Message.AppStateSyncKeyData.fromObject(value);
  }
  return value;
};
const loadOptionalModule = async (name, usedBy) => {
  try {
    const mod = await import(name);
    return mod.default ?? mod;
  } catch (err) {
    const helpful = new Error(`\`${name}\` is required for \`${usedBy}\`. Install it as a peer dependency: \`npm install ${name}\`.`);
    helpful.cause = err;
    throw helpful;
  }
};
const makeAuthStateFromStore = async (store) => {
  const stored = await store.read(CREDS_KEY, CREDS_KEY);
  const creds = decodeAuthValue(CREDS_KEY, stored) ?? (0, import_auth_utils.initAuthCreds)();
  const state = {
    creds,
    keys: {
      get: async (type, ids) => {
        const data = {};
        const rows = await store.readMany(type, ids);
        for (const id of ids) {
          const value = decodeAuthValue(type, rows[id]);
          if (value !== null && value !== void 0) {
            data[id] = value;
          }
        }
        return data;
      },
      set: async (data) => {
        const writes = [];
        const removals = [];
        for (const type in data) {
          for (const id in data[type]) {
            const value = data[type][id];
            if (value !== null && value !== void 0) {
              writes.push({ type, id, value: encodeAuthValue(value) });
            } else {
              removals.push({ type, id });
            }
          }
        }
        if (writes.length || removals.length) {
          await store.apply(writes, removals);
        }
      }
    }
  };
  return {
    state,
    saveCreds: async () => {
      await store.write(CREDS_KEY, CREDS_KEY, encodeAuthValue(creds));
    },
    clearAuth: async () => {
      await store.clear();
    },
    close: async () => {
      await store.close?.();
    }
  };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CREDS_KEY,
  decodeAuthValue,
  encodeAuthValue,
  loadOptionalModule,
  makeAuthStateFromStore
});
