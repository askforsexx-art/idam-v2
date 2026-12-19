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
var use_mysql_auth_state_exports = {};
__export(use_mysql_auth_state_exports, {
  useMySQLAuthState: () => useMySQLAuthState
});
module.exports = __toCommonJS(use_mysql_auth_state_exports);
var import_auth_store = require("./auth-store.js");
const quoteIdentifier = (name) => {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
    throw new Error(`table name must be a plain identifier, got ${JSON.stringify(name)}`);
  }
  return `\`${name}\``;
};
async function useMySQLAuthState(opts = {}) {
  const table = quoteIdentifier(opts.table ?? "baileys_auth");
  const session = opts.session ?? "default";
  let pool = opts.pool;
  let owned = false;
  if (!pool) {
    if (!opts.uri && !opts.config) {
      throw new Error("useMySQLAuthState needs a pool, a uri, or a config");
    }
    const mysql = await (0, import_auth_store.loadOptionalModule)("mysql2/promise", "useMySQLAuthState");
    pool = mysql.createPool(opts.config ?? opts.uri);
    owned = true;
  }
  await pool.query(`CREATE TABLE IF NOT EXISTS ${table} (
        session VARCHAR(128) NOT NULL,
        type VARCHAR(128) NOT NULL,
        id VARCHAR(255) NOT NULL,
        value LONGTEXT NOT NULL,
        PRIMARY KEY (session, type, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  const store = {
    read: async (type, id) => {
      const [rows] = await pool.query(`SELECT value FROM ${table} WHERE session = ? AND type = ? AND id = ?`, [session, type, id]);
      return rows[0]?.value ?? null;
    },
    readMany: async (type, ids) => {
      if (!ids.length) {
        return {};
      }
      const [rows] = await pool.query(`SELECT id, value FROM ${table} WHERE session = ? AND type = ? AND id IN (?)`, [session, type, ids]);
      const found = {};
      for (const row of rows) {
        found[row.id] = row.value;
      }
      return found;
    },
    write: async (type, id, value) => {
      await pool.query(`INSERT INTO ${table} (session, type, id, value) VALUES (?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE value = VALUES(value)`, [session, type, id, value]);
    },
    apply: async (writes, removals) => {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        for (const entry of writes) {
          await connection.query(`INSERT INTO ${table} (session, type, id, value) VALUES (?, ?, ?, ?)
                        ON DUPLICATE KEY UPDATE value = VALUES(value)`, [session, entry.type, entry.id, entry.value]);
        }
        for (const entry of removals) {
          await connection.query(`DELETE FROM ${table} WHERE session = ? AND type = ? AND id = ?`, [session, entry.type, entry.id]);
        }
        await connection.commit();
      } catch (err) {
        await connection.rollback();
        throw err;
      } finally {
        connection.release();
      }
    },
    clear: async () => {
      await pool.query(`DELETE FROM ${table} WHERE session = ?`, [session]);
    },
    close: async () => {
      if (owned) {
        await pool.end();
      }
    }
  };
  return (0, import_auth_store.makeAuthStateFromStore)(store);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  useMySQLAuthState
});
