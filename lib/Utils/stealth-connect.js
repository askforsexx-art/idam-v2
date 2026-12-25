// Clean-room implementation (semantics from baileys-antiban stealthConnect,
// MIT) for IDAM-Baileys Batch J-13. Realistic browser tuples for the pairing
// handshake, a quiet-connect socket config, and a gradual presence ramp so a
// fresh session does not broadcast `available` the instant it appears.
'use strict';

const STEALTH_BROWSER_POOL = Object.freeze([
  ['Mac OS', 'Chrome', '120.0.6099.109'],
  ['Mac OS', 'Safari', '17.2.1'],
  ['Windows', 'Chrome', '121.0.6167.85'],
  ['Windows', 'Firefox', '122.0'],
  ['Windows', 'Edge', '120.0.2210.144'],
  ['Linux', 'Chrome', '120.0.6099.109'],
  ['Linux', 'Firefox', '122.0'],
  ['Ubuntu', 'Chrome', '121.0.6167.85'],
]);

class AbortError extends Error {
  constructor(message = 'stealth presence ramp aborted') {
    super(message);
    this.name = 'AbortError';
  }
}

function selectStealthBrowser(opts = {}) {
  const rng = opts.random || Math.random;
  if (Array.isArray(opts.browser) && opts.browser.length === 3)
    return [...opts.browser];
  const base = STEALTH_BROWSER_POOL[Math.floor(rng() * STEALTH_BROWSER_POOL.length)];
  if (opts.os)
    return [opts.os, base[1], base[2]];
  return [...base];
}

function getStealthSocketConfig(opts = {}) {
  return {
    markOnlineOnConnect: false,
    browser: selectStealthBrowser(opts),
  };
}

async function rampPresence(sock, options = {}) {
  const steps = options.steps ?? ['unavailable', 'composing', 'available'];
  const intervalMs = options.intervalMs ?? 2000;
  const wait = options.wait || ((ms) => new Promise((r) => setTimeout(r, ms)));
  const jid = options.jid;
  let applied = 0;
  for (let i = 0; i < steps.length; i++) {
    if (options.signal?.aborted)
      throw new AbortError();
    const presence = steps[i];
    if (jid)
      await sock.sendPresenceUpdate(presence, jid);
    else
      await sock.sendPresenceUpdate(presence);
    applied++;
    if (i < steps.length - 1)
      await wait(intervalMs);
  }
  return applied;
}

module.exports = {
  STEALTH_BROWSER_POOL,
  AbortError,
  selectStealthBrowser,
  getStealthSocketConfig,
  rampPresence,
};
