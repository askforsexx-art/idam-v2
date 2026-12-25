// Clean-room implementation (semantics from baileys-antiban
// topologyThrottler, MIT) for IDAM-Baileys Batch J-13. Contact-graph risk
// assessment: cold contacts without mutual groups or replies are throttled
// hardest, warm contacts pass through.
'use strict';

class TopologyThrottler {
  constructor(config = {}) {
    this.maxNewContactsPerHour = config.maxNewContactsPerHour ?? 10;
    this.maxColdContactsPerDay = config.maxColdContactsPerDay ?? 30;
    this.now = config.now || (() => Date.now());
    this.contacts = new Map();
    this.newContactSends = [];
  }

  assessContact(jid, context = {}) {
    const key = String(jid || '');
    const known = this.contacts.get(key);
    const reasons = [];
    let score = 50;

    if (known?.blocked) {
      return { risk: 'CRITICAL', score: 100, reasons: ['contact previously blocked this account'], recommendedDelayMs: Infinity, allowed: false };
    }
    if (known?.replied) {
      score -= 35;
      reasons.push('contact has replied before');
    }
    if (known?.sentCount > 0) {
      score -= 15;
      reasons.push('we have messaged this contact before');
    }
    if (context.inAddressBook) {
      score -= 20;
      reasons.push('contact is in the address book');
    }
    const mutual = context.mutualGroups ?? known?.mutualGroups ?? 0;
    if (mutual > 0) {
      score -= Math.min(25, mutual * 8);
      reasons.push(`${mutual} mutual group(s)`);
    }
    if (context.sourceGroup) {
      score -= 10;
      reasons.push('contact met in a shared group');
    }
    if (!known && !context.inAddressBook && mutual === 0 && !context.sourceGroup) {
      score += 30;
      reasons.push('cold contact: no mutual groups, not in address book');
    }
    score = Math.max(0, Math.min(100, score));

    const risk = score >= 80 ? 'CRITICAL' : score >= 55 ? 'HIGH' : score >= 30 ? 'MEDIUM' : 'LOW';
    const recommendedDelayMs = risk === 'CRITICAL' ? 300000 : risk === 'HIGH' ? 120000 : risk === 'MEDIUM' ? 30000 : risk === 'LOW' ? 3000 : 0;
    return { risk, score, reasons, recommendedDelayMs, allowed: risk !== 'CRITICAL' };
  }

  touch(key) {
    if (!this.contacts.has(key)) {
      this.contacts.set(key, { jid: key, sentCount: 0, replied: false, blocked: false, firstSeenAt: this.now(), lastSentAt: null, mutualGroups: 0 });
    }
    return this.contacts.get(key);
  }

  recordSent(jid, sourceGroup) {
    const key = String(jid || '');
    const entry = this.touch(key);
    const isNew = entry.sentCount === 0;
    entry.sentCount++;
    entry.lastSentAt = this.now();
    if (sourceGroup)
      entry.sourceGroup = sourceGroup;
    if (isNew)
      this.newContactSends.push(this.now());
    this.pruneNew();
  }

  recordReplied(jid) {
    const entry = this.touch(String(jid || ''));
    entry.replied = true;
  }

  recordBlocked(jid) {
    const entry = this.touch(String(jid || ''));
    entry.blocked = true;
  }

  pruneNew() {
    const cutoff = this.now() - 24 * 60 * 60 * 1000;
    while (this.newContactSends.length && this.newContactSends[0] < cutoff)
      this.newContactSends.shift();
  }

  canSendToNewContact() {
    this.pruneNew();
    const now = this.now();
    const lastHour = this.newContactSends.filter((t) => t >= now - 60 * 60 * 1000).length;
    if (lastHour >= this.maxNewContactsPerHour) {
      const oldest = this.newContactSends.find((t) => t >= now - 60 * 60 * 1000);
      return { allowed: false, reason: 'new-contact hourly cap reached', retryAfterMs: oldest ? Math.max(0, oldest + 60 * 60 * 1000 - now) : 60000 };
    }
    if (this.newContactSends.length >= this.maxColdContactsPerDay) {
      const oldest = this.newContactSends[0];
      return { allowed: false, reason: 'cold-contact daily cap reached', retryAfterMs: oldest ? Math.max(0, oldest + 24 * 60 * 60 * 1000 - now) : 300000 };
    }
    return { allowed: true };
  }

  getTopologyStats() {
    this.pruneNew();
    const now = this.now();
    return {
      trackedContacts: this.contacts.size,
      blockedContacts: [...this.contacts.values()].filter((c) => c.blocked).length,
      repliedContacts: [...this.contacts.values()].filter((c) => c.replied).length,
      newContactsLastHour: this.newContactSends.filter((t) => t >= now - 60 * 60 * 1000).length,
      newContactsLastDay: this.newContactSends.length,
      maxNewContactsPerHour: this.maxNewContactsPerHour,
      maxColdContactsPerDay: this.maxColdContactsPerDay,
    };
  }

  exportState() {
    return {
      contacts: [...this.contacts.values()],
      newContactSends: [...this.newContactSends],
    };
  }

  importState(state) {
    if (!state || typeof state !== 'object')
      return false;
    this.contacts = new Map((state.contacts || []).map((c) => [c.jid, c]));
    this.newContactSends = [...(state.newContactSends || [])];
    return true;
  }
}

module.exports = { TopologyThrottler };
