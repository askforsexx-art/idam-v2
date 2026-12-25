// Clean-room implementation (semantics from baileys-antiban stateExport,
// MIT) for IDAM-Baileys Batch J-13. One portable JSON snapshot of every
// anti-ban module's state, so warm-up/rate-limit/circuit progress survives
// moving a session between hosts or processes.
'use strict';

const ANTIBAN_STATE_VERSION = 1;

function safeCall(fn, fallback = undefined) {
  try {
    const value = fn();
    return value === undefined ? fallback : value;
  } catch {
    return fallback;
  }
}

function exportAntibanState(modules = {}) {
  const snapshot = {
    version: ANTIBAN_STATE_VERSION,
    exportedAt: new Date().toISOString(),
    instanceId: modules.instanceId || null,
  };

  if (modules.warmup && typeof modules.warmup.exportState === 'function')
    snapshot.warmup = safeCall(() => modules.warmup.exportState());
  if (modules.guardian && typeof modules.guardian.getStats === 'function')
    snapshot.guardian = safeCall(() => modules.guardian.getStats());
  if (modules.health && typeof modules.health.getStatus === 'function')
    snapshot.health = safeCall(() => modules.health.getStatus());
  if (modules.rateLimiter) {
    snapshot.rateLimiter = {
      stats: safeCall(() => modules.rateLimiter.getStats?.()),
      knownChats: safeCall(() => (modules.rateLimiter.getKnownChats ? [...modules.rateLimiter.getKnownChats()] : undefined)),
      currentFactor: safeCall(() => modules.rateLimiter.getCurrentFactor?.()),
    };
  }
  if (modules.circuits && typeof modules.circuits.exportState === 'function')
    snapshot.circuits = safeCall(() => modules.circuits.exportState());

  const timelock = modules.timelockGuard || modules.timelock;
  if (timelock && typeof timelock.getState === 'function') {
    snapshot.timelockGuard = safeCall(() => {
      const s = timelock.getState();
      return { ...s, expiresAt: s?.expiresAt instanceof Date ? s.expiresAt.toISOString() : s?.expiresAt };
    });
  }
  if (modules.messageRegistry && typeof modules.messageRegistry.exportState === 'function')
    snapshot.messageRegistry = safeCall(() => modules.messageRegistry.exportState());
  if (modules.topologyThrottler && typeof modules.topologyThrottler.exportState === 'function')
    snapshot.topologyThrottler = safeCall(() => modules.topologyThrottler.exportState());
  if (modules.reputationVoucher && typeof modules.reputationVoucher.exportState === 'function')
    snapshot.reputationVoucher = safeCall(() => modules.reputationVoucher.exportState());
  if (modules.engagementScores)
    snapshot.engagementScores = modules.engagementScores instanceof Map
      ? Object.fromEntries(modules.engagementScores)
      : { ...modules.engagementScores };

  return snapshot;
}

function importAntibanState(snapshot, modules = {}) {
  const applied = [];
  const skipped = [];
  if (!snapshot || typeof snapshot !== 'object')
    return { applied, skipped: ['invalid-snapshot'] };

  const applySimple = (name, target) => {
    if (!target)
      return void skipped.push(name);
    const data = snapshot[name];
    if (data === undefined)
      return void skipped.push(name);
    try {
      if (typeof target.importState === 'function') {
        target.importState(data);
        applied.push(name);
      } else if (typeof target.setState === 'function') {
        target.setState(data);
        applied.push(name);
      } else if (typeof target.restoreState === 'function') {
        target.restoreState(data);
        applied.push(name);
      } else {
        skipped.push(name);
      }
    } catch {
      skipped.push(name);
    }
  };

  applySimple('warmup', modules.warmup);
  applySimple('messageRegistry', modules.messageRegistry);
  applySimple('topologyThrottler', modules.topologyThrottler);
  applySimple('reputationVoucher', modules.reputationVoucher);
  applySimple('circuits', modules.circuits);

  for (const name of ['guardian', 'health', 'rateLimiter', 'timelockGuard', 'engagementScores']) {
    if (snapshot[name] !== undefined && !modules[name])
      skipped.push(name);
  }

  return { applied, skipped };
}

function serializeAntibanState(modules) {
  return JSON.stringify(exportAntibanState(modules));
}

function deserializeAntibanState(json) {
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

module.exports = {
  ANTIBAN_STATE_VERSION,
  exportAntibanState,
  importAntibanState,
  serializeAntibanState,
  deserializeAntibanState,
};
