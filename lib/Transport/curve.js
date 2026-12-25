// Ported from itsliaaa Transport/curve (MIT) for IDAM-Baileys Batch J-13.
// The original delegates to the external `whatsapp-rust-bridge` addon; this
// adaptation lazy-loads that bridge when present and otherwise falls back to
// the libsignal curve implementation already used by the core Signal layer,
// keeping the same Buffer-returning shapes and validation.
'use strict';

let bridge = null;
try {
  bridge = require('whatsapp-rust-bridge');
} catch {}
let libsignalCurve = null;
if (!bridge) {
  try {
    libsignalCurve = require('libsignal').curve;
  } catch {}
}
if (!bridge && !libsignalCurve) {
  throw new Error('Transport/curve: neither whatsapp-rust-bridge nor libsignal curve is available');
}

const ops = bridge || {
  generateKeyPair: () => {
    const kp = libsignalCurve.generateKeyPair();
    return { pubKey: kp.pubKey || kp.public, privKey: kp.privKey || kp.private };
  },
  calculateAgreement: (pubKey, privKey) => libsignalCurve.calculateAgreement(pubKey, privKey),
  calculateSignature: (privKey, message) => libsignalCurve.calculateSignature(privKey, message),
  verifySignature: (pubKey, msg, sig) => libsignalCurve.verifySignature(pubKey, msg, sig),
  getPublicFromPrivateKey: (privKey) => libsignalCurve.getPublicFromPrivateKey(privKey),
};

function validatePrivKey(privKey) {
  if (privKey === undefined) {
    throw new Error('Undefined private key');
  }
  if (!Buffer.isBuffer(privKey)) {
    throw new Error(`Invalid private key type: ${privKey?.constructor?.name ?? typeof privKey}`);
  }
  if (privKey.byteLength != 32) {
    throw new Error(`Incorrect private key length: ${privKey.byteLength}`);
  }
}

function scrubPubKeyFormat(pubKey) {
  if (!Buffer.isBuffer(pubKey)) {
    throw new Error(`Invalid public key type: ${pubKey?.constructor?.name ?? typeof pubKey}`);
  }
  if ((pubKey.byteLength !== 33 || pubKey[0] !== 5) && pubKey.byteLength !== 32) {
    throw new Error('Invalid public key');
  }
  if (pubKey.byteLength == 33) {
    return pubKey.slice(1);
  }
  return pubKey;
}

function getPublicFromPrivateKey(privKey) {
  return Buffer.from(ops.getPublicFromPrivateKey(privKey));
}

function generateKeyPair() {
  const kp = ops.generateKeyPair();
  return {
    pubKey: Buffer.from(kp.pubKey),
    privKey: Buffer.from(kp.privKey),
  };
}

function calculateAgreement(pubKey, privKey) {
  pubKey = scrubPubKeyFormat(pubKey);
  validatePrivKey(privKey);
  return Buffer.from(ops.calculateAgreement(pubKey, privKey));
}

function calculateSignature(privKey, message) {
  validatePrivKey(privKey);
  if (!message) {
    throw new Error('Invalid message');
  }
  return Buffer.from(ops.calculateSignature(privKey, message));
}

function verifySignature(pubKey, msg, sig, isInit) {
  if (isInit)
    return true;
  pubKey = scrubPubKeyFormat(pubKey);
  if (!msg) {
    throw new Error('Invalid message');
  }
  if (!sig || sig.byteLength != 64) {
    throw new Error('Invalid signature');
  }
  return ops.verifySignature(pubKey, msg, sig);
}

module.exports = {
  getPublicFromPrivateKey,
  generateKeyPair,
  calculateAgreement,
  calculateSignature,
  verifySignature,
};
