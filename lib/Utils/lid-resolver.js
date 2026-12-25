// Clean-room implementation (semantics from baileys-antiban lidResolver,
// MIT) for IDAM-Baileys Batch J-13. Bidirectional LID <-> PN mapping with
// LRU bounds and optional persistence hooks. Complements the core Signal
// lidMapping (which persists inside the auth store) for embedders that want
// a standalone resolver.
'use strict';

function bareUser(value) {
  return String(value || '').split('@')[0].split(':')[0];
}

function toLidJid(value) {
  if (!value)
    return null;
  const s = String(value);
  return s.includes('@') ? `${bareUser(s)}@lid` : `${bareUser(s)}@lid`;
}

function toPnJid(value) {
  if (!value)
    return null;
  const s = String(value);
  return s.includes('@') ? `${bareUser(s)}@s.whatsapp.net` : `${bareUser(s)}@s.whatsapp.net`;
}

class LidResolver {
  constructor(config = {}) {
    this.canonical = config.canonical === 'lid' ? 'lid' : 'pn';
    this.persistence = config.persistence || null;
    this.maxEntries = config.maxEntries ?? 10000;
    this.byLid = new Map();
    this.byPn = new Map();
    this.learnedFromEvents = 0;
    this.lookupsServed = 0;
    this.lookupMisses = 0;
    this.now = config.now || (() => Date.now());
  }

  learn(input = {}) {
    const lid = input.lid ? toLidJid(input.lid) : null;
    const pn = input.pn ? toPnJid(input.pn) : (input.phone ? toPnJid(input.phone) : null);
    if (!lid && !pn)
      return null;
    const key = lid || pn;
    const existing = this.byLid.get(lid) || this.byPn.get(pn);
    const entry = existing || {
      lid,
      pn,
      phone: pn ? bareUser(pn) : (input.phone || null),
      learnedAt: this.now(),
      seenCount: 0,
    };
    if (lid) entry.lid = lid;
    if (pn) {
      entry.pn = pn;
      entry.phone = bareUser(pn);
    }
    entry.seenCount++;
    if (entry.lid) this.byLid.set(entry.lid, entry);
    if (entry.pn) this.byPn.set(entry.pn, entry);
    this.evict(key);
    return entry;
  }

  evict(exceptKey) {
    while (this.byLid.size > this.maxEntries || this.byPn.size > this.maxEntries) {
      let victim = null;
      for (const entry of this.byLid.values()) {
        if ((entry.lid || entry.pn) !== exceptKey) { victim = entry; break; }
      }
      if (!victim) break;
      if (victim.lid) this.byLid.delete(victim.lid);
      if (victim.pn) this.byPn.delete(victim.pn);
    }
  }

  getMapping(jid) {
    if (!jid)
      return null;
    const s = String(jid);
    if (s.endsWith('@lid'))
      return this.byLid.get(toLidJid(s)) || null;
    if (s.includes('@'))
      return this.byPn.get(toPnJid(s)) || null;
    return this.byLid.get(toLidJid(s)) || this.byPn.get(toPnJid(s)) || null;
  }

  resolveCanonical(jid) {
    if (!jid)
      return jid;
    const entry = this.getMapping(jid);
    if (!entry) {
      this.lookupMisses++;
      return jid;
    }
    this.lookupsServed++;
    if (this.canonical === 'lid')
      return entry.lid || jid;
    return entry.pn || jid;
  }

  getLid(pn) {
    const entry = pn ? this.byPn.get(toPnJid(pn)) : null;
    if (!entry) { this.lookupMisses++; return null; }
    this.lookupsServed++;
    return entry.lid || null;
  }

  getPn(lid) {
    const entry = lid ? this.byLid.get(toLidJid(lid)) : null;
    if (!entry) { this.lookupMisses++; return null; }
    this.lookupsServed++;
    return entry.pn || null;
  }

  learnFromGroupMetadata(participants = []) {
    let learned = 0;
    for (const p of participants || []) {
      const lid = p.lid || p.participantLid || (String(p.id || '').endsWith('@lid') ? p.id : null);
      const pn = p.phoneNumber || p.pn || p.jid || p.id;
      const pnJid = pn && !String(pn).endsWith('@lid') ? pn : null;
      if (this.learn({ lid, pn: pnJid, phone: p.phone })) {
        learned++;
        this.learnedFromEvents++;
      }
    }
    return learned;
  }

  async hydrate() {
    if (!this.persistence?.load)
      return false;
    const data = await this.persistence.load();
    if (!data || typeof data !== 'object')
      return false;
    const entries = Array.isArray(data) ? data : Object.values(data);
    for (const e of entries)
      this.learn(e);
    return true;
  }

  async flush() {
    if (!this.persistence?.save)
      return false;
    const map = {};
    for (const entry of this.byLid.values())
      map[entry.lid] = { ...entry };
    await this.persistence.save(map);
    return true;
  }

  getStats() {
    return {
      totalMappings: this.byLid.size,
      learnedFromEvents: this.learnedFromEvents,
      lookupsServed: this.lookupsServed,
      lookupMisses: this.lookupMisses,
      canonicalForm: this.canonical,
    };
  }

  reset() {
    this.byLid.clear();
    this.byPn.clear();
    this.learnedFromEvents = 0;
    this.lookupsServed = 0;
    this.lookupMisses = 0;
  }

  async destroy() {
    await this.flush().catch(() => {});
    this.reset();
  }
}

module.exports = {
  LidResolver,
  toLidJid,
  toPnJid,
};
