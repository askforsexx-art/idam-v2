// Clean-room implementation (semantics from baileys-antiban
// presenceChoreographer, MIT) for IDAM-Baileys Batch J-13. Circadian
// activity curves plus typing plans / distraction pauses / offline gaps /
// delayed-read decisions, as a pure planner the socket layer can execute.
'use strict';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Smooth circadian activity factor (0..1) for a profile at a given hour.
function getCircadianMultiplier(profile = 'default', date = new Date()) {
  const hour = date.getHours() + date.getMinutes() / 60;
  const gauss = (center, width) => Math.exp(-((hour - center) ** 2) / (2 * width * width));
  switch (profile) {
    case 'always_on':
      return 0.85;
    case 'nightOwl':
      return clamp01(0.15 + 0.7 * gauss(23, 3) + 0.5 * gauss(1, 2) + 0.45 * gauss(15, 4));
    case 'earlyBird':
      return clamp01(0.1 + 0.8 * gauss(8, 3) + 0.5 * gauss(19, 4));
    case 'default':
    default:
      return clamp01(0.12 + 0.75 * gauss(11, 4) + 0.6 * gauss(20, 3));
  }
}

class PresenceChoreographer {
  constructor(config = {}) {
    this.profile = config.profile || 'default';
    this.rng = config.rng || Math.random;
    this.now = config.now || (() => Date.now());
    this.distractionBaseChance = config.distractionBaseChance ?? 0.08;
    this.offlineGapBaseChance = config.offlineGapBaseChance ?? 0.02;
    this.readBaseChance = config.readBaseChance ?? 0.6;
    this.stats = { plansCreated: 0, pausesSuggested: 0, gapsSuggested: 0, readsSuggested: 0, plansExecuted: 0 };
  }

  getCurrentActivityFactor() {
    return getCircadianMultiplier(this.profile, new Date(this.now()));
  }

  shouldPauseForDistraction() {
    const factor = this.getCurrentActivityFactor();
    const chance = this.distractionBaseChance * (1.6 - factor);
    if (this.rng() < chance) {
      this.stats.pausesSuggested++;
      const durationMs = Math.round((5 + this.rng() * 20) * 60 * 1000 * (1.4 - factor));
      return { pause: true, durationMs };
    }
    return { pause: false, durationMs: 0 };
  }

  shouldTakeOfflineGap() {
    const factor = this.getCurrentActivityFactor();
    const chance = this.offlineGapBaseChance * (1.8 - factor);
    if (this.rng() < chance) {
      this.stats.gapsSuggested++;
      const durationMs = Math.round((20 + this.rng() * 90) * 60 * 1000 * (1.4 - factor));
      return { offline: true, durationMs };
    }
    return { offline: false, durationMs: 0 };
  }

  shouldMarkRead() {
    const factor = this.getCurrentActivityFactor();
    const chance = this.readBaseChance * (0.4 + factor);
    if (this.rng() < chance) {
      this.stats.readsSuggested++;
      const delayMs = Math.round(2000 + this.rng() * 60000 * (1.2 - factor));
      return { mark: true, delayMs };
    }
    return { mark: false, delayMs: 0 };
  }

  computeTypingPlan(messageLength = 0) {
    const factor = Math.max(0.15, this.getCurrentActivityFactor());
    const total = Math.round(Math.min(8000, Math.max(400, (messageLength || 0) * 35 / factor)));
    const steps = [];
    let remaining = total;
    const bursts = messageLength > 300 ? 3 : messageLength > 80 ? 2 : 1;
    for (let i = 0; i < bursts; i++) {
      const share = i === bursts - 1 ? remaining : Math.round(total / bursts);
      steps.push({ action: 'composing', durationMs: share });
      remaining -= share;
      if (i < bursts - 1) {
        steps.push({ action: 'paused', durationMs: Math.round(800 + this.rng() * 2400) });
      }
    }
    this.stats.plansCreated++;
    return steps;
  }

  async executeTypingPlan(sock, jid, plan, options = {}) {
    const scale = options.scale ?? 1;
    const wait = options.wait || ((ms) => new Promise((r) => setTimeout(r, ms)));
    for (const step of plan || []) {
      if (options.signal?.aborted)
        break;
      try {
        await sock.sendPresenceUpdate(step.action === 'paused' ? 'paused' : 'composing', jid);
      } catch {}
      await wait(Math.max(0, Math.round(step.durationMs * scale)));
    }
    try {
      await sock.sendPresenceUpdate('paused', jid);
    } catch {}
    this.stats.plansExecuted++;
  }

  getStats() {
    return { ...this.stats };
  }

  reset() {
    this.stats = { plansCreated: 0, pausesSuggested: 0, gapsSuggested: 0, readsSuggested: 0, plansExecuted: 0 };
  }
}

module.exports = {
  PresenceChoreographer,
  getCircadianMultiplier,
};
