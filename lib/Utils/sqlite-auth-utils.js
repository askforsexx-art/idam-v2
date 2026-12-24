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
  getSqliteDatabase: () => getSqliteDatabase,
  getSqlJs: () => getSqlJs,
  runSqliteTransaction: () => runSqliteTransaction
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
      if (typeof db.pragma === 'function') db.pragma(sql);
      else db.exec(`PRAGMA ${sql}`);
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



function wrapBuiltinSqlite(Base) {
  return class SqliteDatabase extends Base {
    constructor(path, options) {
      if (options && options.fileMustExist && !require('fs').existsSync(path)) {
        throw new Error(`unable to open database file: ${path}`);
      }
      super(path);
    }
    pragma(sql) {
      this.exec(`PRAGMA ${sql}`);
    }
  };
}
async function getSqliteDatabase(driver) {
  const wanted = driver || 'auto';
  if (wanted === 'better-sqlite3') return getBetterSqlite3();
  if (wanted === 'node:sqlite') {
    let DatabaseSync;
    try {
      ({ DatabaseSync } = await import('node:sqlite'));
    } catch {
      throw new Error(`'node:sqlite' is not available in this Node.js runtime (${process.version}). It needs Node 22.5+. Either upgrade Node, or install 'better-sqlite3' and pass { driver: 'better-sqlite3' }.`);
    }
    return wrapBuiltinSqlite(DatabaseSync);
  }
  if (wanted === 'bun:sqlite') {
    let Database;
    try {
      ({ Database } = await import('bun:sqlite'));
    } catch {
      throw new Error(`'bun:sqlite' is not available in this runtime; it only exists on Bun. Either run on Bun, or use { driver: 'better-sqlite3' } or { driver: 'node:sqlite' }.`);
    }
    return wrapBuiltinSqlite(Database);
  }
  if (wanted === 'auto') {
    if (typeof globalThis.Bun !== 'undefined') {
      try {
        const { Database } = await import('bun:sqlite');
        return wrapBuiltinSqlite(Database);
      } catch {}
    }
    try {
      const { DatabaseSync } = await import('node:sqlite');
      return wrapBuiltinSqlite(DatabaseSync);
    } catch {}
    return getBetterSqlite3();
  }
  throw new Error(`Unknown SQLite driver: ${String(wanted)}. Use 'better-sqlite3', 'node:sqlite', 'bun:sqlite' or 'auto'.`);
}
function runSqliteTransaction(db, fn) {
  if (typeof db.transaction === 'function') return db.transaction(fn)();
  if (db.isTransaction === true || db.inTransaction === true) {
    fn();
    return;
  }
  db.exec('BEGIN IMMEDIATE');
  try {
    fn();
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch {}
    throw err;
  }
}

0 && (module.exports = {
  KV_SCHEMA,
  SINGLE_ROW_SCHEMA,
  applySqlitePragmas,
  getBetterSqlite3,
  getSqliteDatabase,
  getSqlJs,
  runSqliteTransaction
});
