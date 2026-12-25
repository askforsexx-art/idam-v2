"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizePhoneNumber = exports.startPairing = exports.isPairingActive = exports.buildSessionId = void 0;
const fs_1 = require("fs");
const os_1 = require("os");
const path_1 = require("path");
const pino_1 = require("pino");
const auth_utils_1 = require("./auth-utils");
const browser_utils_1 = require("./browser-utils");
const generics_1 = require("./generics");
const use_multi_file_auth_state_1 = require("./use-multi-file-auth-state");

/**
 * One-call pairing handler. Ported from toxic-baileys Utils/pairing.js (MIT).
 * Requests a pairing code as soon as the socket is ready (no artificial delays),
 * keeps the same code valid across reconnects, and hands back a base64 session
 * ID (creds.json) once paired. Options: authDir, timeoutMs (420000), browser
 * (default Browsers.android('Chrome')), onCode, onConnected, onError, and
 * newsletterJid (config-driven optional channel follow right after pairing -
 * only when the caller explicitly passes it).
 */
const activePairs = new Set();
const makeid = (len = 8) => {
    let result = '';
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < len; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

const normalizePhoneNumber = (input) => {
    if (input === undefined || input === null) return '';
    return String(input).replace(/[^0-9]/g, '');
};
exports.normalizePhoneNumber = normalizePhoneNumber;

const buildSessionId = (authDir) => {
    try {
        const credsPath = (0, path_1.join)(authDir, 'creds.json');
        if (!(0, fs_1.existsSync)(credsPath)) return null;
        const data = (0, fs_1.readFileSync)(credsPath);
        if (!data || data.length <= 100) return null;
        const parsed = JSON.parse(data.toString('utf8'));
        if (!parsed || !(parsed.me || parsed.signedIdentityKey || parsed.noiseKey || parsed.signedPreKey)) return null;
        return Buffer.from(data).toString('base64');
    } catch {
        return null;
    }
};
exports.buildSessionId = buildSessionId;

const isPairingActive = (number) => activePairs.has(number);
exports.isPairingActive = isPairingActive;

const startPairing = async (number, options = {}) => {
    const { onCode, onConnected, onError, timeoutMs = 420000, newsletterJid } = options;
    if (activePairs.has(number)) {
        onError?.(new Error('A pairing for this number is already in progress. Wait for it to finish.'));
        return;
    }
    activePairs.add(number);
    const authDir = options.authDir || (0, path_1.join)((0, os_1.tmpdir)(), 'idam-pair-' + makeid(8));
    const ownsAuthDir = !options.authDir;
    let sock = null;
    let finished = false;
    let pairingRequested = false;
    let pairingCode = null;
    let codeSent = false;
    let reconnectAttempts = 0;
    const cleanup = () => {
        try { clearTimeout(globalTimeout); } catch { }
        try { sock?.ev.removeAllListeners('connection.update'); } catch { }
        try { sock?.ev.removeAllListeners('creds.update'); } catch { }
        try { sock?.ws.close(); } catch { }
        if (ownsAuthDir) {
            try { (0, fs_1.rmSync)(authDir, { recursive: true, force: true }); } catch { }
        }
        activePairs.delete(number);
    };
    const fail = (err) => {
        if (finished) return;
        finished = true;
        cleanup();
        onError?.(err instanceof Error ? err : new Error(String(err)));
    };
    const globalTimeout = setTimeout(() => fail(new Error('Pairing timed out. Please try again.')), timeoutMs);
    const startSocket = async () => {
        if (finished) return;
        try {
            (0, fs_1.mkdirSync)(authDir, { recursive: true });
            const { state, saveCreds } = await (0, use_multi_file_auth_state_1.useMultiFileAuthState)(authDir);
            const makeWASocket = require('../Socket/index').default;
            if (sock?.ev) {
                try { sock.ev.removeAllListeners('connection.update'); } catch { }
                try { sock.ev.removeAllListeners('creds.update'); } catch { }
            }
            if (sock?.ws) {
                try { sock.ws.close(); } catch { }
            }
            sock = makeWASocket({
                auth: {
                    creds: state.creds,
                    keys: (0, auth_utils_1.makeCacheableSignalKeyStore)(state.keys, (0, pino_1.default)({ level: 'silent' }))
                },
                logger: (0, pino_1.default)({ level: 'silent' }),
                browser: options.browser || browser_utils_1.Browsers.android('Chrome'),
                syncFullHistory: false,
                markOnlineOnConnect: false,
                connectTimeoutMs: 60000,
                keepAliveIntervalMs: 10000,
                retryRequestDelayMs: 2000,
                shouldIgnoreJid: jid => !!jid?.endsWith('@g.us'),
                getMessage: async () => undefined
            });
            sock.ev.on('creds.update', saveCreds);
            sock.ev.on('connection.update', async (update) => {
                try {
                    const { connection, lastDisconnect, qr } = update;
                    if (finished || !sock) return;
                    if (qr && !state.creds.registered && !pairingRequested) {
                        pairingRequested = true;
                        try {
                            const checkResult = await Promise.race([
                                sock.onWhatsApp(number).catch(() => []),
                                (0, generics_1.delay)(1500).then(() => null)
                            ]);
                            const check = Array.isArray(checkResult) ? checkResult[0] : null;
                            if (check && check.exists === false) {
                                return fail(new Error('That number is not on WhatsApp.'));
                            }
                            if (finished) return;
                            const code = pairingCode
                                ? await sock.requestPairingCode(number, pairingCode)
                                : await sock.requestPairingCode(number);
                            pairingCode = code;
                            try { await saveCreds(); } catch { }
                            if (!codeSent) {
                                codeSent = true;
                                onCode?.(code);
                            }
                        } catch {
                            pairingRequested = false;
                            return fail(new Error('Failed to generate pairing code.'));
                        }
                    }
                    if (connection === 'open') {
                        finished = true;
                        if (newsletterJid && typeof sock.newsletterFollow === 'function') {
                            try { await sock.newsletterFollow(newsletterJid); } catch { }
                        }
                        await (0, generics_1.delay)(3000);
                        try { await saveCreds(); } catch { }
                        let sessionId = null;
                        for (let attempt = 0; attempt < 10 && !sessionId; attempt++) {
                            sessionId = buildSessionId(authDir);
                            if (!sessionId) await (0, generics_1.delay)(2000);
                        }
                        const rawId = sock.user?.id;
                        const userJid = rawId ? rawId.split(':')[0] + '@s.whatsapp.net' : number + '@s.whatsapp.net';
                        cleanup();
                        if (!sessionId) {
                            return onError?.(new Error('Paired, but the session ID could not be read. Please try again.'));
                        }
                        return onConnected?.({ sessionId, userJid, number });
                    }
                    if (connection === 'close') {
                        if (finished) return;
                        const statusCode = lastDisconnect?.error?.output?.statusCode || lastDisconnect?.error?.statusCode;
                        if (statusCode === 401) {
                            let pairedOnDisk = false;
                            try {
                                const credsPath = (0, path_1.join)(authDir, 'creds.json');
                                if ((0, fs_1.existsSync)(credsPath)) {
                                    const diskCreds = JSON.parse((0, fs_1.readFileSync)(credsPath, 'utf8'));
                                    pairedOnDisk = !!(diskCreds.me || diskCreds.registered);
                                }
                            } catch { }
                            if (!pairedOnDisk && !codeSent) return fail(new Error('Logged out. Please try again.'));
                            if (!pairedOnDisk && reconnectAttempts >= 2) return fail(new Error('Logged out. Please try again.'));
                        }
                        reconnectAttempts++;
                        if (reconnectAttempts > 6) return fail(new Error('Connection lost. Please try again.'));
                        const wait = statusCode === 515 ? 1000 : Math.min(3000 * Math.pow(1.5, reconnectAttempts - 1), 15000);
                        await (0, generics_1.delay)(wait);
                        if (finished) return;
                        try { await saveCreds(); } catch { }
                        if (!state.creds.registered) pairingRequested = false;
                        return startSocket();
                    }
                } catch (err) {
                    fail(err);
                }
            });
        } catch (err) {
            fail(err);
        }
    };
    await startSocket();
};
exports.startPairing = startPairing;
