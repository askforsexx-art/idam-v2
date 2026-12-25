// Clean-room implementation (semantics from baileys-antiban
// instanceCoordinator, MIT) for IDAM-Baileys Batch J-13. Shared-file send
// slots across processes so a fleet of bot instances stays inside one
// combined rate budget.
'use strict';

const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

class InstanceCoordinator {
  constructor(config = {}) {
    if (!config.sharedFilePath)
      throw new Error('InstanceCoordinator: sharedFilePath is required');
    this.sharedFilePath = config.sharedFilePath;
    this.instanceId = config.instanceId || randomUUID();
    this.poolMaxPerMinute = config.poolMaxPerMinute ?? 20;
    this.poolMaxPerHour = config.poolMaxPerHour ?? 500;
    this.poolExhaustedDelayMs = config.poolExhaustedDelayMs ?? 5000;
    this.staleThresholdMs = config.staleThresholdMs ?? 120000;
    this.now = config.now || (() => Date.now());
  }

  readState() {
    try {
      const raw = fs.readFileSync(this.sharedFilePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object')
        return { sends: [], updatedAt: 0 };
      if (this.now() - (parsed.updatedAt || 0) > this.staleThresholdMs && parsed.updatedAt)
        return { sends: [], updatedAt: parsed.updatedAt };
      return { sends: Array.isArray(parsed.sends) ? parsed.sends : [], updatedAt: parsed.updatedAt || 0 };
    } catch {
      return { sends: [], updatedAt: 0 };
    }
  }

  writeState(sends) {
    const dir = path.dirname(this.sharedFilePath);
    fs.mkdirSync(dir, { recursive: true });
    const tmp = `${this.sharedFilePath}.tmp-${process.pid}-${this.instanceId}`;
    fs.writeFileSync(tmp, JSON.stringify({ sends, updatedAt: this.now() }));
    fs.renameSync(tmp, this.sharedFilePath);
  }

  prune(sends) {
    const cutoff = this.now() - 60 * 60 * 1000;
    return sends.filter((t) => t >= cutoff);
  }

  counts(sends) {
    const now = this.now();
    return {
      lastMinute: sends.filter((t) => t >= now - 60 * 1000).length,
      lastHour: sends.length,
    };
  }

  tryAcquireSlot() {
    const state = this.readState();
    const sends = this.prune(state.sends);
    const { lastMinute, lastHour } = this.counts(sends);
    if (lastMinute >= this.poolMaxPerMinute) {
      const oldest = sends.find((t) => t >= this.now() - 60 * 1000);
      return { allowed: false, retryAfterMs: oldest ? Math.max(0, oldest + 60 * 1000 - this.now()) : this.poolExhaustedDelayMs };
    }
    if (lastHour >= this.poolMaxPerHour) {
      const oldest = sends[0];
      return { allowed: false, retryAfterMs: oldest ? Math.max(0, oldest + 60 * 60 * 1000 - this.now()) : this.poolExhaustedDelayMs };
    }
    sends.push(this.now());
    this.writeState(sends);
    return { allowed: true };
  }

  recordSend() {
    return this.tryAcquireSlot();
  }

  async acquireSlot({ timeoutMs = 30000, pollMs = 250 } = {}) {
    const deadline = this.now() + timeoutMs;
    for (;;) {
      const res = this.tryAcquireSlot();
      if (res.allowed)
        return res;
      if (this.now() >= deadline)
        return res;
      const wait = Math.min(pollMs, res.retryAfterMs || pollMs, Math.max(1, deadline - this.now()));
      await new Promise((r) => setTimeout(r, wait));
    }
  }

  syncLocalLimiter(rateLimiter) {
    try {
      const state = this.readState();
      const sends = this.prune(state.sends);
      if (rateLimiter && typeof rateLimiter.injectTimestamps === 'function')
        rateLimiter.injectTimestamps(sends);
    } catch {}
  }

  getStats() {
    const state = this.readState();
    const sends = this.prune(state.sends);
    const { lastMinute, lastHour } = this.counts(sends);
    return {
      poolSendsLastMinute: lastMinute,
      poolSendsLastHour: lastHour,
      poolMaxPerMinute: this.poolMaxPerMinute,
      poolMaxPerHour: this.poolMaxPerHour,
      poolUtilization: this.poolMaxPerMinute ? Math.min(1, lastMinute / this.poolMaxPerMinute) : 0,
      coordinationFilePath: this.sharedFilePath,
      instanceId: this.instanceId,
    };
  }
}

module.exports = { InstanceCoordinator };
