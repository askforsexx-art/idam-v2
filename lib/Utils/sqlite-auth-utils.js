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
var sqlite_auth_utils_exports = {};
__export(sqlite_auth_utils_exports, {
  KV_SCHEMA: () => KV_SCHEMA,
  SINGLE_ROW_SCHEMA: () => SINGLE_ROW_SCHEMA,
  applySqlitePragmas: () => applySqlitePragmas,
  getBetterSqlite3: () => getBetterSqlite3,
  getSqlJs: () => getSqlJs
});
module.exports = __toCommonJS(sqlite_auth_utils_exports);
let sqlJsPromise;
const getSqlJs = async () => {
  if (!sqlJsPromise) {
    sqlJsPromise = (async () => {
      let initSqlJs;
      try {
        ({ default: initSqlJs } = await import("sql.js"));
      } catch {
        throw new Error("sql.js is required for useMultiFileSQLJsAuthState / useSingleFileSQLJsAuthState. Install it with `npm install sql.js`.");
      }
      return initSqlJs();
    })();
  }
  return sqlJsPromise;
};
let betterSqlite3Promise;
const getBetterSqlite3 = async () => {
  if (!betterSqlite3Promise) {
    betterSqlite3Promise = (async () => {
      try {
        const mod = await import("better-sqlite3");
        return mod.default;
      } catch {
        throw new Error("better-sqlite3 is required for useMultiFileSQLiteAuthState / useSingleFileSQLiteAuthState. Install it with `npm install better-sqlite3`.");
      }
    })();
  }
  return betterSqlite3Promise;
};
const SINGLE_ROW_SCHEMA = "CREATE TABLE IF NOT EXISTS auth (id INTEGER PRIMARY KEY CHECK (id = 1), value TEXT)";
const KV_SCHEMA = "CREATE TABLE IF NOT EXISTS auth (key TEXT PRIMARY KEY, value TEXT)";
const applySqlitePragmas = (db, { wal = false } = {}) => {
  const run = (sql) => {
    try {
      db.pragma(sql);
    } catch {
    }
  };
  run("busy_timeout = 3000");
  run("mmap_size = 0");
  run("temp_store = FILE");
  run("soft_heap_limit = 8388608");
  if (wal) {
    run("journal_mode = WAL");
    run("synchronous = NORMAL");
    run("cache_size = -2000");
    run("journal_size_limit = 4194304");
    run("wal_autocheckpoint = 500");
  } else {
    run("cache_size = -64");
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  KV_SCHEMA,
  SINGLE_ROW_SCHEMA,
  applySqlitePragmas,
  getBetterSqlite3,
  getSqlJs
});
