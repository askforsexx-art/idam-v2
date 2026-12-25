'use strict';
// BugPayloadShield — DEFENSIVE detector for hostile "crash" message
// payloads (the kind circulated in bug-payload kits): deeply nested
// view-once/ephemeral wrappers, absurd mention/button/poll fan-out,
// giant strings, and general proto-bomb shapes. It only_inspects_
// inbound content and emits an event — it never constructs or sends
// such payloads. (Batch J-11: the antidote ships, not the payloads.)
const DEFAULT_CONFIG = {
    maxDepth: 12,
    maxStringLength: 100000,
    maxArrayLength: 1000,
    maxKeys: 5000,
    maxMentions: 1000,
    maxButtons: 25,
    maxPollOptions: 12,
    scoreThreshold: 50,
    maxNullBytes: 100,
    maxBidiControls: 200,
    maxZeroWidthChars: 5000,
    maxDevices: 256,
    maxRepeatedCharRun: 50000,
};

function inspectContent(root, config = {}) {
    const cfg = { ...DEFAULT_CONFIG, ...config };
    const reasons = [];
    let score = 0;
    let keys = 0;
    const seen = new Set();
    const visit = (node, depth, path) => {
        if (keys > cfg.maxKeys * 4) return; // hard stop on proto bombs
        if (node === null || node === undefined) return;
        if (typeof node === 'string') {
            if (node.length > cfg.maxStringLength) {
                score += 30;
                reasons.push(`oversized string at ${path} (${node.length} chars)`);
            }
            const nullBytes = (node.match(/\0/g) || []).length;
            if (nullBytes > cfg.maxNullBytes) {
                score += 35;
                reasons.push(`null-byte injection at ${path} (${nullBytes} bytes)`);
            }
            const bidiControls = (node.match(/[\u202a-\u202e\u2066-\u2069]/g) || []).length;
            if (bidiControls > cfg.maxBidiControls) {
                score += 30;
                reasons.push(`bidi override flood at ${path} (${bidiControls} controls)`);
            }
            const zeroWidth = (node.match(/[\u200b-\u200f\u2060\ufeff]/g) || []).length;
            if (zeroWidth > cfg.maxZeroWidthChars) {
                score += 30;
                reasons.push(`zero-width flood at ${path} (${zeroWidth} chars)`);
            }
            let maxRun = 1;
            let run = 1;
            for (let i = 1; i < node.length; i++) {
                if (node[i] === node[i - 1]) {
                    run++;
                    if (run > maxRun) maxRun = run;
                } else {
                    run = 1;
                }
            }
            if (maxRun > cfg.maxRepeatedCharRun) {
                score += 25;
                reasons.push(`repeated-char bomb at ${path} (run of ${maxRun})`);
            }
            return;
        }
        if (typeof node !== 'object') return;
        if (seen.has(node)) {
            score += 40;
            reasons.push(`circular reference at ${path}`);
            return;
        }
        seen.add(node);
        if (depth > cfg.maxDepth) {
            score += 25;
            reasons.push(`excessive nesting at ${path} (depth ${depth})`);
            return;
        }
        if (Array.isArray(node)) {
            if (node.length > cfg.maxArrayLength) {
                score += 30;
                reasons.push(`oversized array at ${path} (${node.length} items)`);
            }
            if (/device/i.test(path) && node.length > cfg.maxDevices) {
                score += 35;
                reasons.push(`phantom device list at ${path} (${node.length} devices)`);
            }
            node.forEach((v, i) => visit(v, depth + 1, `${path}[${i}]`));
            return;
        }
        keys += Object.keys(node).length;
        const keyNames = Object.keys(node);
        // fan-out signatures
        const mentioned = node.mentionedJid;
        if (Array.isArray(mentioned) && mentioned.length > cfg.maxMentions) {
            score += 35;
            reasons.push(`mass mention at ${path} (${mentioned.length} jids)`);
        }
        const buttons = node.buttons || node.nativeFlowButtons;
        if (Array.isArray(buttons) && buttons.length > cfg.maxButtons) {
            score += 25;
            reasons.push(`button fan-out at ${path} (${buttons.length} buttons)`);
        }
        const options = node.options;
        if (Array.isArray(options) && options.length > cfg.maxPollOptions && /option/i.test(path)) {
            score += 15;
            reasons.push(`poll option fan-out at ${path} (${options.length} options)`);
        }
        // nested wrapper bombs: viewOnce/ephemeral wrapping viewOnce...
        let wrapperDepth = 0;
        let cur = node;
        const WRAPPERS = ['viewOnceMessage', 'ephemeralMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension', 'documentWithCaptionMessage'];
        while (cur && typeof cur === 'object') {
            const w = WRAPPERS.find(k => cur[k]);
            if (!w) break;
            wrapperDepth++;
            cur = cur[w]?.message;
        }
        if (wrapperDepth >= 3) {
            score += 35;
            reasons.push(`nested wrapper bomb at ${path} (${wrapperDepth} layers)`);
        }
        for (const k of keyNames) visit(node[k], depth + 1, `${path}.${k}`);
    };
    visit(root, 0, '$');
    return { suspicious: score >= cfg.scoreThreshold, score, reasons };
}

function attachBugPayloadShield(sock, config = {}) {
    if (!sock || !sock.ev || typeof sock.ev.on !== 'function') throw new Error('attachBugPayloadShield: sock with ev required');
    const cfg = { ...DEFAULT_CONFIG, ...config };
    const stats = { scanned: 0, flagged: 0, byReason: {} };
    const onUpsert = ({ messages, type }) => {
        if (type !== 'notify' && type !== 'append') return;
        for (const msg of messages || []) {
            if (!msg?.message || msg.key?.fromMe) continue;
            stats.scanned++;
            let result;
            try { result = inspectContent(msg.message, cfg); } catch { continue; }
            if (result.suspicious) {
                stats.flagged++;
                for (const r of result.reasons) {
                    const kind = r.split(' at ')[0];
                    stats.byReason[kind] = (stats.byReason[kind] || 0) + 1;
                }
                const payload = { message: msg, score: result.score, reasons: result.reasons, key: msg.key };
                try { sock.ev.emit('bugPayload.detected', payload); } catch {}
                config.onDetect?.(payload);
            }
        }
    };
    sock.ev.on('messages.upsert', onUpsert);
    const handle = {
        inspect: (content) => inspectContent(content, cfg),
        getStats: () => ({ ...stats, byReason: { ...stats.byReason } }),
        detach: () => { sock.ev.off?.('messages.upsert', onUpsert); },
    };
    sock.bugPayloadShield = handle;
    return handle;
}

module.exports = { inspectContent, attachBugPayloadShield, DEFAULT_BUG_PAYLOAD_SHIELD_CONFIG: DEFAULT_CONFIG };
