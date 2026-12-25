'use strict';
// Ported from Kelvdra Utils/humanizer (MIT) — ESM->CJS transpile for IDAM's CommonJS build (batch J-11).
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeHumanizer = exports.normalizeHumanizeConfig = void 0;
// Anti-Sequence: jitter delay + "composing" presence before sendMessage.
// Opt-in: makeWASocket({ humanize: true }) or makeWASocket({ humanize: { minDelay: 800, maxDelay: 2300 } })
// Disable per message: sock.sendMessage(jid, content, { humanize: false })
// Toggle at runtime: sock.humanize.enabled = false
const DEFAULTS = {
    enabled: true,
    minDelay: 800,
    maxDelay: 2300,
    typing: true, // send a composing presence during the delay
    perCharMs: 0, // extra delay per text/caption character (0 = off)
    maxTotal: 8000 // batas atas total delay
};
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const rand = (min, max) => min + Math.random() * (max - min);
const normalizeHumanizeConfig = (config) => {
    if (!config)
        return null;
    const cfg = { ...DEFAULTS, ...(config === true ? {} : config) };
    if (cfg.maxDelay < cfg.minDelay)
        [cfg.minDelay, cfg.maxDelay] = [cfg.maxDelay, cfg.minDelay];
    return cfg;
};
exports.normalizeHumanizeConfig = normalizeHumanizeConfig;
// Actions that should not "type": react, delete, status/broadcast/newsletter.
const shouldSkip = (jid, content) => {
    if (!jid || typeof jid !== 'string')
        return true;
    if (jid.endsWith('@broadcast') || jid.endsWith('@newsletter'))
        return true;
    if (content && (content.delete || content.react || content.disappearingMessagesInMessage))
        return true;
    return false;
};
const computeDelay = (cfg, content) => {
    const textLen = typeof content?.text === 'string' ? content.text.length : typeof content?.caption === 'string' ? content.caption.length : 0;
    return Math.min(rand(cfg.minDelay, cfg.maxDelay) + textLen * (cfg.perCharMs || 0), cfg.maxTotal);
};
const makeHumanizer = (sock, config) => {
    const state = (0, exports.normalizeHumanizeConfig)(config);
    if (!state)
        return sock;
    const original = sock.sendMessage.bind(sock);
    const tails = new Map(); // per-chat queue so message order is preserved even though delays are random
    const presence = async (type, jid) => {
        try {
            await sock.sendPresenceUpdate(type, jid);
        }
        catch {
            // a failed presence must not fail the send
        }
    };
    sock.humanize = state;
    sock.sendMessage = (jid, content, options = {}) => {
        const { humanize: override, ...rest } = options || {};
        if (override === false || !state.enabled || shouldSkip(jid, content)) {
            return original(jid, content, rest);
        }
        const cfg = override && typeof override === 'object' ? (0, exports.normalizeHumanizeConfig)({ ...state, ...override }) : state;
        const execute = async () => {
            if (cfg.typing)
                await presence('composing', jid);
            await sleep(computeDelay(cfg, content));
            try {
                return await original(jid, content, rest);
            }
            finally {
                if (cfg.typing)
                    void presence('paused', jid);
            }
        };
        const task = (tails.get(jid) || Promise.resolve()).then(execute);
        const tail = task.catch(() => { });
        tails.set(jid, tail);
        tail.then(() => {
            if (tails.get(jid) === tail)
                tails.delete(jid);
        });
        return task;
    };
    return sock;
};
exports.makeHumanizer = makeHumanizer;
