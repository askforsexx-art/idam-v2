'use strict';
// Ported from xbaileys Socket/ack-dedupe (MIT) — ESM->CJS transpile for IDAM's CommonJS build (batch J-11).
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAckSender = exports.buildAckCacheKey = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const ttl_cache_js_1 = require("../Utils/ttl-cache");
const buildAckCacheKey = (node, errorCode) => {
    const attrs = node?.attrs;
    if (!node || node.tag === 'status' || !attrs?.id || !attrs?.from) {
        return undefined;
    }
    return JSON.stringify([
        node.tag,
        attrs.id,
        attrs.from,
        attrs.participant ?? null,
        attrs.recipient ?? null,
        attrs.type ?? null,
        errorCode ?? null
    ]);
};
exports.buildAckCacheKey = buildAckCacheKey;
const createAckSender = ({ send, onSkip, ttl = 1500 }) => {
    const sentAckCache = new ttl_cache_js_1.TTLCache({ ttl });
    const inFlight = new Map();
    return async (node, errorCode) => {
        const ackKey = (0, exports.buildAckCacheKey)(node, errorCode);
        if (ackKey && sentAckCache.has(ackKey)) {
            onSkip?.(node, errorCode);
            return;
        }
        if (ackKey && inFlight.has(ackKey)) {
            return inFlight.get(ackKey);
        }
        const task = Promise.resolve().then(async () => {
            try {
                await send(node, errorCode);
                if (ackKey) {
                    sentAckCache.set(ackKey, true);
                }
            }
            finally {
                if (ackKey && inFlight.get(ackKey) === task) {
                    inFlight.delete(ackKey);
                }
            }
        });
        if (ackKey) {
            inFlight.set(ackKey, task);
        }
        return task;
    };
};
exports.createAckSender = createAckSender;
