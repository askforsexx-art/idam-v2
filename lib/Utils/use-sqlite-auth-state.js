"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { mkdir, readdir, readFile, stat } = require('fs/promises');
const { createCipheriv, createDecipheriv, randomBytes, scryptSync } = require('crypto');
const { dirname, join } = require('path');
const { proto } = require('../../WAProto');
const { initAuthCreds } = require('./auth-utils');
const { getSqliteDatabase } = require('./sqlite-auth-utils');




const normalizeEncryptionKey = (encryptionKey) => {
  if (encryptionKey === undefined || encryptionKey === null) return undefined;
  if (Buffer.isBuffer(encryptionKey)) {
    if (encryptionKey.length !== 32) throw new Error('encryptionKey Buffer must be exactly 32 bytes for AES-256-GCM');
    return encryptionKey;
  }
  if (typeof encryptionKey === 'string') {
    const trimmed = encryptionKey.trim();
    if (/^[0-9a-fA-F]{64}$/.test(trimmed)) return Buffer.from(trimmed, 'hex');
    return scryptSync(trimmed, 'idam-baileys-sqlite-auth', 32);
  }
  throw new Error('encryptionKey must be a 32-byte Buffer or a passphrase string');
};
const useSqliteAuthState = async (pathOrFolder, options = {}) => {
  const {
    fileName = 'auth.db',
    migrateFromFolder,
    logger,
    maxPreKeys = 100,
    compactThresholdBytes = 3 * 1024 * 1024,
    encryptionKey
  } = options;
  const masterKey = normalizeEncryptionKey(encryptionKey);
  const dbPath = /\.(db|sqlite|sqlite3)$/i.test(pathOrFolder) ? pathOrFolder : join(pathOrFolder, fileName);
  const bufReplacer = (_, value) => {
    if (Buffer.isBuffer(value) || value instanceof Uint8Array || value?.type === 'Buffer') {
      return {
        type: 'Buffer',
        data: Buffer.from(value?.data || value).toString('base64')
      };
    }
    return value;
  };
  const bufReviver = (_, value) => {
    if (value && typeof value === 'object' && value.type === 'Buffer' && typeof value.data === 'string') {
      return Buffer.from(value.data, 'base64');
    }
    return value;
  };
  const encodePlain = value => {
    if (Buffer.isBuffer(value) || value instanceof Uint8Array) {
      return Buffer.concat([Buffer.from([1]), Buffer.from(value)]);
    }
    return Buffer.concat([Buffer.from([0]), Buffer.from(JSON.stringify(value, bufReplacer), 'utf8')]);
  };
  const decodePlain = blob => {
    if (blob[0] === 1) return Buffer.from(blob.subarray(1));
    return JSON.parse(Buffer.from(blob.subarray(1)).toString('utf8'), bufReviver);
  };
  const encode = value => {
    const plain = encodePlain(value);
    if (!masterKey) return plain;
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', masterKey, iv);
    const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);
    return Buffer.concat([Buffer.from([2]), iv, cipher.getAuthTag(), encrypted]);
  };
  const decode = blob => {
    if (!blob || blob.length === 0) return null;
    const buf = Buffer.from(blob);
    if (buf[0] === 2) {
      if (!masterKey) throw new Error('this auth state is encrypted, pass the same encryptionKey to useSqliteAuthState to open it');
      const decipher = createDecipheriv('aes-256-gcm', masterKey, buf.subarray(1, 13));
      decipher.setAuthTag(buf.subarray(13, 29));
      const plain = Buffer.concat([decipher.update(buf.subarray(29)), decipher.final()]);
      return decodePlain(plain);
    }
    return decodePlain(buf);
  };
  const fixName = s => s?.replace(/\//g, '__')?.replace(/:/g, '-');
  const keyOf = (category, id) => fixName(`${category}-${id}`);
  const ALL_KEY_TYPES = ['pre-key', 'session', 'sender-key', 'sender-key-memory', 'app-state-sync-key', 'app-state-sync-version', 'lid-mapping', 'device-list', 'tctoken', 'identity-key', 'message-secret'];
  const Database = await getSqliteDatabase(options.driver);
  await mkdir(dirname(dbPath), {
    recursive: true
  }).catch(() => {});
  const db = new Database(dbPath);
  db.exec('PRAGMA journal_mode = TRUNCATE');
  db.exec('PRAGMA synchronous = NORMAL');
  db.exec('PRAGMA busy_timeout = 5000');
  db.exec('CREATE TABLE IF NOT EXISTS auth_state (k TEXT PRIMARY KEY, v BLOB NOT NULL) WITHOUT ROWID');
  const qGet = db.prepare('SELECT v FROM auth_state WHERE k = ?');
  const qUpsert = db.prepare('INSERT INTO auth_state(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v');
  const qDelete = db.prepare('DELETE FROM auth_state WHERE k = ?');
  const qPreKeys = db.prepare("SELECT k FROM auth_state WHERE k LIKE 'pre-key-%'");
  const runTx = fn => {
    db.exec('BEGIN');
    try {
      const r = fn();
      db.exec('COMMIT');
      return r;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  };
  const readRaw = k => {
    const row = qGet.get(k);
    if (!row) return null;
    try {
      return decode(row.v);
    } catch (err) {
      logger?.warn?.({
        k,
        err: err?.message
      }, 'sqlite-auth: failed to decode row, treating as missing');
      return null;
    }
  };
  const prunePreKeys = () => {
    if (!maxPreKeys || maxPreKeys <= 0) return 0;
    const rows = qPreKeys.all();
    if (rows.length <= maxPreKeys + 20) return 0;
    const parsed = rows.map(r => ({ k: r.k, id: parseInt(r.k.slice('pre-key-'.length), 10) })).filter(r => Number.isFinite(r.id)).sort((a, b) => b.id - a.id);
    const toDelete = parsed.slice(maxPreKeys);
    if (!toDelete.length) return 0;
    runTx(() => { for (const r of toDelete) qDelete.run(r.k); });
    logger?.info?.({ pruned: toDelete.length, kept: maxPreKeys }, 'sqlite-auth: pruned old pre-keys');
    return toDelete.length;
  };
  const runMigration = async folder => {
    let files;
    try {
      files = await readdir(folder);
    } catch {
      return 0;
    }
    const rows = [];
    for (const file of files) {
      if (!file.endsWith('.json')) continue;
      let value;
      try {
        value = JSON.parse(await readFile(join(folder, file), 'utf8'), bufReviver);
      } catch {
        continue;
      }
      if (value === null || value === undefined) continue;
      rows.push([file.slice(0, -'.json'.length), encode(value)]);
    }
    runTx(() => {
      for (const [k, v] of rows) qUpsert.run(k, v);
    });
    return rows.length;
  };
  const hasCreds = () => !!qGet.get('creds');
  if (migrateFromFolder && !hasCreds()) {
    const n = await runMigration(migrateFromFolder);
    if (n > 0) logger?.info?.({
      count: n,
      from: migrateFromFolder
    }, 'sqlite-auth: migrated legacy auth state');
  }
  prunePreKeys();
  if (compactThresholdBytes > 0) {
    const size = (await stat(dbPath).catch(() => null))?.size || 0;
    if (size > compactThresholdBytes) {
      try { db.exec('VACUUM'); logger?.info?.({ size }, 'sqlite-auth: compacted auth database'); }
      catch (err) { logger?.warn?.({ err: err?.message }, 'sqlite-auth: compaction failed'); }
    }
  }
  const credsRow = qGet.get('creds');
  let creds = credsRow ? decode(credsRow.v) : null;
  if (!creds) {
    creds = initAuthCreds();
    qUpsert.run('creds', encode(creds));
  }
  const keys = {
    get: async (type, ids) => {
      const data = {};
      for (const id of ids) {
        let value = readRaw(keyOf(type, id));
        if (type === 'app-state-sync-key' && value) {
          value = proto.Message.AppStateSyncKeyData.fromObject(value);
        }
        if (value !== null && value !== undefined) {
          data[id] = value;
        }
      }
      return data;
    },
    set: async data => {
      const ops = [];
      let hasPreKeyUpdates = false;
      for (const category in data) {
        if (category === 'pre-key') hasPreKeyUpdates = true;
        for (const id in data[category]) {
          ops.push([keyOf(category, id), data[category][id]]);
        }
      }
      runTx(() => {
        for (const [k, value] of ops) {
          if (value === null || value === undefined) qDelete.run(k);else qUpsert.run(k, encode(value));
        }
      });
      if (hasPreKeyUpdates) prunePreKeys();
    },
    clear: async () => {
      db.prepare("DELETE FROM auth_state WHERE k <> 'creds'").run();
    },
    listIds: async function* (type) {
      const prefix = fixName(`${type}-`);
      const excluded = ALL_KEY_TYPES.filter(t => t !== type && t.startsWith(`${type}-`)).map(t => fixName(`${t}-`));
      const rows = db.prepare('SELECT k FROM auth_state WHERE k LIKE ?').all(prefix + '%');
      for (const row of rows) {
        if (excluded.some(x => row.k.startsWith(x))) continue;
        yield row.k.slice(prefix.length);
      }
    },
    list: async function* (type) {
      const prefix = fixName(`${type}-`);
      const excluded = ALL_KEY_TYPES.filter(t => t !== type && t.startsWith(`${type}-`)).map(t => fixName(`${t}-`));
      const rows = db.prepare('SELECT k, v FROM auth_state WHERE k LIKE ?').all(prefix + '%');
      for (const row of rows) {
        if (excluded.some(x => row.k.startsWith(x))) continue;
        let value = decode(row.v);
        if (type === 'app-state-sync-key' && value) {
          value = proto.Message.AppStateSyncKeyData.fromObject(value);
        }
        if (value !== null && value !== undefined) {
          yield [row.k.slice(prefix.length), value];
        }
      }
    }
  };
  return {
    state: {
      creds,
      keys
    },
    saveCreds: async () => {
      qUpsert.run('creds', encode(creds));
    },
    db,
    close: () => db.close(),
    compact: () => { db.exec('VACUUM'); },
    prunePreKeys
  };
};
exports.useSqliteAuthState = useSqliteAuthState;
