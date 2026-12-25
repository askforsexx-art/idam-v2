"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeRefusedRecipients = exports.assertSessionsSkippingRefused = exports.isRefusedPrekeyFetch = void 0;
const boom_1 = require("@hapi/boom");
const DEVICE_REFUSAL_CODES = new Set([404, 406]);
const REFUSALS_ISOLATED = 4;
const MIN_PROBE_BUDGET = 8;
const isRefusedPrekeyFetch = (err) => err instanceof boom_1.Boom && typeof err.data === 'number' && DEVICE_REFUSAL_CODES.has(err.data);
exports.isRefusedPrekeyFetch = isRefusedPrekeyFetch;
const assertSessionsSkippingRefused = async (assertSessions, jids, logger) => {
    const refused = [];
    const unique = [...new Set(jids)];
    let budget = Math.max(MIN_PROBE_BUDGET, REFUSALS_ISOLATED * 2 * Math.ceil(Math.log2(unique.length || 1)));
    let exhausted = false;
    const attempt = async (batch) => {
        if (budget-- <= 0) {
            exhausted = true;
            return;
        }
        try {
            await assertSessions(batch);
        }
        catch (err) {
            if (!(0, exports.isRefusedPrekeyFetch)(err)) {
                throw err;
            }
            if (batch.length === 1) {
                refused.push(batch[0]);
                logger.warn({ jid: batch[0], err }, 'prekey fetch refused for device, sending to the others');
                return;
            }
            const mid = Math.ceil(batch.length / 2);
            await attempt(batch.slice(0, mid));
            await attempt(batch.slice(mid));
        }
    };
    if (unique.length) {
        await attempt(unique);
    }
    if (exhausted) {
        logger.warn({ devices: unique.length, refused: refused.length }, 'prekey refusal bisection stopped at its budget; unresolved devices are left without a session');
    }
    return refused;
};
exports.assertSessionsSkippingRefused = assertSessionsSkippingRefused;
const removeRefusedRecipients = (recipients, refused) => {
    if (!refused?.length) {
        return;
    }
    const refusedSet = new Set(refused);
    for (let i = recipients.length - 1; i >= 0; i--) {
        if (refusedSet.has(recipients[i])) {
            recipients.splice(i, 1);
        }
    }
};
exports.removeRefusedRecipients = removeRefusedRecipients;
