// Clean-room implementation (semantics from baileys-antiban retryTracker,
// MIT) for IDAM-Baileys Batch J-13. Sliding-window retry accounting with
// Bad-MAC loop detection.
'use strict';

const { MessageRetryReason, parseRetryReason, isMacError, getRetryReasonName } = require('./retry-reason');

class RetryReasonTracker {
  constructor(config = {}) {
    this.windowMs = config.windowMs ?? 10 * 60 * 1000;
    this.maxEntries = config.maxEntries ?? 1000;
    this.badMacLoopThreshold = config.badMacLoopThreshold ?? 3;
    this.now = config.now || (() => Date.now());
    this.entries = [];
    this.total = 0;
    this.byReason = new Map();
    this.macTotal = 0;
    this.last = null;
  }

  prune() {
    const cutoff = this.now() - this.windowMs;
    while (this.entries.length && this.entries[0].at < cutoff)
      this.entries.shift();
    if (this.entries.length > this.maxEntries)
      this.entries.splice(0, this.entries.length - this.maxEntries);
  }

  record(reasonInput, meta = {}) {
    const reason = parseRetryReason(reasonInput);
    const at = meta.at ?? this.now();
    const entry = { reason, reasonName: getRetryReasonName(reason), at, jid: meta.jid, messageId: meta.messageId };
    this.entries.push(entry);
    this.total++;
    this.byReason.set(reason, (this.byReason.get(reason) || 0) + 1);
    if (isMacError(reason))
      this.macTotal++;
    this.last = entry;
    this.prune();
    return entry;
  }

  recentByReason(reason) {
    const parsed = parseRetryReason(reason);
    this.prune();
    return this.entries.filter((e) => e.reason === parsed).length;
  }

  isBadMacLoop(threshold = this.badMacLoopThreshold) {
    return this.recentByReason(MessageRetryReason.SignalErrorBadMac) >= threshold || this.recentByReason(MessageRetryReason.SignalErrorInvalidMessage) >= threshold;
  }

  getStats() {
    this.prune();
    const counts = {};
    for (const e of this.entries)
      counts[e.reasonName] = (counts[e.reasonName] || 0) + 1;
    return {
      totalRetries: this.total,
      inWindow: this.entries.length,
      windowMs: this.windowMs,
      countsByReason: counts,
      macErrors: this.macTotal,
      badMacInWindow: this.recentByReason(MessageRetryReason.SignalErrorBadMac),
      isBadMacLoop: this.isBadMacLoop(),
      lastReason: this.last ? this.last.reasonName : null,
      lastRetryAt: this.last ? new Date(this.last.at) : null,
    };
  }

  reset() {
    this.entries = [];
    this.total = 0;
    this.byReason = new Map();
    this.macTotal = 0;
    this.last = null;
  }
}

module.exports = { RetryReasonTracker };
