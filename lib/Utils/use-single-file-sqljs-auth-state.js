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
var use_single_file_sqljs_auth_state_exports = {};
__export(use_single_file_sqljs_auth_state_exports, {
  useSingleFileSQLJsAuthState: () => useSingleFileSQLJsAuthState
});
module.exports = __toCommonJS(use_single_file_sqljs_auth_state_exports);
var import_promises = require("fs/promises");
var import_path = require("path");
var import_WAProto = require("../../WAProto/index.js");
var import_auth_utils = require("./auth-utils.js");
var import_atomic_write = require("./atomic-write.js");
var import_generics = require("./generics.js");
var import_sqlite_auth_utils = require("./sqlite-auth-utils.js");
const keyName = (type, id) => `${type}:${id}`;
const getValue = (db, key) => {
  const stmt = db.prepare("SELECT value FROM auth WHERE key = :key");
  stmt.bind({ ":key": key });
  let value = null;
  if (stmt.step()) {
    value = stmt.getAsObject().value ?? null;
  }
  stmt.free();
  return value;
};
const useSingleFileSQLJsAuthState = async (filePath) => {
  const SQL = await (0, import_sqlite_auth_utils.getSqlJs)();
  let buffer;
  try {
    buffer = await (0, import_promises.readFile)(filePath);
  } catch {
    buffer = void 0;
  }
  const db = new SQL.Database(buffer);
  db.run(import_sqlite_auth_utils.KV_SCHEMA);
  const persist = (0, import_atomic_write.makeCoalescedWriter)(async () => {
    await (0, import_promises.mkdir)((0, import_path.dirname)(filePath), { recursive: true });
    await (0, import_atomic_write.writeFileAtomic)(filePath, Buffer.from(db.export()));
  });
  const setValue = (key, value) => {
    db.run("INSERT INTO auth (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", [key, value]);
  };
  const deleteValue = (key) => {
    db.run("DELETE FROM auth WHERE key = ?", [key]);
  };
  const existingCreds = getValue(db, "creds");
  const creds = existingCreds ? JSON.parse(existingCreds, import_generics.BufferJSON.reviver) : (0, import_auth_utils.initAuthCreds)();
  if (!existingCreds) {
    setValue("creds", JSON.stringify(creds, import_generics.BufferJSON.replacer));
    await persist();
  }
  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          const data = {};
          for (const id of ids) {
            const raw = getValue(db, keyName(type, id));
            let value = raw ? JSON.parse(raw, import_generics.BufferJSON.reviver) : void 0;
            if (type === "app-state-sync-key" && value) {
              value = import_WAProto.proto.Message.AppStateSyncKeyData.fromObject(value);
            }
            data[id] = value;
          }
          return data;
        },
        set: async (data) => {
          for (const category in data) {
            for (const id in data[category]) {
              const value = data[category][id];
              const key = keyName(category, id);
              if (value) {
                setValue(key, JSON.stringify(value, import_generics.BufferJSON.replacer));
              } else {
                deleteValue(key);
              }
            }
          }
          await persist();
        }
      }
    },
    saveCreds: async () => {
      setValue("creds", JSON.stringify(creds, import_generics.BufferJSON.replacer));
      await persist();
    }
  };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  useSingleFileSQLJsAuthState
});
