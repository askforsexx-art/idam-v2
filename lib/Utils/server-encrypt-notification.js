// Ported from Toxic-Baileys (MIT) for IDAM-Baileys Batch J-13.
// Extracted form of the encrypt-notification pre-key handling that
// lib/Socket/messages-recv.js performs inline; exported here as a reusable
// helper for embedders that drive the handler themselves.
'use strict';

const { MIN_PREKEY_COUNT, INITIAL_PREKEY_COUNT } = require('../Defaults');
// getBinaryNodeChild is resolved at call time: this module sits in the
// Utils barrel, which WABinary/generic-utils loads while WABinary is still
// partially initializing (circular), so top-level destructuring could
// permanently capture undefined.
const WABinary = require('../WABinary');

const getPreKeyRefillCount = (currentCount) => {
  const base = INITIAL_PREKEY_COUNT || 812;
  const remaining = base - currentCount;
  return Math.max(1, Math.min(base, remaining));
};

async function handleServerEncryptNotification(node, ctx) {
  const { uploadPreKeys, inFlightPreKeyLow, logger } = ctx;
  const stanzaId = node.attrs.id;
  if (stanzaId && inFlightPreKeyLow.has(stanzaId)) {
    return { action: 'in_flight' };
  }
  const countChild = WABinary.getBinaryNodeChild(node, 'count');
  if (countChild) {
    const count = +countChild.attrs.value;
    const shouldUploadMorePreKeys = count < MIN_PREKEY_COUNT;
    logger.debug({ count, shouldUploadMorePreKeys }, 'recv pre-key count');
    if (shouldUploadMorePreKeys) {
      if (stanzaId)
        inFlightPreKeyLow.add(stanzaId);
      try {
        await uploadPreKeys(getPreKeyRefillCount(count));
      } finally {
        if (stanzaId)
          inFlightPreKeyLow.delete(stanzaId);
      }
    }
    return { action: 'prekey_count', count, uploaded: shouldUploadMorePreKeys };
  }
  return { action: 'none' };
}

module.exports = {
  handleServerEncryptNotification,
  getPreKeyRefillCount,
};
