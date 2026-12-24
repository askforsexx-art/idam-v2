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
var use_multi_file_sqlite_auth_state_exports = {};
__export(use_multi_file_sqlite_auth_state_exports, {
  useMultiFileSQLiteAuthState: () => useMultiFileSQLiteAuthState
});
module.exports = __toCommonJS(use_multi_file_sqlite_auth_state_exports);
var import_async_mutex = require("async-mutex");
var import_promises = require("fs/promises");
var import_path = require("path");
var import_WAProto = require("../../WAProto/index.js");
var import_auth_utils = require("./auth-utils.js");
var import_generics = require("./generics.js");
var import_sqlite_auth_utils = require("./sqlite-auth-utils.js");
const fileLocks =  new Map();
const getFileLock = (path) => {
  let mutex = fileLocks.get(path);
  if (!mutex) {
    mutex = new import_async_mutex.Mutex();
    fileLocks.set(path, mutex);
  }
  return mutex;
};
const releaseFileLock = (path, mutex) => {
  if (!mutex.isLocked() && fileLocks.get(path) === mutex)
    fileLocks.delete(path);
};
const useMultiFileSQLiteAuthState = async (folder, options = {}) => {
  const Database = await (0, import_sqlite_auth_utils.getSqliteDatabase)(options.driver);
  const fixFileName = (file) => file?.replace(/\//g, "__")?.replace(/:/g, "-");
  const ALL_KEY_TYPES = ['pre-key', 'session', 'sender-key', 'sender-key-memory', 'app-state-sync-key', 'app-state-sync-version', 'lid-mapping', 'device-list', 'tctoken', 'identity-key', 'message-secret'];
  const dbPath = (file) => (0, import_path.join)(folder, `${fixFileName(file)}.db`);
  const writeData = async (data, file) => {
    const filePath = dbPath(file);
    const mutex = getFileLock(filePath);
    return mutex.acquire().then((release) => {
      try {
        const db = new Database(filePath);
        try {
          (0, import_sqlite_auth_utils.applySqlitePragmas)(db);
          db.exec(import_sqlite_auth_utils.SINGLE_ROW_SCHEMA);
          db.prepare("INSERT INTO auth (id, value) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET value = excluded.value").run(JSON.stringify(data, import_generics.BufferJSON.replacer));
        } finally {
          db.close();
        }
      } finally {
        release();
        releaseFileLock(filePath, mutex);
      }
    });
  };
  const readData = async (file) => {
    const filePath = dbPath(file);
    const mutex = getFileLock(filePath);
    return mutex.acquire().then((release) => {
      try {
        const db = new Database(filePath, { fileMustExist: true });
        try {
          (0, import_sqlite_auth_utils.applySqlitePragmas)(db);
          db.exec(import_sqlite_auth_utils.SINGLE_ROW_SCHEMA);
          const row = db.prepare("SELECT value FROM auth WHERE id = 1").get();
          return row?.value ? JSON.parse(row.value, import_generics.BufferJSON.reviver) : null;
        } finally {
          db.close();
        }
      } catch {
        return null;
      } finally {
        release();
        releaseFileLock(filePath, mutex);
      }
    });
  };
  const removeData = async (file) => {
    const filePath = dbPath(file);
    const mutex = getFileLock(filePath);
    return mutex.acquire().then(async (release) => {
      try {
        await (0, import_promises.unlink)(filePath);
      } catch {
      } finally {
        release();
        releaseFileLock(filePath, mutex);
      }
    }).catch(() => {
    });
  };
  const folderInfo = await (0, import_promises.stat)(folder).catch(() => {
  });
  if (folderInfo) {
    if (!folderInfo.isDirectory()) {
      throw new Error(`found something that is not a directory at ${folder}, either delete it or specify a different location`);
    }
  } else {
    await (0, import_promises.mkdir)(folder, { recursive: true });
  }
  const creds = await readData("creds") || (0, import_auth_utils.initAuthCreds)();
  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          const data = {};
          await Promise.all(ids.map(async (id) => {
            let value = await readData(`${type}-${id}`);
            if (type === "app-state-sync-key" && value) {
              value = import_WAProto.proto.Message.AppStateSyncKeyData.fromObject(value);
            }
            data[id] = value;
          }));
          return data;
        },
        set: async (data) => {
          const tasks = [];
          for (const category in data) {
            for (const id in data[category]) {
              const value = data[category][id];
              const file = `${category}-${id}`;
              tasks.push(value ? writeData(value, file) : removeData(file));
            }
          }
          await Promise.all(tasks);
        },
        listIds: async function* (type) {
          const prefix = `${fixFileName(type)}-`;
          const excluded = ALL_KEY_TYPES.filter(t => t !== type && t.startsWith(`${type}-`)).map(t => `${fixFileName(t)}-`);
          const entries = await import_promises.readdir(folder).catch(() => []);
          for (const entry of entries) {
            if (entry.startsWith(prefix) && entry.endsWith('.db') && !excluded.some(x => entry.startsWith(x))) {
              yield entry.slice(prefix.length, -3);
            }
          }
        },
        list: async function* (type) {
          const prefix = `${fixFileName(type)}-`;
          const excluded = ALL_KEY_TYPES.filter(t => t !== type && t.startsWith(`${type}-`)).map(t => `${fixFileName(t)}-`);
          const entries = await import_promises.readdir(folder).catch(() => []);
          for (const entry of entries) {
            if (!entry.startsWith(prefix) || !entry.endsWith('.db') || excluded.some(x => entry.startsWith(x))) continue;
            const id = entry.slice(prefix.length, -3);
            let value = await readData(`${type}-${id}`);
            if (type === "app-state-sync-key" && value) {
              value = import_WAProto.proto.Message.AppStateSyncKeyData.fromObject(value);
            }
            if (value !== null && value !== undefined) {
              yield [id, value];
            }
          }
        }
      }
    },
    saveCreds: async () => {
      return writeData(creds, "creds");
    }
  };
};


0 && (module.exports = {
  useMultiFileSQLiteAuthState
});
