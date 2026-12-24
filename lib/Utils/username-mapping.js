"use strict";
// IDAM-Baileys — persistent username <-> LID mapping store.
// Pattern ported from Elaina-Baileys UsernameMappingStore: pairs are kept in
// an LRU memory layer on top of the Signal key store (category
// 'username-mapping'), so lookups survive restarts without extra queries.
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsernameMappingStore = void 0;
const { normalizeUsername } = require('./username');

const userPart = (jid) => String(jid || '').split('@')[0].split(':')[0];
const withLidServer = (jid) => {
    const u = userPart(jid);
    return u ? `${u}@lid` : null;
};

class UsernameMappingStore {
    constructor(keyStore, { maxSize = 1000, logger } = {}) {
        if (!keyStore || typeof keyStore.get !== 'function' || typeof keyStore.set !== 'function') {
            throw new Error('UsernameMappingStore needs a Signal key store with get/set');
        }
        this.store = keyStore;
        this.logger = logger;
        this.maxSize = Math.max(1, maxSize);
        this._byUsername = new Map(); // username -> lidJid   (LRU, insertion order)
        this._byLid = new Map();       // lidUser -> username (LRU)
    }
    _touch(map, key, value) {
        if (map.has(key)) map.delete(key);
        map.set(key, value);
        while (map.size > this.maxSize) map.delete(map.keys().next().value);
    }
    async _persist(kind, key, value) {
        try { await this.store.set({ 'username-mapping': { [`${kind}:${key}`]: value } }); }
        catch (e) { this.logger?.warn?.({ err: e?.message }, 'username-mapping: persist failed'); }
    }
    async getLIDForUsername(username) {
        const name = normalizeUsername(String(username || ''));
        if (!name) return null;
        if (this._byUsername.has(name)) return this._byUsername.get(name);
        const data = await this.store.get('username-mapping', [`u:${name}`]).catch(() => ({}));
        const lid = data?.[`u:${name}`] || null;
        if (lid) { this._touch(this._byUsername, name, lid); this._touch(this._byLid, userPart(lid), name); }
        return lid;
    }
    async getUsernameForLID(lidJid) {
        const u = userPart(lidJid);
        if (!u) return null;
        if (this._byLid.has(u)) return this._byLid.get(u);
        const data = await this.store.get('username-mapping', [`l:${u}`]).catch(() => ({}));
        const name = data?.[`l:${u}`] || null;
        if (name) { this._touch(this._byLid, u, name); this._touch(this._byUsername, name, withLidServer(lidJid)); }
        return name;
    }
    async storeMapping(username, lidJid) {
        const name = normalizeUsername(String(username || ''));
        const lid = withLidServer(lidJid);
        if (!name || !lid) return false;
        this._touch(this._byUsername, name, lid);
        this._touch(this._byLid, userPart(lid), name);
        await this._persist('u', name, lid);
        await this._persist('l', userPart(lid), name);
        return true;
    }
    async storeMappings(pairs) {
        let n = 0;
        for (const p of pairs || []) {
            const username = p.username || p.name;
            const lid = p.lid || p.lidJid;
            if (username && lid && await this.storeMapping(username, lid)) n++;
        }
        return n;
    }
    async removeByUsername(username) {
        const name = normalizeUsername(String(username || ''));
        const lid = await this.getLIDForUsername(name);
        this._byUsername.delete(name);
        if (lid) this._byLid.delete(userPart(lid));
        try { await this.store.set({ 'username-mapping': { [`u:${name}`]: null, ...(lid ? { [`l:${userPart(lid)}`]: null } : {}) } }); } catch {}
        return !!lid;
    }
    clearCache() { this._byUsername.clear(); this._byLid.clear(); }
    get size() { return this._byUsername.size; }
}
exports.UsernameMappingStore = UsernameMappingStore;
exports.createUsernameMappingStore = (keyStore, opts) => new UsernameMappingStore(keyStore, opts);
