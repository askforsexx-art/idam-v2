// Ported from cv3inx (MIT) for IDAM-Baileys Batch J-13.
// XEdDSA accelerator for group (SenderKey) message encryption. The original
// computed sign/verify with @noble/curves Ed25519 (~sub-ms) instead of the
// pure-JS curve25519-js path (~18ms/op via libsignal), with byte-identical
// signatures so existing sessions stay valid. This adaptation lazy-loads
// @noble/curves when installed and otherwise delegates to the libsignal
// curve implementation, so it is never worse than the core behavior.
'use strict';

const { createHash } = require('crypto');

let ed25519 = null;
try {
  ed25519 = require('@noble/curves/ed25519.js').ed25519;
} catch {}

let libsignalCurve = null;
try {
  libsignalCurve = require('libsignal').curve;
} catch {}

const XEDDSA_FAST_AVAILABLE = !!ed25519;

function fallbackCalculateSignature(privKey, message) {
  if (!libsignalCurve)
    throw new Error('@noble/curves not installed and libsignal curve unavailable');
  return Buffer.from(libsignalCurve.calculateSignature(privKey, message));
}

function fallbackVerifySignature(pubKey, message, signature) {
  if (!libsignalCurve)
    return false;
  return libsignalCurve.verifySignature(pubKey, message, signature);
}

if (!ed25519) {
  module.exports = {
    XEDDSA_FAST_AVAILABLE,
    calculateSignature: (privKey, message) => fallbackCalculateSignature(privKey, message),
    verifySignature: (pubKey, message, signature) => fallbackVerifySignature(pubKey, message, signature),
  };
} else {
  const L = 2n ** 252n + 27742317777372353535851937790883648493n;
  const P = (1n << 255n) - 19n;
  const Point = ed25519.Point;

  const toBigLE = (bytes) => {
    let result = 0n;
    for (let i = bytes.length - 1; i >= 0; i--) result = (result << 8n) | BigInt(bytes[i]);
    return result;
  };

  const toLE32 = (value) => {
    const out = Buffer.alloc(32);
    let n = value;
    for (let i = 0; i < 32; i++) {
      out[i] = Number(n & 255n);
      n >>= 8n;
    }
    return out;
  };

  const sha512 = (...parts) => createHash('sha512').update(Buffer.concat(parts)).digest();

  const encodePoint = (point) => Buffer.from(point.toBytes ? point.toBytes() : point.toRawBytes());

  const powMod = (base, exp, mod) => {
    let result = 1n;
    let b = base % mod;
    let e = exp;
    while (e > 0n) {
      if (e & 1n) result = (result * b) % mod;
      b = (b * b) % mod;
      e >>= 1n;
    }
    return result;
  };

  const CONVERT_CACHE_LIMIT = 4000;
  const convertCache = new Map();

  // Montgomery u -> Edwards y, i.e. y = (u - 1) / (u + 1). Same conversion as
  // curve25519-js convertPublicKey(). Cached because the same pubkey is used
  // for many messages.
  const montgomeryToEdwards = (pubKey) => {
    const cacheKey = pubKey.toString('base64');
    const cached = convertCache.get(cacheKey);
    if (cached) return cached;

    const u = toBigLE(pubKey) % P;
    const y = (((u - 1n + P) % P) * powMod((u + 1n) % P, P - 2n, P)) % P;
    const encoded = toLE32(y);

    if (convertCache.size >= CONVERT_CACHE_LIMIT) convertCache.clear();
    convertCache.set(cacheKey, encoded);
    return encoded;
  };

  // curve25519_sign() + crypto_sign_direct(): a = clamp(sk), A = a*B,
  // r = H(a || M), R = r*B, S = r + H(R || A || M) * a. The sign bit of A is
  // copied into the top bit of the last signature byte.
  const calculateSignature = (privKey, message) => {
    const scalar = Buffer.from(privKey);
    scalar[0] &= 248;
    scalar[31] &= 127;
    scalar[31] |= 64;

    const a = toBigLE(scalar) % L;
    const A = encodePoint(Point.BASE.multiply(a));
    const signBit = A[31] & 128;

    const msg = Buffer.from(message);
    const r = toBigLE(sha512(scalar, msg)) % L;
    const R = encodePoint(Point.BASE.multiply(r));
    const k = toBigLE(sha512(R, A, msg)) % L;
    const S = (r + k * a) % L;

    const signature = Buffer.concat([R, toLE32(S)]);
    signature[63] |= signBit;
    return signature;
  };

  // curve25519_sign_open(): restore the sign bit onto the Edwards public key,
  // clear it from the signature, then verify as Ed25519.
  const verifySignature = (pubKey, message, signature) => {
    let rawPub = Buffer.from(pubKey);
    if (rawPub.length === 33 && rawPub[0] === 5) rawPub = rawPub.slice(1);
    if (rawPub.length !== 32) return false;

    const edPubKey = Buffer.from(montgomeryToEdwards(rawPub));
    edPubKey[31] |= signature[63] & 128;

    const cleanSignature = Buffer.from(signature);
    cleanSignature[63] &= 127;

    return ed25519.verify(cleanSignature, Buffer.from(message), edPubKey);
  };

  module.exports = {
    XEDDSA_FAST_AVAILABLE,
    calculateSignature,
    verifySignature,
  };
}
