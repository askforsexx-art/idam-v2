// Ported from scrlxrd-baileys (MIT) for IDAM-Baileys Batch J-13.
// The libsignal-node 6.x primitives the deprecated Signal/Group modules were
// written against, kept with their Buffer-returning shapes. The original
// targeted libsignal 7 subpath modules (`libsignal/crypto`, `libsignal/curve`);
// this adaptation implements the symmetric primitives on Node crypto and the
// curve primitives on the `libsignal` build already used by the core.
'use strict';

const crypto = require('crypto');
const { hkdf } = require('../../Utils/crypto');

let libsignalCurve = null;
try {
  libsignalCurve = require('libsignal').curve;
} catch {}

const toBuffer = (bytes) => Buffer.from(bytes.buffer ?? bytes, bytes.byteOffset ?? 0, bytes.byteLength ?? bytes.length);

let warned = false;
function warnDeprecatedGroupModules() {
  if (warned)
    return;
  warned = true;
  process.emitWarning('lib/Signal/Group is deprecated and will be removed in a future major. Group encryption now runs through the socket signalRepository (encryptGroupMessage, decryptGroupMessage, processSenderKeyDistributionMessage) instead.', { type: 'DeprecationWarning', code: 'IDAM_SIGNAL_GROUP' });
}
warnDeprecatedGroupModules();

/** AES-256-CBC, as libsignal's `crypto.encrypt(key, data, iv)`. */
function encrypt(key, data, iv) {
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key), Buffer.from(iv));
  return Buffer.concat([cipher.update(Buffer.from(data)), cipher.final()]);
}

/** AES-256-CBC, as libsignal's `crypto.decrypt(key, data, iv)`. */
function decrypt(key, data, iv) {
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key), Buffer.from(iv));
  return Buffer.concat([decipher.update(Buffer.from(data)), decipher.final()]);
}

/** HMAC-SHA256, as libsignal's `crypto.calculateMAC(key, data)`. */
function calculateMAC(key, data) {
  return crypto.createHmac('sha256', Buffer.from(key)).update(Buffer.from(data)).digest();
}

/** HKDF-SHA256 split into 32-byte chunks, as libsignal's `crypto.deriveSecrets`. */
function deriveSecrets(input, salt, info, chunks = 3) {
  if (chunks < 1 || chunks > 3)
    throw new Error('chunks must be between 1 and 3');
  const result = Buffer.from(hkdf(Buffer.from(input), chunks * 32, { salt: Buffer.from(salt), info: Buffer.from(info).toString('utf8') }));
  const output = [];
  for (let i = 0; i < chunks; i++) {
    output.push(Buffer.from(result.subarray(i * 32, (i + 1) * 32)));
  }
  return output;
}

function curve() {
  if (!libsignalCurve)
    throw new Error('libsignal curve module is not available');
  return libsignalCurve;
}

/** As libsignal's `curve.generateKeyPair()`: `pubKey` carries the 0x05 type byte. */
function generateKeyPair() {
  const pair = curve().generateKeyPair();
  return { pubKey: toBuffer(pair.pubKey ?? pair.public), privKey: toBuffer(pair.privKey ?? pair.private) };
}

function calculateSignature(privKey, message) {
  return toBuffer(curve().calculateSignature(privKey, message));
}

/** True for a valid signature, as libsignal's `curve.verifySignature`. */
function verifySignature(pubKey, message, signature) {
  return curve().verifySignature(pubKey, message, signature);
}

module.exports = {
  warnDeprecatedGroupModules,
  encrypt,
  decrypt,
  calculateMAC,
  deriveSecrets,
  generateKeyPair,
  calculateSignature,
  verifySignature,
};
