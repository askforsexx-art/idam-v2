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
var auth_state_maintenance_exports = {};
__export(auth_state_maintenance_exports, {
  getAuthStateStats: () => getAuthStateStats,
  pruneAuthState: () => pruneAuthState
});
module.exports = __toCommonJS(auth_state_maintenance_exports);
var import_promises = require("fs/promises");
var import_path = require("path");
const KEY_TYPES = [
  "sender-key-memory",
  "app-state-sync-version",
  "app-state-sync-key",
  "identity-key",
  "lid-mapping",
  "device-list",
  "pre-key",
  "sender-key",
  "session",
  "tctoken"
];
const TMP_FILE_RE = /\.tmp-\d+-\d+$/;
const DAY_MS = 24 * 60 * 60 * 1e3;
const STAT_BATCH = 64;
const classify = (name) => {
  if (name === "creds.json" || name === "creds.db") return "creds";
  if (TMP_FILE_RE.test(name)) return "tmp";
  const isKeyFile = name.endsWith(".json") || name.endsWith(".db");
  if (isKeyFile) {
    for (const type of KEY_TYPES) {
      if (name.startsWith(`${type}-`)) return type;
    }
  }
  return "other";
};
const scan = async (folder) => {
  const names = await (0, import_promises.readdir)(folder);
  const entries = [];
  for (let i = 0; i < names.length; i += STAT_BATCH) {
    const batch = names.slice(i, i + STAT_BATCH);
    const stats = await Promise.all(batch.map((name) => (0, import_promises.stat)((0, import_path.join)(folder, name)).catch(() => null)));
    batch.forEach((name, idx) => {
      const st = stats[idx];
      if (st?.isFile()) entries.push({ name, type: classify(name), size: st.size, mtimeMs: st.mtimeMs });
    });
  }
  return entries;
};
const getAuthStateStats = async (folder) => {
  const entries = await scan(folder);
  const byType = {};
  let totalBytes = 0;
  for (const e of entries) {
    const slot = byType[e.type] ??= { files: 0, bytes: 0 };
    slot.files += 1;
    slot.bytes += e.size;
    totalBytes += e.size;
  }
  return { totalFiles: entries.length, totalBytes, byType };
};
const pruneAuthState = async (folder, options = {}) => {
  const {
    dryRun = false,
    tmpMaxAgeMs = 10 * 60 * 1e3,
    senderKeyMemoryMaxAgeDays = 7,
    deviceListMaxAgeDays = 7,
    tctokenMaxAgeDays = 0,
    senderKeyMaxAgeDays = 0,
    sessionMaxAgeDays = 0,
    now = Date.now()
  } = options;
  const maxAgeMs = {
    tmp: tmpMaxAgeMs,
    "sender-key-memory": senderKeyMemoryMaxAgeDays * DAY_MS,
    "device-list": deviceListMaxAgeDays * DAY_MS,
    tctoken: tctokenMaxAgeDays * DAY_MS,
    "sender-key": senderKeyMaxAgeDays * DAY_MS,
    session: sessionMaxAgeDays * DAY_MS
  };
  const entries = await scan(folder);
  const removed = {};
  let freedBytes = 0;
  for (const e of entries) {
    const limit = maxAgeMs[e.type];
    if (!limit || limit <= 0) continue;
    if (now - e.mtimeMs < limit) continue;
    if (!dryRun) {
      try {
        await (0, import_promises.unlink)((0, import_path.join)(folder, e.name));
      } catch {
        continue;
      }
    }
    removed[e.type] = (removed[e.type] ?? 0) + 1;
    freedBytes += e.size;
  }
  return { dryRun, removed, removedFiles: Object.values(removed).reduce((a, b) => a + b, 0), freedBytes };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getAuthStateStats,
  pruneAuthState
});
