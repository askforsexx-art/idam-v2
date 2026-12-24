"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.claimInboundMessage = void 0;
const Types_1 = require("../Types");
const generics_1 = require("./generics");
const lock_manager_1 = require("./lock-manager");

const processedMessageLocks = (0, lock_manager_1.makeLockManager)();

const claimInboundMessage = async (message, processedMessageCache, meId, logger) => {
    if (!processedMessageCache || !message.key?.id) return { duplicate: false };
    const sender = (0, generics_1.getKeyAuthor)(message.key, meId ?? 'me');
    const key = `${message.key.id}:${message.key.remoteJid}:${sender}`;
    return processedMessageLocks.withLock({ namespace: 'process-msg', id: key }, async () => {
        if (await processedMessageCache.get(key)) {
            logger?.debug?.({ msgId: message.key.id, sender }, 'processMessage: skipping redelivered message (M8 guard)');
            return { duplicate: true };
        }
        if (message.messageStubType === Types_1.WAMessageStubType.CIPHERTEXT) return { duplicate: false };
        await processedMessageCache.set(key, true);
        return { duplicate: false, key };
    });
};
exports.claimInboundMessage = claimInboundMessage;
