'use strict';
// Ported from Pasqua bot-planning-replay (MIT) — ESM->CJS transpile for IDAM's CommonJS build (batch J-11).
/**
 * Lia@Changes [WIP]
 * botPlanningReplay — Meta AI-style live reasoning feed.
 *
 * UNIVERSAL VERSION: Works on ALL WhatsApp clients.
 *   - Native Meta AI rendering for compatible clients
 *   - Plain text fallback for regular clients (no "Update WhatsApp")
 *
 * Flow:
 *   Send placeholder (all steps pending)
 *     → edit: step[0] → DONE
 *     → edit: step[1] → DONE
 *     → ...
 *     → delete placeholder
 *     → send final message fresh
 *
 * If you use or copy this code, please credit @pasqua-baileys/baileys.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.mixedSteps = exports.buildSearchSteps = exports.buildReasoningSteps = exports.replayPlanningOnly = exports.replayPlanning = void 0;
const index_js_1 = require("../../WAProto/index");
const meta_compositing_js_1 = require("./meta-compositing");
const rich_message_utils_js_1 = require("./rich-message-utils");
const index_js_2 = require("../Defaults/index");
const generics_js_1 = require("./generics");
// ─── Internal: build native Meta AI frame ──────────────────────────────────
const buildReplayFrame = (description, steps, placeholderText = '') => {
    return (0, meta_compositing_js_1.buildCompositingPlaceholder)({ description, steps, placeholderText });
};
// ─── Internal: edit planning bubble (native Meta AI) ───────────────────────
const editPlanningBubble = async (sock, jid, key, description, steps, placeholderText) => {
    const updated = buildReplayFrame(description, steps, placeholderText);
    await sock.sendMessage(jid, { raw: true, edit: key, ...updated });
};
// ─── Internal: edit plain text bubble (universal) ──────────────────────────
const editPlainBubble = async (sock, jid, key, description, steps, placeholderText) => {
    const updated = (0, meta_compositing_js_1.buildPlainPlaceholder)(description, steps, placeholderText);
    await sock.sendMessage(jid, { edit: key, ...updated });
};
/**
 * replayPlanning — full live planning animation (UNIVERSAL).
 */
const replayPlanning = async (sock, jid, steps, finalContent, { description = 'Thinking…', placeholderText = '', stepDelayMs = 900, finalPauseMs = 600, abortOnDisconnect = true, sendOptions = {}, useNativeMeta = false } = {}) => {
    if (!steps?.length) {
        throw new Error('replayPlanning: steps array must have at least one entry');
    }
    let aborted = false;
    const onClose = () => { aborted = true; };
    if (abortOnDisconnect) {
        sock.ev?.once?.('connection.update', ({ connection }) => {
            if (connection === 'close')
                onClose();
        });
    }
    // Show typing
    await sock.sendPresenceUpdate('composing', jid);
    // Build initial steps (all pending)
    const initialSteps = steps.map(step => ({
        ...step,
        status: meta_compositing_js_1.PlanningStepStatus.IN_PROGRESS
    }));
    // Determine mode
    const isNative = useNativeMeta && false; // Always false for now — force universal
    // Send initial placeholder
    let placeholder;
    if (isNative) {
        placeholder = await sock.sendMessage(jid, {
            raw: true,
            ...buildReplayFrame(description, initialSteps, placeholderText)
        });
    }
    else {
        placeholder = await sock.sendMessage(jid, (0, meta_compositing_js_1.buildPlainPlaceholder)(description, initialSteps, placeholderText));
    }
    const key = placeholder?.key;
    // Replay loop
    try {
        const currentSteps = [...initialSteps];
        for (let i = 0; i < currentSteps.length; i++) {
            if (aborted)
                break;
            await (0, generics_js_1.delay)(stepDelayMs);
            if (aborted)
                break;
            currentSteps[i] = { ...currentSteps[i], status: meta_compositing_js_1.PlanningStepStatus.DONE };
            if (key) {
                if (isNative) {
                    await editPlanningBubble(sock, jid, key, description, currentSteps, placeholderText);
                }
                else {
                    await editPlainBubble(sock, jid, key, description, currentSteps, placeholderText);
                }
            }
        }
        if (!aborted && finalPauseMs > 0) {
            await (0, generics_js_1.delay)(finalPauseMs);
        }
        if (key && !aborted) {
            await sock.sendMessage(jid, { delete: key });
        }
    }
    catch (err) {
        try {
            if (key)
                await sock.sendMessage(jid, { delete: key });
        }
        catch (_) { }
    }
    await sock.sendPresenceUpdate('paused', jid);
    // Skip final send if _skipFinalSend is set (for replayPlanningOnly)
    if (sendOptions._skipFinalSend)
        return placeholder;
    return sock.sendMessage(jid, finalContent, sendOptions);
};
exports.replayPlanning = replayPlanning;
/**
 * replayPlanningOnly — animation WITHOUT final message.
 */
const replayPlanningOnly = async (sock, jid, steps, options = {}) => {
    return (0, exports.replayPlanning)(sock, jid, steps, null, {
        ...options,
        sendOptions: { ...options.sendOptions, _skipFinalSend: true }
    });
};
exports.replayPlanningOnly = replayPlanningOnly;
/**
 * buildReasoningSteps — steps with isReasoning: true.
 */
const buildReasoningSteps = (titles) => titles.map(title => ({ title, isReasoning: true }));
exports.buildReasoningSteps = buildReasoningSteps;
/**
 * buildSearchSteps — steps with isEnhancedSearch: true.
 */
const buildSearchSteps = (titles) => titles.map(title => ({ title, isEnhancedSearch: true }));
exports.buildSearchSteps = buildSearchSteps;
/**
 * mixedSteps — mix reasoning + search + plain steps.
 */
const mixedSteps = (defs) => defs.map(({ title, body, type }) => ({
    title,
    ...(body ? { body } : {}),
    ...(type === 'reasoning' ? { isReasoning: true } : {}),
    ...(type === 'search' ? { isEnhancedSearch: true } : {})
}));
exports.mixedSteps = mixedSteps;
