// Clean-room implementation (semantics from baileys-antiban lidFirstResolver,
// MIT) for IDAM-Baileys Batch J-13. LID-first resolution: prefer the @lid
// identity and only fall back to the phone number; can bootstrap mappings
// from an existing multi-file auth directory (lid-mapping-*.json) and learn
// passively from messages.upsert events.
'use strict';

const fs = require('fs');
const path = require('path');
const { LidResolver, toLidJid, toPnJid } = require('./lid-resolver');

class LidFirstResolver extends LidResolver {
  constructor(config = {}) {
    super({ ...config, canonical: 'lid' });
  }

  loadFromAuthDir(authDir) {
    let learned = 0;
    let names = [];
    try {
      names = fs.readdirSync(authDir);
    } catch {
      return 0;
    }
    for (const name of names) {
      if (!/^lid-mapping.*\.json$/i.test(name))
        continue;
      try {
        const raw = JSON.parse(fs.readFileSync(path.join(authDir, name), 'utf8'));
        const entries = Array.isArray(raw) ? raw : [raw];
        for (const e of entries) {
          if (!e || typeof e !== 'object')
            continue;
          const lid = e.lid || e.id;
          const pn = e.pn || e.phoneNumber || e.phone || e.jid;
          if (this.learn({ lid, pn, phone: e.phone })) {
            learned++;
            this.learnedFromEvents++;
          }
        }
      } catch {}
    }
    return learned;
  }

  learnFromEvent(event) {
    const messages = event?.messages || event?.message?.messages || (Array.isArray(event) ? event : []);
    let learned = 0;
    for (const msg of messages) {
      const key = msg?.key || {};
      const lid = key.participantLid || key.remoteJidLid || (String(key.participant || '').endsWith('@lid') ? key.participant : null) || (String(key.remoteJid || '').endsWith('@lid') ? key.remoteJid : null);
      const pn = key.participantPn || key.remoteJidPn || key.participantAlt || key.remoteJidAlt
        || (!String(key.participant || '').endsWith('@lid') ? key.participant : null)
        || (!String(key.remoteJid || '').endsWith('@lid') ? key.remoteJid : null);
      if (lid || pn) {
        if (this.learn({ lid, pn: pn && !String(pn).endsWith('@lid') ? pn : null })) {
          learned++;
          this.learnedFromEvents++;
        }
      }
    }
    return learned;
  }

  resolveToLID(phoneOrJid) {
    if (!phoneOrJid)
      return null;
    const entry = this.getMapping(phoneOrJid);
    this.lookupsServed += entry ? 1 : 0;
    if (!entry) this.lookupMisses++;
    return entry?.lid || (String(phoneOrJid).endsWith('@lid') ? toLidJid(phoneOrJid) : null);
  }

  resolveToPhone(lid) {
    if (!lid)
      return null;
    const entry = this.getMapping(lid);
    this.lookupsServed += entry ? 1 : 0;
    if (!entry) this.lookupMisses++;
    return entry?.pn || entry?.phone || (String(lid).endsWith('@lid') ? null : toPnJid(lid));
  }
}

function createLidFirstResolver(config) {
  return new LidFirstResolver(config);
}

module.exports = {
  LidFirstResolver,
  createLidFirstResolver,
};
