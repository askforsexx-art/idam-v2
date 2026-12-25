// Ported from itsliaaa (MIT) for IDAM-Baileys. Batch J-13 leftover integration.
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const crypto_js_1 = require("./crypto.js");
const curve_js_1 = require("./curve.js");
const internals_js_1 = require("./internals.js");
const session_record_js_1 = __importDefault(require("./session-record.js"));
class SessionBuilder {
    constructor(storage, protocolAddress) {
        this.addr = protocolAddress;
        this.storage = storage;
    }
    async initOutgoing(device) {
        const fqAddr = this.addr.toString();
        return await (0, internals_js_1.queueJob)(fqAddr, async () => {
            if (!await this.storage.isTrustedIdentity(this.addr.id, device.identityKey)) {
                throw new internals_js_1.errors.UntrustedIdentityKeyError(this.addr.id, device.identityKey);
            }
            (0, curve_js_1.verifySignature)(device.identityKey, device.signedPreKey.publicKey, device.signedPreKey.signature, true);
            const baseKey = (0, curve_js_1.generateKeyPair)();
            const devicePreKey = device.preKey && device.preKey.publicKey;
            const session = await this.initSession(true, baseKey, undefined, device.identityKey, devicePreKey, device.signedPreKey.publicKey, device.registrationId);
            session.pendingPreKey = {
                signedKeyId: device.signedPreKey.keyId,
                baseKey: baseKey.pubKey
            };
            if (device.preKey) {
                session.pendingPreKey.preKeyId = device.preKey.keyId;
            }
            let record = await this.storage.loadSession(fqAddr);
            if (!record) {
                record = new session_record_js_1.default();
            }
            else {
                const openSession = record.getOpenSession();
                if (openSession) {
                    record.closeSession(openSession);
                }
            }
            record.setSession(session);
            await this.storage.storeSession(fqAddr, record);
        });
    }
    async initIncoming(record, message) {
        const fqAddr = this.addr.toString();
        if (!await this.storage.isTrustedIdentity(fqAddr, message.identityKey)) {
            throw new internals_js_1.errors.UntrustedIdentityKeyError(this.addr.id, message.identityKey);
        }
        if (record.getSession(message.baseKey)) {
            return;
        }
        const preKeyPair = message.preKeyId == null
            ? undefined
            : await this.storage.loadPreKey(message.preKeyId);
        if (message.preKeyId && !preKeyPair) {
            throw new internals_js_1.errors.PreKeyError('Invalid PreKey ID');
        }
        const signedPreKeyPair = await this.storage.loadSignedPreKey(message.signedPreKeyId);
        if (!signedPreKeyPair) {
            throw new internals_js_1.errors.PreKeyError('Missing SignedPreKey');
        }
        const existingOpenSession = record.getOpenSession();
        if (existingOpenSession) {
            record.closeSession(existingOpenSession);
        }
        record.setSession(await this.initSession(false, preKeyPair, signedPreKeyPair, message.identityKey, message.baseKey, undefined, message.registrationId));
        return message.preKeyId;
    }
    async initSession(isInitiator, ourEphemeralKey, ourSignedKey, theirIdentityPubKey, theirEphemeralPubKey, theirSignedPubKey, registrationId) {
        if (isInitiator) {
            if (ourSignedKey) {
                throw new Error('Invalid call to initSession');
            }
            ourSignedKey = ourEphemeralKey;
        }
        else {
            if (theirSignedPubKey) {
                throw new Error('Invalid call to initSession');
            }
            theirSignedPubKey = theirEphemeralPubKey;
        }
        let sharedSecret;
        if (!ourEphemeralKey || !theirEphemeralPubKey) {
            sharedSecret = new Uint8Array(32 * 4);
        }
        else {
            sharedSecret = new Uint8Array(32 * 5);
        }
        for (var i = 0; i < 32; i++) {
            sharedSecret[i] = 0xff;
        }
        const ourIdentityKey = await this.storage.getOurIdentity();
        const a1 = (0, curve_js_1.calculateAgreement)(theirSignedPubKey, ourIdentityKey.privKey);
        const a2 = (0, curve_js_1.calculateAgreement)(theirIdentityPubKey, ourSignedKey.privKey);
        const a3 = (0, curve_js_1.calculateAgreement)(theirSignedPubKey, ourSignedKey.privKey);
        if (isInitiator) {
            sharedSecret.set(new Uint8Array(a1), 32);
            sharedSecret.set(new Uint8Array(a2), 32 * 2);
        }
        else {
            sharedSecret.set(new Uint8Array(a1), 32 * 2);
            sharedSecret.set(new Uint8Array(a2), 32);
        }
        sharedSecret.set(new Uint8Array(a3), 32 * 3);
        if (ourEphemeralKey && theirEphemeralPubKey) {
            const a4 = (0, curve_js_1.calculateAgreement)(theirEphemeralPubKey, ourEphemeralKey.privKey);
            sharedSecret.set(new Uint8Array(a4), 32 * 4);
        }
        const masterKey = (0, crypto_js_1.deriveSecrets)(Buffer.from(sharedSecret), Buffer.alloc(32), Buffer.from('WhisperText'));
        const session = session_record_js_1.default.createEntry();
        session.registrationId = registrationId;
        session.currentRatchet = {
            rootKey: masterKey[0],
            ephemeralKeyPair: isInitiator ? (0, curve_js_1.generateKeyPair)() : ourSignedKey,
            lastRemoteEphemeralKey: theirSignedPubKey,
            previousCounter: 0
        };
        session.indexInfo = {
            created: Date.now(),
            used: Date.now(),
            remoteIdentityKey: theirIdentityPubKey,
            baseKey: isInitiator ? ourEphemeralKey.pubKey : theirEphemeralPubKey,
            baseKeyType: isInitiator ? internals_js_1.BaseKeyType.OURS : internals_js_1.BaseKeyType.THEIRS,
            closed: -1
        };
        if (isInitiator) {
            this.calculateSendingRatchet(session, theirSignedPubKey);
        }
        return session;
    }
    calculateSendingRatchet(session, remoteKey) {
        const ratchet = session.currentRatchet;
        const sharedSecret = (0, curve_js_1.calculateAgreement)(remoteKey, ratchet.ephemeralKeyPair.privKey);
        const masterKey = (0, crypto_js_1.deriveSecrets)(sharedSecret, ratchet.rootKey, Buffer.from('WhisperRatchet'));
        session.addChain(ratchet.ephemeralKeyPair.pubKey, {
            messageKeys: {},
            chainKey: {
                counter: -1,
                key: masterKey[1]
            },
            chainType: internals_js_1.ChainType.SENDING
        });
        ratchet.rootKey = masterKey[0];
    }
}
exports.default = SessionBuilder;

if (exports.default && typeof module.exports === "object") { const d = exports.default; module.exports = d; module.exports.default = d; }
