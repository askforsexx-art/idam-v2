// Ported from xbaileys (Elaina) (MIT) for IDAM-Baileys. Batch J-13 leftover integration.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachStatusAckHandler = void 0;
const attachStatusAckHandler = (ws, sendAck, logger, describeNode = node => node) => {
    const onStatus = node => {
        if (!node?.attrs?.id) {
            logger?.debug?.({ node: describeNode(node) }, 'status stanza without id, skipping ack');
            return;
        }
        void Promise.resolve()
            .then(() => sendAck(node))
            .catch(error => {
            logger?.error?.({ error, node: describeNode(node) }, 'failed to ack status stanza');
        });
    };
    ws.on('CB:status', onStatus);
    return () => ws.off('CB:status', onStatus);
};
exports.attachStatusAckHandler = attachStatusAckHandler;
