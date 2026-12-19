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
var ttl_cache_exports = {};
__export(ttl_cache_exports, {
  TTLCache: () => TTLCache,
  default: () => ttl_cache_default
});
module.exports = __toCommonJS(ttl_cache_exports);
var import_lru_cache = require("lru-cache");
var import_Defaults = require("../Defaults/index.js");
const asKey = (key) => typeof key === "string" ? key : String(key);
const toMilliseconds = (seconds) => {
  const value = Number(seconds);
  return Number.isFinite(value) && value > 0 ? Math.round(value * 1e3) : 0;
};
class TTLCache {
  #store;
  #ttl;
  #hits = 0;
  #misses = 0;
  constructor({ stdTTL = 0, maxKeys, max, ttl } = {}) {
    this.#ttl = ttl !== void 0 ? Number(ttl) || 0 : toMilliseconds(stdTTL);
    const limit = Number(max ?? maxKeys);
    this.#store = new import_lru_cache.LRUCache({
      max: Number.isFinite(limit) && limit > 0 ? limit : import_Defaults.DEFAULT_CACHE_MAX_KEYS,
      ...this.#ttl ? { ttl: this.#ttl } : {}
    });
  }
  get(key) {
    const value = this.#store.get(asKey(key));
    if (value === void 0) {
      this.#misses += 1;
    } else {
      this.#hits += 1;
    }
    return value;
  }
  set(key, value, ttl) {
    const override = toMilliseconds(ttl);
    this.#store.set(asKey(key), value, override ? { ttl: override } : void 0);
    return true;
  }
  has(key) {
    return this.#store.has(asKey(key));
  }
  del(keys) {
    const list = Array.isArray(keys) ? keys : [keys];
    let removed = 0;
    for (const key of list) {
      if (this.#store.delete(asKey(key))) {
        removed += 1;
      }
    }
    return removed;
  }
  take(key) {
    const value = this.get(key);
    this.del(key);
    return value;
  }
  mget(keys) {
    const found = {};
    for (const key of Array.isArray(keys) ? keys : [keys]) {
      const value = this.get(key);
      if (value !== void 0) {
        found[key] = value;
      }
    }
    return found;
  }
  mset(list) {
    for (const item of list ?? []) {
      this.set(item.key, item.value ?? item.val, item.ttl);
    }
    return true;
  }
  keys() {
    return [...this.#store.keys()];
  }
  flushAll() {
    this.#store.clear();
    this.#hits = 0;
    this.#misses = 0;
  }
  getStats() {
    return { hits: this.#hits, misses: this.#misses, keys: this.#store.size, ksize: 0, vsize: 0 };
  }
  close() {
    this.#store.clear();
  }
  on() {
    return this;
  }
  off() {
    return this;
  }
  removeAllListeners() {
    return this;
  }
  get size() {
    return this.#store.size;
  }
}
var ttl_cache_default = TTLCache;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  TTLCache
});
