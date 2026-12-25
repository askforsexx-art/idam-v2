'use strict';
const fs = require('fs');
const path = require('path');

function loadBaileys() {
    const candidates = ['../lib', '@ask123/idam-baileys', './raidenx-baileys/lib'];
    for (const c of candidates) {
        try { return require(c); } catch {}
    }
    return require('@ask123/idam-baileys');
}
function loadPino() {
    const candidates = ['pino', '../node_modules/pino', './raidenx-baileys/node_modules/pino'];
    for (const c of candidates) {
        try { return require(c); } catch {}
    }
    return require('pino');
}
const B = loadBaileys();
const pino = loadPino();
const makeWASocket = B.default;
const { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, resolveWaWebVersion } = B;

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
    console.log([
        'IDAM Baileys - real-session live test harness',
        '',
        'Works from a repo checkout (scripts/) or standalone after:',
        '  npm install @ask123/idam-baileys',
        '',
        'Usage:',
        '  node idam-live-test.js                                QR pairing, then observe-only checks',
        '  node idam-live-test.js --pair 2349026992136           pairing-code flow (digits, with country code)',
        '  node idam-live-test.js --recent                       also call fetchRecentConversations(5, 5)',
        '  TEST_JID=234...@s.whatsapp.net node idam-live-test.js --send',
        '                                                        send one test message',
        '  AUTH_DIR=/some/path node idam-live-test.js            custom auth folder (default ./idam-auth)',
        '  node idam-live-test.js --stay                         keep the connection open after checks',
        '  node idam-live-test.js --timeout 300                  give up after N seconds (default 240)',
        '',
        'Default behaviour is observe-only: nothing is sent unless --send and TEST_JID are both given.'
    ].join('\n'));
    process.exit(0);
}
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const pairNumber = (opt('--pair') || '').replace(/\D/g, '');
const doSend = args.includes('--send');
const doRecent = args.includes('--recent');
const stay = args.includes('--stay');
const AUTH_DIR = process.env.AUTH_DIR || path.join(process.cwd(), 'idam-auth');
const TEST_JID = process.env.TEST_JID;
const log = (...a) => console.log('[live-test]', ...a);
const ok = (m) => console.log('[live-test] OK  ', m);
const bad = (m) => console.log('[live-test] FAIL', m);

async function main() {
    fs.mkdirSync(AUTH_DIR, { recursive: true });
    const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
    const { version } = await fetchLatestBaileysVersion().catch(() => ({ version: undefined }));
    log('auth dir:', AUTH_DIR);
    log('starting version:', version?.join('.'));
    log('registered:', !!state.creds.me, state.creds.me?.id || '');
    if (pairNumber && state.creds.me) log('already paired, ignoring --pair');

    const sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: !pairNumber
    });
    sock.ev.on('creds.update', saveCreds);
    let pairingRequested = false;
    let finished = false;
    const finish = async (code) => {
        if (finished) return;
        finished = true;
        try { sock.ws?.close(); } catch {}
        process.exit(code);
    };
    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (qr && !pairNumber) log('QR received — scan it with WhatsApp → Linked devices');
        if (connection === 'open') {
            ok('connection OPEN as ' + (sock.user?.id || 'unknown'));
            await runChecks(sock, finish);
        }
        if (connection === 'close') {
            const status = lastDisconnect?.error?.output?.statusCode;
            log('connection closed:', status, lastDisconnect?.error?.message || '');
            if (status === DisconnectReason.loggedOut) {
                bad('logged out (401) — delete the auth folder and pair again');
                await finish(1);
            } else if (!finished) {
                log('reconnecting in 3s…');
                setTimeout(main, 3000);
            }
        }
    });
    sock.ev.on('messages.upsert', ({ messages }) => {
        for (const m of messages) log('msg:', m.key.remoteJid, m.key.fromMe ? '(from me)' : '', Object.keys(m.message || {})[0] || '');
    });
    if (pairNumber && !state.creds.me) {
        setTimeout(async () => {
            if (pairingRequested) return;
            pairingRequested = true;
            try {
                const code = await sock.requestPairingCode(pairNumber);
                console.log('\n[live-test] PAIRING_CODE=' + code);
                console.log('[live-test] Enter it NOW: WhatsApp → Linked devices → Link with phone number\n');
            } catch (e) { bad('requestPairingCode failed: ' + e.message); }
        }, 3000);
    }
    const timeoutMs = Number(opt('--timeout') || 240) * 1000;
    setTimeout(async () => {
        bad(`timed out after ${timeoutMs / 1000}s without completing`);
        await finish(2);
    }, timeoutMs);
}

async function runChecks(sock, finish) {
    try {
        const v = await resolveWaWebVersion({ force: true });
        if (v) ok('live WA Web version: ' + v.join('.'));
        else bad('live WA Web version: undefined (network blocked?)');
    } catch (e) { bad('live WA Web version threw: ' + e.message); }

    if (doRecent) {
        const done = new Promise((resolve) => {
            const timer = setTimeout(() => resolve(false), 30000);
            sock.ev.on('messaging.history_set', (h) => {
                log('messaging.history_set syncType =', h.syncType, 'chats:', h.chats?.length || 0, 'messages:', h.messages?.length || 0);
                clearTimeout(timer);
                resolve(true);
            });
        });
        try {
            const id = await sock.fetchRecentConversations(5, 5);
            ok('fetchRecentConversations sent, message id: ' + id);
            const arrived = await done;
            if (arrived) ok('recent conversations history arrived');
            else bad('no RECENT_CONVERSATIONS_ON_DEMAND history within 30s (non-fatal, WA may ignore)');
        } catch (e) { bad('fetchRecentConversations failed: ' + e.message); }
        try {
            await sock.fetchRecentConversations(0, 5);
            bad('fetchRecentConversations(0,5) should have thrown');
        } catch (e) { ok('fetchRecentConversations(0,5) correctly threw: ' + e.message); }
    }

    if (doSend) {
        if (!TEST_JID) {
            bad('--send given but TEST_JID env is empty — skipping send');
        } else {
            try {
                const res = await sock.sendMessage(TEST_JID, { text: 'IDAM Baileys live-session test ' + new Date().toISOString() });
                ok('test message sent to ' + TEST_JID + ' id=' + res.key.id);
            } catch (e) { bad('sendMessage failed: ' + e.message); }
        }
    }

    if (stay) {
        log('--stay: keeping connection open. Ctrl+C to exit.');
        return;
    }
    log('checks done, exiting');
    await finish(0);
}

main().catch((e) => {
    bad('fatal: ' + (e?.stack || e));
    process.exit(1);
});
