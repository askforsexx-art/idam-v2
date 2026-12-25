// Ported from itsliaaa (MIT) for IDAM-Baileys. Batch J-13 leftover integration.
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.encrypt = encrypt;
exports.decrypt = decrypt;
exports.calculateMAC = calculateMAC;
exports.hash = hash;
exports.deriveSecrets = deriveSecrets;
exports.verifyMAC = verifyMAC;
const node_crypto_1 = require("node:crypto");
const strict_1 = __importDefault(require("node:assert/strict"));
const whatsapp_rust_bridge_1 = require("../Utils/crypto");
function assertBuffer(value) {
    if (!Buffer.isBuffer(value)) {
        throw TypeError(`Expected Buffer instead of: ${value.constructor.name}`);
    }
    return value;
}
function encrypt(key, data, iv) {
    assertBuffer(key);
    assertBuffer(data);
    assertBuffer(iv);
    const cipher = (0, node_crypto_1.createCipheriv)('aes-256-cbc', key, iv);
    return Buffer.concat([cipher.update(data), cipher.final()]);
}
function decrypt(key, data, iv) {
    assertBuffer(key);
    assertBuffer(data);
    assertBuffer(iv);
    const decipher = (0, node_crypto_1.createDecipheriv)('aes-256-cbc', key, iv);
    return Buffer.concat([decipher.update(data), decipher.final()]);
}
function calculateMAC(key, data) {
    assertBuffer(key);
    assertBuffer(data);
    const hmac = (0, node_crypto_1.createHmac)('sha256', key);
    hmac.update(data);
    return Buffer.from(hmac.digest());
}
function hash(data) {
    assertBuffer(data);
    const sha512 = (0, node_crypto_1.createHash)('sha512');
    sha512.update(data);
    return sha512.digest();
}
function deriveSecrets(input, salt, info, chunks) {
    assertBuffer(input);
    assertBuffer(salt);
    assertBuffer(info);
    if (salt.byteLength != 32) {
        throw new Error('Got salt of incorrect length');
    }
    chunks = chunks || 3;
    (0, strict_1.default)(chunks >= 1 && chunks <= 3);
    const result = (0, whatsapp_rust_bridge_1.hkdf)(input, chunks * 32, { salt, info: info.toString('utf8') });
    const output = new Array(chunks);
    for (let i = 0; i < chunks; i++) {
        output[i] = Buffer.from(result.buffer, result.byteOffset + (i * 32), 32);
    }
    return output;
}
function verifyMAC(data, key, mac, length) {
    const calculatedMac = calculateMAC(key, data).slice(0, length);
    if (mac.length !== length || calculatedMac.length !== length) {
        throw new Error('Bad MAC length');
    }
    if (!mac.equals(calculatedMac)) {
        throw new Error('Bad MAC');
    }
}
