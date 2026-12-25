// Ported from rafz (MIT) for IDAM-Baileys Batch J-13.
// VoIP E2E rekey payload decoding. The E2eRekeyPayload / RekeyKeyType
// schemas are not present in the current WAProto build, so decoding
// returns null unless a future proto build provides them.
'use strict';

let VOIP_REKEY_AVAILABLE = false;
let rekeyProto = null;
try {
  const root = require('../../WAProto');
  const proto = root.proto || root;
  if (proto.RekeyKeyType || proto.E2eRekeyPayload) {
    VOIP_REKEY_AVAILABLE = true;
    rekeyProto = proto;
  }
} catch {}

function isVoipRekeyAvailable() {
  return VOIP_REKEY_AVAILABLE;
}

function decodeE2eRekeyPayload(buf, options = {}) {
  const strict = options.strict ?? (process.env.IDAM_VOIP_STRICT === '1' || process.env.RAFZ_VOIP_STRICT === '1');
  if (VOIP_REKEY_AVAILABLE && rekeyProto && rekeyProto.E2eRekeyPayload) {
    return rekeyProto.E2eRekeyPayload.decode(buf);
  }
  if (strict) {
    throw new Error('E2eRekeyPayload schema not available in this WAProto build');
  }
  return null;
}

module.exports = {
  VOIP_REKEY_AVAILABLE,
  decodeE2eRekeyPayload,
  isVoipRekeyAvailable,
};
