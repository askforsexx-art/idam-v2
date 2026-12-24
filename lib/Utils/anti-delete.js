"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachAntiDelete = exports.createMessageStoreHandler = exports.createAntiDeleteHandler = exports.getDeletedMessageKey = exports.isDeleteMessage = exports.MessageStore = void 0;
const WAProto_1 = require("../../WAProto");
const Types_1 = require("../Types");

class MessageStore {
    constructor(options = {}) {
        this.store = new Map();
        this.deletedMessages = new Map();
        this.options = {
            maxMessagesPerChat: options.maxMessagesPerChat || 1000,
            ttl: options.ttl || 24 * 60 * 60 * 1000,
            cleanupInterval: options.cleanupInterval || 60 * 60 * 1000
        };
        this.startCleanup();
    }
    startCleanup() {
        this.cleanupTimer = setInterval(() => this.cleanup(), this.options.cleanupInterval);
        if (typeof this.cleanupTimer?.unref === 'function') this.cleanupTimer.unref();
    }
    stopCleanup() {
        if (this.cleanupTimer) clearInterval(this.cleanupTimer);
    }
    cleanup() {
        const now = Date.now();
        const cutoff = now - this.options.ttl;
        for (const [chatId, messages] of this.store) {
            for (const [msgId, stored] of messages) {
                if (stored.storedAt < cutoff) messages.delete(msgId);
            }
            if (messages.size === 0) this.store.delete(chatId);
        }
        for (const [key, info] of this.deletedMessages) {
            if (info.deletedAt < cutoff) this.deletedMessages.delete(key);
        }
    }
    getKey(key) {
        return `${key.remoteJid}:${key.id}`;
    }
    storeMessage(message) {
        const chatId = message.key?.remoteJid;
        if (!chatId || !message.key?.id) return;
        let chatMessages = this.store.get(chatId);
        if (!chatMessages) {
            chatMessages = new Map();
            this.store.set(chatId, chatMessages);
        }
        if (!chatMessages.has(message.key.id) && chatMessages.size >= this.options.maxMessagesPerChat) {
            const oldestKey = chatMessages.keys().next().value;
            if (oldestKey) chatMessages.delete(oldestKey);
        }
        chatMessages.set(message.key.id, { message, storedAt: Date.now(), isDeleted: false });
    }
    storeMessages(messages) {
        for (const msg of messages || []) this.storeMessage(msg);
    }
    getMessage(key) {
        if (!key?.remoteJid || !key?.id) return undefined;
        return this.store.get(key.remoteJid)?.get(key.id);
    }
    getOriginalMessage(key) {
        return this.getMessage(key)?.message;
    }
    markAsDeleted(key, deletedBy) {
        const stored = this.getMessage(key);
        if (!stored) return null;
        const now = Date.now();
        stored.isDeleted = true;
        stored.deletedAt = now;
        stored.deletedBy = deletedBy;
        const info = {
            originalMessage: stored.message,
            key,
            deletedAt: now,
            deletedBy,
            isRevokedBySender: !deletedBy || deletedBy === stored.message.key.participant || deletedBy === stored.message.key.remoteJid
        };
        this.deletedMessages.set(this.getKey(key), info);
        return info;
    }
    getDeletedMessage(key) {
        return this.deletedMessages.get(this.getKey(key));
    }
    getAllDeletedMessages() {
        return Array.from(this.deletedMessages.values());
    }
    getDeletedMessagesByChat(chatId) {
        return Array.from(this.deletedMessages.values()).filter(info => info.key.remoteJid === chatId);
    }
    getChatMessages(chatId) {
        const chatMessages = this.store.get(chatId);
        if (!chatMessages) return [];
        return Array.from(chatMessages.values()).map(s => s.message);
    }
    getChatIds() {
        return Array.from(this.store.keys());
    }
    getStats() {
        let totalMessages = 0;
        for (const messages of this.store.values()) totalMessages += messages.size;
        return { totalChats: this.store.size, totalMessages, totalDeleted: this.deletedMessages.size };
    }
    clear() {
        this.store.clear();
        this.deletedMessages.clear();
    }
    clearChat(chatId) {
        this.store.delete(chatId);
    }
    getAllMessages() {
        const all = {};
        for (const [chatId, messages] of this.store) {
            all[chatId] = Array.from(messages.values()).map(s => s.message);
        }
        return all;
    }
}
exports.MessageStore = MessageStore;

const isDeleteMessage = (message) => {
    const content = message?.message;
    if (!content) return false;
    return content.protocolMessage?.type === WAProto_1.proto.Message.ProtocolMessage.Type.REVOKE;
};
exports.isDeleteMessage = isDeleteMessage;

const getDeletedMessageKey = (message) => {
    const protoMsg = message?.message?.protocolMessage;
    if (protoMsg?.type !== WAProto_1.proto.Message.ProtocolMessage.Type.REVOKE) return null;
    return protoMsg.key || null;
};
exports.getDeletedMessageKey = getDeletedMessageKey;

const createAntiDeleteHandler = (store, queue) => {
    return (updates) => {
        const deletedMessages = [];
        for (const entry of updates || []) {
            const { key, update } = entry || {};
            if (!key || !update) continue;
            const isRevoke = update.messageStubType === Types_1.WAMessageStubType.REVOKE;
            const isCleared = update.message === null;
            if (isRevoke || isCleared) {
                const deletedInfo = store.markAsDeleted(key, update.messageStubParameters?.[0]);
                if (deletedInfo) {
                    deletedMessages.push(deletedInfo);
                    if (queue) queue.push(deletedInfo);
                }
            }
        }
        return deletedMessages;
    };
};
exports.createAntiDeleteHandler = createAntiDeleteHandler;

const createMessageStoreHandler = (store) => {
    return ({ messages }) => {
        const regularMessages = (messages || []).filter(msg => {
            const content = msg?.message;
            if (!content) return false;
            if (content.protocolMessage) return false;
            if (content.senderKeyDistributionMessage) return false;
            return true;
        });
        store.storeMessages(regularMessages);
    };
};
exports.createMessageStoreHandler = createMessageStoreHandler;

const attachAntiDelete = (sock, options = {}) => {
    const store = options.store || new MessageStore(options);
    const queue = [];
    const onUpsert = ({ messages }) => {
        for (const msg of messages || []) {
            if (isDeleteMessage(msg)) {
                const deletedKey = getDeletedMessageKey(msg);
                if (deletedKey) {
                    const info = store.markAsDeleted(deletedKey, msg.key?.participant || msg.key?.remoteJid);
                    if (info) queue.push(info);
                }
                continue;
            }
            const content = msg?.message;
            if (!content || content.protocolMessage || content.senderKeyDistributionMessage) continue;
            store.storeMessage(msg);
        }
    };
    const onUpdate = createAntiDeleteHandler(store, queue);
    sock.ev.on('messages.upsert', onUpsert);
    sock.ev.on('messages.update', onUpdate);
    const api = {
        store,
        get: (key) => store.getMessage(key),
        getOriginal: (key) => store.getOriginalMessage(key),
        getDeleted: (key) => store.getDeletedMessage(key),
        getAllDeleted: () => store.getAllDeletedMessages(),
        pullDeleted: () => queue.splice(0, queue.length),
        restore: async (key, toJid) => {
            const info = store.getDeletedMessage(key);
            const original = info?.originalMessage || store.getOriginalMessage(key);
            if (!original) return null;
            return sock.sendMessage(toJid || key.remoteJid, { forward: original });
        },
        size: () => store.getStats().totalMessages,
        stop: () => {
            const off = sock.ev.off?.bind(sock.ev) || sock.ev.removeListener?.bind(sock.ev);
            if (off) {
                off('messages.upsert', onUpsert);
                off('messages.update', onUpdate);
            }
            store.stopCleanup();
        }
    };
    try { sock.antiDelete = api; } catch { }
    return api;
};
exports.attachAntiDelete = attachAntiDelete;
