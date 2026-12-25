"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeShortcakeFlow = void 0;
const boom_1 = require("@hapi/boom");
const crypto_1 = require("crypto");
const index_js_1 = require("../../WAProto/index.js");
const index_js_2 = require("../WABinary/index.js");
const crypto_js_1 = require("./crypto.js");
const shortcake_crypto_js_1 = require("./shortcake-crypto.js");
const HANDOFF_KEY_INFO = 'shortcake-passkey-handoff-v1';
const HANDOFF_KEY_TTL_MS = 5 * 60 * 1000;
const Stage = Object.freeze({
    WaitingForPrimaryIdentity: 'waiting_for_primary_identity',
    WaitingForConfirmation: 'waiting_for_confirmation',
    WaitingForPairing: 'waiting_for_pairing'
});
const mdIq = (type, content) => ({
    tag: 'iq',
    attrs: { to: index_js_2.S_WHATSAPP_NET, type, xmlns: 'md' },
    content
});
const makeShortcakeFlow = (opts) => {
    let session = null;
    let handoffKey = null;
    const requestPasskeyRequestOptions = async () => {
        const response = await opts.query(mdIq('get', [{ tag: 'passkey_request_options', attrs: {} }]));
        const options = (0, index_js_2.getBinaryNodeChildBuffer)(response, 'passkey_request_options');
        if (!options) {
            throw new boom_1.Boom('shortcake: get-passkey-request-options response missing options', { statusCode: 400 });
        }
        return options;
    };
    const requestRef = async () => {
        const response = await opts.query(mdIq('get', [{ tag: 'ref', attrs: {} }]));
        const ref = (0, index_js_2.getBinaryNodeChildString)(response, 'ref');
        if (!ref) {
            throw new boom_1.Boom('shortcake: get-ref response missing ref', { statusCode: 400 });
        }
        return ref;
    };
    const executePrologue = async (args = {}) => {
        const deviceType = opts.deviceType ?? index_js_1.proto.DeviceProps.PlatformType.CHROME;
        const requestOptions = args.requestOptions ?? (await requestPasskeyRequestOptions());
        const assertion = await opts.signAssertion(requestOptions);
        const ref = await requestRef();
        const companion = (0, shortcake_crypto_js_1.generateCompanionEphemeralIdentity)({ ref, deviceType });
        let pairingHandoffProof = args.pairingHandoffProof;
        const stashedKey = handoffKey;
        handoffKey = null;
        if (pairingHandoffProof === undefined && stashedKey !== null && Date.now() - stashedKey.ts < HANDOFF_KEY_TTL_MS) {
            pairingHandoffProof = (0, crypto_js_1.hmacSign)(companion.prologuePayloadBytes, stashedKey.hmac);
        }
        const skipHandoffUx = pairingHandoffProof !== undefined;
        const prologueChildren = [
            { tag: 'credential_id', attrs: {}, content: assertion.credentialId },
            { tag: 'webauthn_assertion', attrs: {}, content: assertion.webauthnAssertion },
            { tag: 'prologue_payload', attrs: {}, content: companion.prologuePayloadBytes }
        ];
        if (pairingHandoffProof) {
            prologueChildren.push({ tag: 'pairing_handoff_proof', attrs: {}, content: pairingHandoffProof });
        }
        try {
            await opts.query(mdIq('set', [{ tag: 'passkey_prologue', attrs: {}, content: prologueChildren }]));
        }
        catch (error) {
            handoffKey = stashedKey;
            throw error;
        }
        session = {
            companion,
            ref,
            deviceType,
            skipHandoffUx,
            stage: Stage.WaitingForPrimaryIdentity,
            encryptionKey: null,
            verificationCode: null
        };
        opts.logger.debug({ ref, skipHandoffUx }, 'shortcake prologue sent');
        opts.emitPrologueSent?.();
    };
    const stashHandoffKeyAndRotateAdv = () => {
        const creds = opts.getCreds();
        if (!creds?.advSecretKey) {
            return;
        }
        handoffKey = {
            hmac: (0, crypto_js_1.hkdf)(Buffer.from(creds.advSecretKey, 'base64'), 32, { info: HANDOFF_KEY_INFO }),
            ts: Date.now()
        };
        opts.updateCreds({ advSecretKey: (0, crypto_1.randomBytes)(32).toString('base64') });
    };
    const handlePasskeyPrologueRequest = async (node) => {
        stashHandoffKeyAndRotateAdv();
        const requestOptions = (0, index_js_2.getBinaryNodeChildBuffer)(node, 'passkey_request_options');
        opts.logger.debug({ embeddedOptions: !!requestOptions }, 'shortcake prologue requested by server');
        await executePrologue({ requestOptions });
        return true;
    };
    const confirmVerificationCode = async () => {
        if (!session || session.stage !== Stage.WaitingForConfirmation || !session.encryptionKey) {
            throw new Error('shortcake: no verification code awaiting confirmation');
        }
        const creds = opts.getCreds();
        if (!creds) {
            throw new Error('shortcake: credentials are not initialized');
        }
        const plaintext = index_js_1.proto.PairingRequest.encode({
            companionPublicKey: creds.noiseKey.public,
            companionIdentityKey: creds.signedIdentityKey.public,
            advSecret: Buffer.from(creds.advSecretKey, 'base64')
        }).finish();
        const envelope = (0, shortcake_crypto_js_1.encryptPairingRequest)(session.encryptionKey, plaintext);
        await opts.query(mdIq('set', [{ tag: 'encrypted_pairing_request', attrs: {}, content: envelope }]));
        session.stage = Stage.WaitingForPairing;
        opts.logger.debug('shortcake encrypted pairing request sent');
    };
    const handlePrimaryEphemeralIdentity = async (node) => {
        const child = (0, index_js_2.getBinaryNodeChild)(node, 'primary_ephemeral_identity');
        if (!child) {
            return false;
        }
        if (!session || session.stage !== Stage.WaitingForPrimaryIdentity) {
            opts.logger.warn('shortcake primary identity ignored: no active prologue');
            return true;
        }
        const primaryBytes = (0, index_js_2.getBinaryNodeChildBuffer)(node, 'primary_ephemeral_identity');
        const primary = (0, shortcake_crypto_js_1.decodePrimaryEphemeralIdentity)(primaryBytes);
        await opts.query(mdIq('set', [{ tag: 'companion_nonce', attrs: {}, content: session.companion.companionNonce }]));
        const verificationCode = (0, shortcake_crypto_js_1.deriveVerificationCode)(session.companion.companionNonce, primary);
        const encryptionKey = (0, shortcake_crypto_js_1.deriveEncryptionKey)({
            companionPrivKey: session.companion.keyPair.private,
            primaryPublicKey: primary.publicKey,
            deviceType: session.deviceType,
            ref: session.ref
        });
        session.encryptionKey = encryptionKey;
        session.verificationCode = verificationCode;
        session.stage = Stage.WaitingForConfirmation;
        opts.logger.debug('shortcake verification code ready');
        opts.emitVerificationCode?.(verificationCode);
        await confirmVerificationCode();
        return true;
    };
    const handleIncomingNotification = async (node) => {
        if (node.attrs.type === 'passkey_prologue_request') {
            return handlePasskeyPrologueRequest(node);
        }
        if (node.attrs.type === 'crsc_continuation') {
            return handlePrimaryEphemeralIdentity(node);
        }
        return false;
    };
    return {
        handleIncomingNotification,
        executePrologue,
        confirmVerificationCode,
        hasSession: () => session !== null,
        getVerificationCode: () => session?.verificationCode ?? null,
        clearSession: () => {
            session = null;
            handoffKey = null;
        }
    };
};
exports.makeShortcakeFlow = makeShortcakeFlow;
