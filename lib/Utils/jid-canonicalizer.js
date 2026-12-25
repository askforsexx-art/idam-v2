// Clean-room implementation (semantics from baileys-antiban
// jidCanonicalizer, MIT) for IDAM-Baileys Batch J-13. Canonicalizes target
// JIDs (device suffix stripping + learned LID<->PN mapping) so per-contact
// accounting does not split one human across their PN and LID identities.
'use strict';

const { LidResolver, toLidJid, toPnJid } = require('./lid-resolver');

function normalizeJid(jid) {
  if (!jid || typeof jid !== 'string')
    return jid;
  const [user, server] = jid.split('@');
  if (!server)
    return jid;
  return `${user.split(':')[0]}@${server}`;
}

class JidCanonicalizer {
  constructor(config = {}) {
    this.resolver = config.resolver || new LidResolver({ canonical: config.canonical });
    this.external = config.lidResolver || config.externalResolver || null;
    this.maxCache = config.maxCache ?? 10000;
    this.cache = new Map();
    this.lookups = 0;
    this.hits = 0;
    this.misses = 0;
  }

  learn(lid, pn) {
    if (lid || pn)
      this.resolver.learn({ lid, pn });
    this.cache.clear();
  }

  canonicalizeTarget(jid) {
    const normalized = normalizeJid(jid);
    if (!normalized || typeof normalized !== 'string')
      return normalized;
    const cached = this.cache.get(normalized);
    if (cached) {
      this.lookups++;
      this.hits++;
      return cached;
    }
    this.lookups++;
    let result = normalized;
    if (this.resolver) {
      result = this.resolver.resolveCanonical(normalized);
    }
    if (result === normalized)
      this.misses++;
    else
      this.hits++;
    if (this.cache.size >= this.maxCache)
      this.cache.clear();
    this.cache.set(normalized, result);
    return result;
  }

  canonicalKey(jid) {
    const canonical = this.canonicalizeTarget(jid);
    return String(canonical || '').split('@')[0].split(':')[0];
  }

  async resolveCanonical(jid) {
    const sync = this.canonicalizeTarget(jid);
    if (sync && sync !== normalizeJid(jid))
      return sync;
    if (!this.external)
      return sync;
    try {
      if (String(jid).endsWith('@lid') && this.external.getPn) {
        const pn = await this.external.getPn(toLidJid(jid));
        if (pn) { this.learn(jid, pn); return toPnJid(pn); }
      } else if (this.external.getLid) {
        const lid = await this.external.getLid(normalizeJid(jid));
        if (lid) { this.learn(lid, jid); return lid; }
      }
    } catch {}
    return sync;
  }

  onIncomingEvent(upsert) {
    for (const msg of upsert?.messages || []) {
      const key = msg?.key || {};
      const lid = key.participantLid || key.remoteJidLid || (String(key.participant || '').endsWith('@lid') ? key.participant : null);
      const pn = key.participantPn || key.participantAlt || (!String(key.participant || '').endsWith('@lid') ? key.participant : null);
      if (lid || pn)
        this.learn(lid, pn);
    }
  }

  learnFromGroupMetadata(participants = []) {
    const learned = this.resolver.learnFromGroupMetadata(participants);
    if (learned)
      this.cache.clear();
    return learned;
  }

  onMessageUpdate(updates = []) {
    for (const u of updates || []) {
      const key = u?.key || {};
      const lid = key.participantLid || (String(key.participant || '').endsWith('@lid') ? key.participant : null);
      const pn = key.participantPn || key.participantAlt || (!String(key.participant || '').endsWith('@lid') ? key.participant : null);
      if (lid || pn)
        this.learn(lid, pn);
    }
  }

  getStats() {
    return {
      totalMappings: this.resolver.getStats().totalMappings,
      cacheSize: this.cache.size,
      lookups: this.lookups,
      hits: this.hits,
      misses: this.misses,
    };
  }

  destroy() {
    this.cache.clear();
    this.resolver.reset?.();
  }
}

module.exports = { JidCanonicalizer, normalizeJid };
