"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCompanionEphemeralIdentity = generateCompanionEphemeralIdentity;
exports.decodePrimaryEphemeralIdentity = decodePrimaryEphemeralIdentity;
exports.deriveVerificationCode = deriveVerificationCode;
exports.deriveEncryptionKey = deriveEncryptionKey;
exports.encryptPairingRequest = encryptPairingRequest;
const crypto_1 = require("crypto");
const index_js_1 = require("../../WAProto/index.js");
const crypto_js_1 = require("./crypto.js");
const generics_js_1 = require("./generics.js");
const NONCE_BYTES = 32;
const VERIFICATION_CODE_BYTES = 5;
const GCM_IV_BYTES = 12;
const ENCRYPTION_KEY_BYTES = 32;
const EPHEMERAL_PUBLIC_KEY_BYTES = 32;
const ENCRYPTION_KEY_INFO = 'Pairing Information Encryption Key';
function generateCompanionEphemeralIdentity(args) {
    const keyPair = crypto_js_1.Curve.generateKeyPair();
    const companionNonce = (0, crypto_1.randomBytes)(NONCE_BYTES);
    const companionEphemeralIdentityBytes = index_js_1.proto.CompanionEphemeralIdentity.encode({
        publicKey: keyPair.public,
        deviceType: args.deviceType,
        ref: args.ref
    }).finish();
    const commitmentHash = (0, crypto_js_1.sha256)(Buffer.concat([companionEphemeralIdentityBytes, companionNonce]));
    const prologuePayloadBytes = index_js_1.proto.ProloguePayload.encode({
        companionEphemeralIdentity: companionEphemeralIdentityBytes,
        commitment: { hash: commitmentHash }
    }).finish();
    return {
        keyPair,
        companionNonce,
        companionEphemeralIdentityBytes,
        commitmentHash,
        prologuePayloadBytes
    };
}
function decodePrimaryEphemeralIdentity(bytes) {
    const decoded = index_js_1.proto.PrimaryEphemeralIdentity.decode(bytes);
    const publicKey = decoded.publicKey;
    const nonce = decoded.nonce;
    if (!publicKey || publicKey.length !== EPHEMERAL_PUBLIC_KEY_BYTES) {
        throw new Error('shortcake: PrimaryEphemeralIdentity.publicKey must be 32 bytes');
    }
    if (!nonce || nonce.length !== NONCE_BYTES) {
        throw new Error('shortcake: PrimaryEphemeralIdentity.nonce must be 32 bytes');
    }
    return { publicKey, nonce };
}
function deriveVerificationCode(companionNonce, primary) {
    const digest = (0, crypto_js_1.sha256)(Buffer.concat([companionNonce, primary.publicKey]));
    const code = Buffer.alloc(VERIFICATION_CODE_BYTES);
    for (let i = 0; i < VERIFICATION_CODE_BYTES; i += 1) {
        code[i] = primary.nonce[i] ^ digest[i];
    }
    return (0, generics_js_1.bytesToCrockford)(code);
}
function deriveEncryptionKey(args) {
    const shared = crypto_js_1.Curve.sharedKey(args.companionPrivKey, args.primaryPublicKey);
    const salt = Buffer.from(`Companion Pairing ${String(args.deviceType)} with ref ${args.ref}`);
    return (0, crypto_js_1.hkdf)(shared, ENCRYPTION_KEY_BYTES, { salt, info: ENCRYPTION_KEY_INFO });
}
function encryptPairingRequest(encryptionKey, plaintext) {
    if (encryptionKey.length !== ENCRYPTION_KEY_BYTES) {
        throw new Error('shortcake: encryption key must be 32 bytes');
    }
    const iv = (0, crypto_1.randomBytes)(GCM_IV_BYTES);
    const encryptedPayload = (0, crypto_js_1.aesEncryptGCM)(plaintext, encryptionKey, iv, Buffer.alloc(0));
    return index_js_1.proto.EncryptedPairingRequest.encode({ encryptedPayload, iv }).finish();
}
