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
var multi_session_exports = {};
__export(multi_session_exports, {
  createMultiSessionManager: () => createMultiSessionManager,
  createRoseDBStore: () => createRoseDBStore
});
module.exports = __toCommonJS(multi_session_exports);
var import_promises = require("node:fs/promises");
var import_node_path = require("node:path");
let _rosedb = null;
const import_rosedb = { get Database() { if (!_rosedb) { try { _rosedb = require("rosedb"); } catch { throw new Error("rosedb is an optional dependency: run npm install rosedb to use RoseDB-backed auth state"); } } return _rosedb.Database; } };
var import_Types = require("../Types/index.js");
var import_Socket = __toESM(require("../Socket/index.js"));
var import_use_rosedb_auth_state = require("./use-rosedb-auth-state.js");
async function createRoseDBStore(options = {}) {
  const {
    dbPath = "./sessions/multi-session.db",
    db: externalDb,
    dbOptions = { sync_on_commit: false },
    defaultOwnerId = "default",
    defaultEncryptionKey,
    lockDir
  } = options;
  let db = externalDb;
  const ownsDb = !externalDb;
  if (!db) {
    await (0, import_promises.mkdir)((0, import_node_path.dirname)(dbPath), { recursive: true });
    db = new import_rosedb.Database(dbPath, dbOptions);
  }
  let destroyed = false;
  const sessionCache =   new Map();
  const destroyInflight =   new Map();
  const ensureAlive = () => {
    if (destroyed) {
      throw new Error("RoseDB store has been destroyed");
    }
  };
  const session = async (sessionId, sessionOpts = {}) => {
    ensureAlive();
    if (!sessionId || typeof sessionId !== "string") {
      throw new Error("sessionId must be a non-empty string");
    }
    if (sessionCache.has(sessionId)) {
      return sessionCache.get(sessionId);
    }
    const pending = (0, import_use_rosedb_auth_state.useRoseDBAuthState)({
      sessionId,
      ownerId: sessionOpts.ownerId || defaultOwnerId,
      db,
      dbPath,
      encryptionKey: sessionOpts.encryptionKey || defaultEncryptionKey,
      lockFilePath: sessionOpts.lockFilePath || (lockDir ? `${lockDir}/.${sessionId}.lock` : void 0),
      backupIntervalMs: sessionOpts.backupIntervalMs,
      backupDir: sessionOpts.backupDir
    });
    sessionCache.set(sessionId, pending);
    try {
      const bundle = await pending;
      sessionCache.set(sessionId, bundle);
      return bundle;
    } catch (err) {
      sessionCache.delete(sessionId);
      throw err;
    }
  };
  const destroySession = async (sessionId) => {
    if (destroyInflight.has(sessionId)) {
      return destroyInflight.get(sessionId);
    }
    const run = (async () => {
      const entry = sessionCache.get(sessionId);
      sessionCache.delete(sessionId);
      if (!entry) {
        return;
      }
      try {
        const bundle = await entry;
        await bundle.security?.close?.();
      } catch {
      }
    })();
    destroyInflight.set(sessionId, run);
    try {
      await run;
    } finally {
      destroyInflight.delete(sessionId);
    }
  };
  const logoutSession = async (sessionId) => {
    const entry = sessionCache.get(sessionId);
    sessionCache.delete(sessionId);
    if (entry) {
      try {
        const bundle = await entry;
        await bundle.security?.clearSession?.();
        return;
      } catch {
      }
    }
    const prefix = `s:${sessionId}:`;
    const entries = db.scan(prefix, `s:${sessionId};`);
    if (entries.length > 0) {
      db.batch(entries.map((e) => ({ op: "delete", key: e.key })));
    }
  };
  const listLoadedSessions = () => Array.from(sessionCache.keys());
  const listStoredSessions = () => {
    const entries = db.scan("s:", "s;");
    const ids =   new Set();
    for (const e of entries) {
      if (e.key.endsWith(":meta")) {
        const id = e.key.slice(2, -5);
        if (id) {
          ids.add(id);
        }
      }
    }
    return Array.from(ids);
  };
  const destroy = async () => {
    if (destroyed) {
      return;
    }
    destroyed = true;
    const ids = Array.from(sessionCache.keys());
    await Promise.all(ids.map((id) => destroySession(id)));
    if (ownsDb && typeof db.close === "function") {
      db.close();
    }
  };
  return {
    db,
    session,
    destroySession,
    logoutSession,
    listLoadedSessions,
    listStoredSessions,
    destroy
  };
}
function createMultiSessionManager(options = {}) {
  const {
    store,
    logger,
    socketConfig = {},
    maxSessions = 0,
    autoReconnect = true,
    

    

    

    sendIntervalMs = 0,
    sendJitterMs = 0,
    maxQueuedMessagesPerUser = 100,
    maxConcurrentPairings = 0
  } = options;
  if (!store || typeof store.session !== "function") {
    throw new Error("A valid RoseDB store from createRoseDBStore() is required");
  }
  const clients =   new Map();
  const reconnectTimers =   new Map();
  const { RateLimitQueue } = require("./rate-limit-queue.js");
  const sendQueues =   new Map();
  const queueFor = (sessionId) => {
    let q = sendQueues.get(sessionId);
    if (!q) {
      q = new RateLimitQueue({
        messagesPerSecond: sendIntervalMs > 0 ? Math.max(1, Math.round(1000 / sendIntervalMs)) : 1000000,
        concurrency: 1,
        jitterMs: sendJitterMs,
        maxQueue: maxQueuedMessagesPerUser
      });
      sendQueues.set(sessionId, q);
    }
    return q;
  };
  let pairingActive = 0;
  const pairingWaiters = [];
  const acquirePairingSlot = async () => {
    if (!maxConcurrentPairings || maxConcurrentPairings <= 0) return () => {};
    if (pairingActive >= maxConcurrentPairings) await new Promise((res) => pairingWaiters.push(res));
    pairingActive++;
    let released = false;
    return () => {
      if (released) return; released = true;
      pairingActive = Math.max(0, pairingActive - 1);
      const next = pairingWaiters.shift();
      if (next) next();
    };
  };
  const clearReconnectTimer = (sessionId) => {
    const timer = reconnectTimers.get(sessionId);
    if (timer) {
      clearTimeout(timer);
      reconnectTimers.delete(sessionId);
    }
  };
  const disconnect = async (sessionId) => {
    clearReconnectTimer(sessionId);
    const entry = clients.get(sessionId);
    if (!entry) {
      return;
    }
    entry.manualClose = true;
    clients.delete(sessionId);
    try {
      entry.sock?.ws?.close?.();
    } catch {
    }
  };
  const destroySession = async (sessionId) => {
    await disconnect(sessionId);
    await store.destroySession(sessionId);
  };
  const logout = async (sessionId) => {
    await disconnect(sessionId);
    await store.logoutSession(sessionId);
  };
  const spawn = async (sessionId, spawnOpts = {}) => {
    if (clients.has(sessionId)) {
      return clients.get(sessionId);
    }
    if (maxSessions > 0 && clients.size >= maxSessions) {
      throw new Error(`Maximum concurrent sessions (${maxSessions}) reached`);
    }
    clearReconnectTimer(sessionId);
    const releasePairing = await acquirePairingSlot();
    const authBundle = await store.session(sessionId, spawnOpts).catch(async (e) => { releasePairing(); throw e; });
    const sock = (0, import_Socket.default)({
      syncFullHistory: false,
      markOnlineOnConnect: false,
      emitOwnEvents: false,
      ...logger ? { logger } : {},
      ...socketConfig,
      ...spawnOpts.socketConfig || {},
      auth: authBundle.state
    });
    const entry = {
      sessionId,
      sock,
      auth: authBundle,
      manualClose: false
    };
    clients.set(sessionId, entry);
    sock.ev.on("creds.update", authBundle.saveCreds);
    sock.ev.on("connection.update", async (update) => {
      if (update.connection === "open" || update.connection === "close") releasePairing();
      if (typeof spawnOpts.onConnectionUpdate === "function") {
        await spawnOpts.onConnectionUpdate(update, entry);
      }
      if (update.connection === "close" && !entry.manualClose) {
        const statusCode = update.lastDisconnect?.error?.output?.statusCode;
        const { conflict } = sock.security.connection.detectSessionConflict(update.lastDisconnect);
        if (statusCode === import_Types.DisconnectReason.loggedOut || conflict) {
          await logout(sessionId);
          return;
        }
        if (autoReconnect) {
          const next = sock.security.connection.nextReconnectDelay();
          if (next.allowed) {
            clients.delete(sessionId);
            const timer = setTimeout(() => {
              reconnectTimers.delete(sessionId);
              spawn(sessionId, spawnOpts).catch(() => {
              });
            }, next.delayMs);
            if (typeof timer.unref === "function") {
              timer.unref();
            }
            reconnectTimers.set(sessionId, timer);
          }
        }
      }
    });
    return entry;
  };
  const destroyAll = async () => {
    const ids = Array.from(clients.keys());
    await Promise.all(ids.map((id) => disconnect(id)));
    for (const id of Array.from(reconnectTimers.keys())) {
      clearReconnectTimer(id);
    }
    await store.destroy();
  };
  const sendMessage = async (sessionId, jid, content, sendOptions = {}) => {
    const entry = clients.get(sessionId);
    if (!entry?.sock) throw new Error(`session not connected: ${sessionId}`);
    if (sendIntervalMs > 0 || sendJitterMs > 0) return queueFor(sessionId).add(() => entry.sock.sendMessage(jid, content, sendOptions));
    return entry.sock.sendMessage(jid, content, sendOptions);
  };
  const sendBroadcast = async (jid, content, sendOptions = {}) => {
    const results = [];
    for (const sessionId of clients.keys()) {
      try {
        const result = await sendMessage(sessionId, jid, content, sendOptions);
        results.push({ sessionId, ok: true, result });
      } catch (error) {
        results.push({ sessionId, ok: false, error });
      }
    }
    return results;
  };
  return {
    store,
    spawn,
    sendMessage,
    queueFor,
    get: (sessionId) => clients.get(sessionId),
    has: (sessionId) => clients.has(sessionId),
    list: () => Array.from(clients.keys()),
    disconnect,
    destroySession,
    logout,
    destroyAll,
    sendBroadcast,
    listSessions: () => Array.from(clients.keys()),
    getSession: (sessionId) => clients.get(sessionId),
    getSocket: (sessionId) => clients.get(sessionId)?.sock,
    hasSession: (sessionId) => clients.has(sessionId)
  };
}
globalThis.createRoseDBStore ??= createRoseDBStore;
globalThis.createMultiSessionManager ??= createMultiSessionManager;


0 && (module.exports = {
  createMultiSessionManager,
  createRoseDBStore
});
