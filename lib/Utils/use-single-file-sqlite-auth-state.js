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
var use_single_file_sqlite_auth_state_exports = {};
__export(use_single_file_sqlite_auth_state_exports, {
  useSingleFileSQLiteAuthState: () => useSingleFileSQLiteAuthState
});
module.exports = __toCommonJS(use_single_file_sqlite_auth_state_exports);
var import_async_mutex = require("async-mutex");
var import_promises = require("fs/promises");
var import_path = require("path");
var import_WAProto = require("../../WAProto/index.js");
var import_auth_utils = require("./auth-utils.js");
var import_generics = require("./generics.js");
var import_sqlite_auth_utils = require("./sqlite-auth-utils.js");
const keyName = (type, id) => `${type}:${id}`;
const useSingleFileSQLiteAuthState = async (filePath, options = {}) => {
  const Database = await (0, import_sqlite_auth_utils.getSqliteDatabase)(options.driver);
  await (0, import_promises.mkdir)((0, import_path.dirname)(filePath), { recursive: true });
  const db = new Database(filePath);
  (0, import_sqlite_auth_utils.applySqlitePragmas)(db, { wal: true });
  db.exec(import_sqlite_auth_utils.KV_SCHEMA);
  const mutex = new import_async_mutex.Mutex();
  const getStmt = db.prepare("SELECT value FROM auth WHERE key = ?");
  const setStmt = db.prepare("INSERT INTO auth (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  const delStmt = db.prepare("DELETE FROM auth WHERE key = ?");
  const setValue = async (key, value) => {
    return mutex.acquire().then((release) => {
      try {
        setStmt.run(key, value);
      } finally {
        release();
      }
    });
  };
  const deleteValue = async (key) => {
    return mutex.acquire().then((release) => {
      try {
        delStmt.run(key);
      } finally {
        release();
      }
    });
  };
  const existingCreds = getStmt.get("creds")?.value;
  const creds = existingCreds ? JSON.parse(existingCreds, import_generics.BufferJSON.reviver) : (0, import_auth_utils.initAuthCreds)();
  if (!existingCreds) {
    await setValue("creds", JSON.stringify(creds, import_generics.BufferJSON.replacer));
  }
  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          const data = {};
          for (const id of ids) {
            const raw = getStmt.get(keyName(type, id))?.value;
            let value = raw ? JSON.parse(raw, import_generics.BufferJSON.reviver) : void 0;
            if (type === "app-state-sync-key" && value) {
              value = import_WAProto.proto.Message.AppStateSyncKeyData.fromObject(value);
            }
            data[id] = value;
          }
          return data;
        },
        set: async (data) => {
          const release = await mutex.acquire();
          try {
            (0, import_sqlite_auth_utils.runSqliteTransaction)(db, () => {
              for (const category in data) {
                for (const id in data[category]) {
                  const value = data[category][id];
                  const key = keyName(category, id);
                  if (value) {
                    setStmt.run(key, JSON.stringify(value, import_generics.BufferJSON.replacer));
                  } else {
                    delStmt.run(key);
                  }
                }
              }
            });
          } finally {
            release();
          }
        }
      }
    },
    saveCreds: async () => {
      await setValue("creds", JSON.stringify(creds, import_generics.BufferJSON.replacer));
    },
    close: () => {
      try {
        db.pragma("wal_checkpoint(TRUNCATE)");
      } catch {
      }
      try {
        db.close();
      } catch {
      }
    }
  };
};


0 && (module.exports = {
  useSingleFileSQLiteAuthState
});
