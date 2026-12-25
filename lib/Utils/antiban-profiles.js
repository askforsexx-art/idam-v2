// Clean-room implementation (semantics from baileys-antiban profiles, MIT)
// for IDAM-Baileys Batch J-13. JID-kind helpers and group rate-limit scaling.
'use strict';

const isGroup = (jid) => typeof jid === 'string' && jid.endsWith('@g.us');
const isNewsletter = (jid) => typeof jid === 'string' && jid.endsWith('@newsletter');
const isBroadcast = (jid) => typeof jid === 'string' && (jid === 'status@broadcast' || jid.endsWith('@broadcast'));

const shouldUseGroupProfile = (jid) => isGroup(jid);

function applyGroupMultiplier(limits, multiplier) {
  const out = { ...limits };
  for (const key of Object.keys(out)) {
    if (typeof out[key] === 'number')
      out[key] = Math.max(1, Math.floor(out[key] * multiplier));
  }
  return out;
}

module.exports = {
  isGroup,
  isNewsletter,
  isBroadcast,
  isGroupJid: isGroup,
  isNewsletterJid: isNewsletter,
  isBroadcastJid: isBroadcast,
  shouldUseGroupProfile,
  applyGroupMultiplier,
};
