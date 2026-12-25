// Clean-room implementation (semantics from baileys-antiban
// reputationVoucher, MIT) for IDAM-Baileys Batch J-13. Established accounts
// ("vouchers") warm up fresh targets through natural-looking 1:1
// conversations, earning the target reputation credit.
'use strict';

const DEFAULT_TEMPLATES = [
  'Hey, are you {name}? We met in the group earlier.',
  'Hi {name}, welcome aboard!',
  'Morning {name} — did you manage to fix that issue?',
  'Nice one {name}, thanks for jumping in earlier.',
];

class ReputationVoucher {
  constructor(config = {}) {
    this.eventsNeeded = config.eventsNeeded ?? 3;
    this.voucherCooldownMs = config.voucherCooldownMs ?? 60 * 60 * 1000;
    this.maxPendingTargets = config.maxPendingTargets ?? 100;
    this.rng = config.rng || Math.random;
    this.now = config.now || (() => Date.now());
    this.vouchers = new Map();
    this.targets = new Map();
    this.events = new Map();
    this.history = [];
  }

  registerVoucher(account = {}) {
    const jid = account.jid;
    if (!jid)
      throw new Error('registerVoucher: jid is required');
    const entry = {
      jid,
      name: account.name || null,
      registeredAt: this.now(),
      lastVouchAt: null,
      vouchesGiven: 0,
      vouchesSucceeded: 0,
      status: 'active',
    };
    this.vouchers.set(jid, { ...this.vouchers.get(jid), ...entry });
    return this.vouchers.get(jid);
  }

  queueTarget(target = {}) {
    const jid = target.jid;
    if (!jid)
      throw new Error('queueTarget: jid is required');
    if (!this.targets.has(jid)) {
      if (this.targets.size >= this.maxPendingTargets)
        this.targets.delete(this.targets.keys().next().value);
      this.targets.set(jid, {
        jid,
        name: target.name || null,
        status: 'pending',
        requestedAt: this.now(),
        vouchesReceived: 0,
        warmupCredit: 0,
      });
    }
    return this.targets.get(jid);
  }

  recordQualifyingEvent(jid) {
    const normalized = String(jid || '');
    this.events.set(normalized, (this.events.get(normalized) || 0) + 1);
    if (!this.targets.has(normalized))
      this.queueTarget({ jid: normalized });
    return this.events.get(normalized);
  }

  targetQualifies(jid) {
    const events = this.events.get(String(jid)) || 0;
    const target = this.targets.get(String(jid));
    if (target?.status === 'vouched')
      return { qualified: false, reason: 'already-vouched' };
    if (target?.status === 'blocked')
      return { qualified: false, reason: 'blocked' };
    if (events >= this.eventsNeeded)
      return { qualified: true };
    return { qualified: false, reason: 'insufficient-events', eventsNeeded: this.eventsNeeded - events };
  }

  getAvailableVoucher() {
    const now = this.now();
    let best = null;
    for (const voucher of this.vouchers.values()) {
      if (voucher.status !== 'active')
        continue;
      if (voucher.lastVouchAt && now - voucher.lastVouchAt < this.voucherCooldownMs)
        continue;
      if (!best || (voucher.lastVouchAt || 0) < (best.lastVouchAt || 0))
        best = voucher;
    }
    return best;
  }

  planVouchConversation(voucherJid, targetJid) {
    const target = this.targets.get(String(targetJid)) || this.queueTarget({ jid: targetJid });
    const name = target.name || 'there';
    const pick = () => DEFAULT_TEMPLATES[Math.floor(this.rng() * DEFAULT_TEMPLATES.length)].replace('{name}', name);
    const steps = [
      { from: 'voucher', jid: voucherJid, text: pick(), delayMs: 0 },
      { from: 'target', jid: targetJid, text: `Hey! Yeah that's me, hi ${this.vouchers.get(String(voucherJid))?.name || 'there'}`, delayMs: Math.round(30000 + this.rng() * 120000) },
      { from: 'voucher', jid: voucherJid, text: pick(), delayMs: Math.round(60000 + this.rng() * 240000) },
    ];
    const voucher = this.vouchers.get(String(voucherJid));
    if (voucher) {
      voucher.lastVouchAt = this.now();
      voucher.vouchesGiven++;
    }
    const conversation = { voucherJid, targetJid, steps, plannedAt: new Date(this.now()) };
    this.history.push({ ...conversation, outcome: null });
    return conversation;
  }

  recordVouchOutcome(targetJid, success) {
    const target = this.targets.get(String(targetJid));
    if (target) {
      if (success) {
        target.status = 'vouched';
        target.vouchesReceived++;
        target.warmupCredit += 1;
      } else {
        target.status = 'blocked';
      }
    }
    for (let i = this.history.length - 1; i >= 0; i--) {
      if (this.history[i].targetJid === String(targetJid) && this.history[i].outcome === null) {
        this.history[i].outcome = success ? 'success' : 'failed';
        const voucher = this.vouchers.get(String(this.history[i].voucherJid));
        if (voucher && success)
          voucher.vouchesSucceeded++;
        break;
      }
    }
    return target || null;
  }

  calculateWarmupCredit(targetJid) {
    const target = this.targets.get(String(targetJid));
    if (!target)
      return 0;
    return target.warmupCredit || 0;
  }

  getVoucherStats(jid) {
    const voucher = this.vouchers.get(String(jid));
    return voucher ? { ...voucher } : null;
  }

  getPendingTargets() {
    return [...this.targets.values()].filter((t) => t.status === 'pending').map((t) => ({ ...t }));
  }

  getVouchHistory() {
    return this.history.map((h) => ({ ...h }));
  }

  exportState() {
    return {
      vouchers: [...this.vouchers.values()],
      targets: [...this.targets.values()],
      events: [...this.events.entries()],
      history: this.history,
    };
  }

  importState(state) {
    if (!state || typeof state !== 'object')
      return false;
    this.vouchers = new Map((state.vouchers || []).map((v) => [v.jid, v]));
    this.targets = new Map((state.targets || []).map((t) => [t.jid, t]));
    this.events = new Map(state.events || []);
    this.history = state.history || [];
    return true;
  }
}

module.exports = { ReputationVoucher };
