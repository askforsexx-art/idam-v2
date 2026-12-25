// Clean-room implementation (semantics from baileys-antiban
// sessionStability, MIT) for IDAM-Baileys Batch J-13. Disconnect
// classification plus a 0-100 session stability score and a deaf-session
// (connected but silent) tracker.
'use strict';

const DisconnectCategory = Object.freeze({
  NORMAL: 'normal',
  TRANSIENT: 'transient',
  BAD_MAC: 'bad-mac',
  LOGGED_OUT: 'logged-out',
  RESTRICTED: 'restricted',
  UNKNOWN: 'unknown',
});

function classifyDisconnect(statusCode) {
  const code = Number(statusCode);
  switch (code) {
    case 200:
      return { category: DisconnectCategory.NORMAL, recoverable: false, shouldReconnect: false, statusCode: code };
    case 401:
      return { category: DisconnectCategory.LOGGED_OUT, recoverable: false, shouldReconnect: false, statusCode: code };
    case 403:
      return { category: DisconnectCategory.RESTRICTED, recoverable: false, shouldReconnect: false, statusCode: code };
    case 463:
      return { category: DisconnectCategory.RESTRICTED, recoverable: false, shouldReconnect: false, statusCode: code };
    case 515:
      return { category: DisconnectCategory.TRANSIENT, recoverable: true, shouldReconnect: true, statusCode: code };
    case 400:
    case 408:
    case 428:
    case 500:
    case 501:
    case 503:
      return { category: DisconnectCategory.TRANSIENT, recoverable: true, shouldReconnect: true, statusCode: code };
    default:
      return { category: DisconnectCategory.UNKNOWN, recoverable: true, shouldReconnect: true, statusCode: code };
  }
}

class SessionHealthMonitor {
  constructor(config = {}) {
    this.windowMs = config.windowMs ?? 60 * 60 * 1000;
    this.now = config.now || (() => Date.now());
    this.startedAt = this.now();
    this.disconnects = [];
    this.badMacs = [];
    this.messages = 0;
    this.lastActivityAt = this.now();
    this.score = 100;
  }

  decay() {
    const elapsed = this.now() - this.startedAt;
    const recovery = Math.min(100 - this.score, elapsed / 60000);
    this.score = Math.min(100, this.score + recovery * 0.5);
  }

  recordDisconnect(statusCode) {
    const classification = classifyDisconnect(statusCode);
    const at = this.now();
    this.disconnects.push({ at, ...classification });
    this.lastActivityAt = at;
    if (classification.category === DisconnectCategory.BAD_MAC)
      this.score = Math.max(0, this.score - 15);
    else if (classification.category === DisconnectCategory.LOGGED_OUT || classification.category === DisconnectCategory.RESTRICTED)
      this.score = Math.max(0, this.score - 25);
    else if (classification.recoverable)
      this.score = Math.max(0, this.score - 3);
    this.prune();
    return classification;
  }

  recordBadMac() {
    this.badMacs.push(this.now());
    this.lastActivityAt = this.now();
    this.score = Math.max(0, this.score - 15);
    this.prune();
  }

  recordMessage() {
    this.messages++;
    this.lastActivityAt = this.now();
    this.score = Math.min(100, this.score + 0.1);
  }

  prune() {
    const cutoff = this.now() - this.windowMs;
    while (this.disconnects.length && this.disconnects[0].at < cutoff)
      this.disconnects.shift();
    while (this.badMacs.length && this.badMacs[0] < cutoff)
      this.badMacs.shift();
  }

  getScore() {
    this.decay();
    return Math.round(this.score);
  }

  getStabilityScore() {
    return this.getScore();
  }

  getStats() {
    this.prune();
    return {
      stabilityScore: this.getScore(),
      score: Math.round(this.score),
      disconnectsInWindow: this.disconnects.length,
      badMacErrorsInWindow: this.badMacs.length,
      totalMessages: this.messages,
      uptimeMs: this.now() - this.startedAt,
      lastActivityAt: new Date(this.lastActivityAt),
      windowMs: this.windowMs,
    };
  }
}
// Alias matching the module name.
const SessionStabilityMonitor = SessionHealthMonitor;

class DeafSessionTracker {
  constructor(config = {}) {
    this.thresholdMs = config.thresholdMs ?? 30000;
    this.now = config.now || (() => Date.now());
    this.lastActivityAt = this.now();
    this.activityCount = 0;
  }

  recordActivity() {
    this.lastActivityAt = this.now();
    this.activityCount++;
  }

  check() {
    const silenceMs = this.now() - this.lastActivityAt;
    return {
      deaf: silenceMs >= this.thresholdMs,
      silenceMs,
      thresholdMs: this.thresholdMs,
      lastActivityAt: new Date(this.lastActivityAt),
      activityCount: this.activityCount,
    };
  }

  isDeaf() {
    return this.check().deaf;
  }

  reset() {
    this.lastActivityAt = this.now();
    this.activityCount = 0;
  }
}

module.exports = {
  DisconnectCategory,
  classifyDisconnect,
  SessionHealthMonitor,
  SessionStabilityMonitor,
  DeafSessionTracker,
};
