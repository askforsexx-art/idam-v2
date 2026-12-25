"use strict";
/* Ported from Pasqua Baileys lib/Utils/meta-compositing.js (MIT). Meta AI-style progress compositing over rich responses. */
/**
 * Lia@Changes [WIP]
 * Meta Compositing — send rich messages with Meta AI-style progress indicator.
 *
 * UNIVERSAL VERSION: Works on ALL WhatsApp clients.
 *   - Native Meta AI rendering for compatible clients (Beta, AI-enabled)
 *   - Plain text fallback for regular clients (no "Update WhatsApp")
 *
 * metaTyping() — shows the "typing..." / planning steps indicator.
 * sendMetaComposited() — full flow: typing → delete → final message.
 *
 * If you use or copy this code, please credit @pasqua-baileys/baileys.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSteps = exports.sendMetaComposited = exports.metaTyping = exports.buildPlainPlaceholder = exports.buildCompositingPlaceholder = exports.buildProgressIndicator = exports.supportsMetaRendering = exports.PlanningStepStatus = void 0;
const index_js_1 = require("../../WAProto");
const rich_message_utils_js_1 = require("./rich-message-utils");
const index_js_2 = require("../Defaults");
const messages_js_1 = require("./messages");
const generics_js_1 = require("./generics");
// ─── Step status enum ───
exports.PlanningStepStatus = {
    IN_PROGRESS: 0,
    DONE: 1,
    FAILED: 2
};
/**
 * Check whether the socket explicitly allows native Meta AI progress rendering.
 * WhatsApp has not opened this rendering to third-party bots, so callers must
 * opt in per message with useNativeMeta and per socket with forceMetaRendering.
 */
const supportsMetaRendering = (_jid, config = {}) => {
    return config.forceMetaRendering === true;
};
exports.supportsMetaRendering = supportsMetaRendering;
/**
 * Build a BotProgressIndicatorMetadata object.
 */
const buildProgressIndicator = (description, steps = [], estimatedMs) => {
    const stepsMetadata = steps.map(step => {
        const s = {
            statusTitle: step.title,
            status: step.status ?? exports.PlanningStepStatus.IN_PROGRESS
        };
        if (step.body)
            s.statusBody = step.body;
        if (step.isReasoning)
            s.isReasoning = true;
        if (step.isEnhancedSearch)
            s.isEnhancedSearch = true;
        return s;
    });
    const indicator = { stepsMetadata };
    if (description)
        indicator.progressDescription = description;
    if (estimatedMs != null)
        indicator.estimatedCompletionTime = estimatedMs;
    return indicator;
};
exports.buildProgressIndicator = buildProgressIndicator;
/**
 * Build the native Meta AI compositing placeholder (for compatible clients only).
 */
const buildCompositingPlaceholder = ({ description = 'Thinking…', steps = [], estimatedMs, placeholderText = '' } = {}) => {
    const progressIndicatorMetadata = (0, exports.buildProgressIndicator)(description, steps, estimatedMs);
    const textEncoder = new TextEncoder();
    const unifiedData = textEncoder.encode(JSON.stringify({
        response_id: crypto.randomUUID(),
        sections: placeholderText ? [{
                view_model: {
                    primitive: {
                        text: placeholderText,
                        inline_entities: [],
                        __typename: 'GenAIMarkdownTextUXPrimitive'
                    },
                    __typename: 'GenAISingleLayoutViewModel'
                }
            }] : []
    }));
    const richResponseMessage = {
        messageType: index_js_1.proto.AIRichResponseMessageType.AI_RICH_RESPONSE_TYPE_STANDARD,
        unifiedResponse: { data: unifiedData },
        submessages: []
    };
    return {
        messageContextInfo: {
            botMetadata: {
                pluginMetadata: {},
                progressIndicatorMetadata,
                verificationMetadata: {
                    proofs: [{
                            certificateChain: [
                                (0, rich_message_utils_js_1.botMetadataCertificate)(684),
                                (0, rich_message_utils_js_1.botMetadataCertificate)(892)
                            ],
                            version: 1,
                            useCase: 1,
                            signature: (0, rich_message_utils_js_1.botMetadataSignature)()
                        }]
                },
                botRenderingConfigMetadata: index_js_2.BOT_RENDERING_CONFIG_METADATA
            }
        },
        botForwardedMessage: {
            message: { richResponseMessage }
        }
    };
};
exports.buildCompositingPlaceholder = buildCompositingPlaceholder;
/**
 * Build a plain-text placeholder that works on ALL WhatsApp clients.
 */
const buildPlainPlaceholder = (description = 'Thinking…', steps = [], placeholderText = '') => {
    const stepLines = steps.map(step => {
        const icon = step.status === exports.PlanningStepStatus.DONE ? '✓' :
            step.status === exports.PlanningStepStatus.FAILED ? '✗' : '○';
        return `${icon} ${step.title}`;
    }).join('\n');
    let text = `_${description}_`;
    if (stepLines)
        text += `\n\n${stepLines}`;
    if (placeholderText)
        text += `\n\n${placeholderText}`;
    return { text };
};
exports.buildPlainPlaceholder = buildPlainPlaceholder;
/**
 * metaTyping — sends the progress/compositing indicator.
 * UNIVERSAL: plain text is the default. Native Meta progress is sent only when
 * useNativeMeta is true and the socket config sets forceMetaRendering: true.
 */
const metaTyping = async (sock, jid, { description = 'Thinking…', steps = [], estimatedMs, placeholderText = '', useNativeMeta = false } = {}) => {
    // Show typing indicator
    await sock.sendPresenceUpdate('composing', jid);
    if (useNativeMeta && (0, exports.supportsMetaRendering)(jid, sock.config)) {
        const placeholder = (0, exports.buildCompositingPlaceholder)({
            description, steps, estimatedMs, placeholderText
        });
        return sock.sendMessage(jid, { raw: true, ...placeholder });
    }
    // Universal fallback: plain text placeholder
    const plainSteps = steps.map(s => ({ ...s, status: exports.PlanningStepStatus.IN_PROGRESS }));
    const placeholder = (0, exports.buildPlainPlaceholder)(description, plainSteps, placeholderText);
    return sock.sendMessage(jid, placeholder);
};
exports.metaTyping = metaTyping;
/**
 * sendMetaComposited — full Meta AI flow (UNIVERSAL).
 *   1. Send progress indicator
 *   2. Wait thinkingMs
 *   3. Delete placeholder
 *   4. Send final message fresh
 */
const sendMetaComposited = async (sock, jid, content, { thinkingMs = 2000, description = 'Thinking…', steps = [], placeholderText = '', sendOptions = {}, useNativeMeta = false } = {}) => {
    const placeholder = await (0, exports.metaTyping)(sock, jid, {
        description, steps, estimatedMs: thinkingMs, placeholderText, useNativeMeta
    });
    try {
        await (0, generics_js_1.delay)(thinkingMs);
        if (placeholder?.key) {
            await sock.sendMessage(jid, { delete: placeholder.key });
        }
    }
    catch (_) { }
    await sock.sendPresenceUpdate('paused', jid);
    return sock.sendMessage(jid, content, sendOptions);
};
exports.sendMetaComposited = sendMetaComposited;
/**
 * Convenience: build a steps array from plain strings.
 */
const buildSteps = (titles, status = exports.PlanningStepStatus.IN_PROGRESS) => titles.map(title => ({ title, status }));
exports.buildSteps = buildSteps;
