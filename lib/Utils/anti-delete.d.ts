import type { WAMessage, WAMessageKey } from '../Types/index.js';
export type StoredMessageRecord = { message: WAMessage; storedAt: number; isDeleted: boolean; deletedAt?: number; deletedBy?: string };
export type DeletedMessageInfo = { originalMessage: WAMessage; key: WAMessageKey; deletedAt: number; deletedBy?: string; isRevokedBySender: boolean };
export declare class MessageStore {
    constructor(options?: { maxMessagesPerChat?: number; ttl?: number; cleanupInterval?: number });
    storeMessage(message: WAMessage): void;
    storeMessages(messages: WAMessage[]): void;
    getMessage(key: WAMessageKey): StoredMessageRecord | undefined;
    getOriginalMessage(key: WAMessageKey): WAMessage | undefined;
    markAsDeleted(key: WAMessageKey, deletedBy?: string): DeletedMessageInfo | null;
    getDeletedMessage(key: WAMessageKey): DeletedMessageInfo | undefined;
    getAllDeletedMessages(): DeletedMessageInfo[];
    getDeletedMessagesByChat(chatId: string): DeletedMessageInfo[];
    getChatMessages(chatId: string): WAMessage[];
    getChatIds(): string[];
    getStats(): { totalChats: number; totalMessages: number; totalDeleted: number };
    clear(): void;
    clearChat(chatId: string): void;
    getAllMessages(): Record<string, WAMessage[]>;
    cleanup(): void;
    stopCleanup(): void;
}
export declare const isDeleteMessage: (message: WAMessage) => boolean;
export declare const getDeletedMessageKey: (message: WAMessage) => WAMessageKey | null;
export declare const createAntiDeleteHandler: (store: MessageStore, queue?: DeletedMessageInfo[]) => (updates: any[]) => DeletedMessageInfo[];
export declare const createMessageStoreHandler: (store: MessageStore) => (payload: { messages: WAMessage[] }) => void;
export type AntiDeleteApi = {
    store: MessageStore;
    get: (key: WAMessageKey) => StoredMessageRecord | undefined;
    getOriginal: (key: WAMessageKey) => WAMessage | undefined;
    getDeleted: (key: WAMessageKey) => DeletedMessageInfo | undefined;
    getAllDeleted: () => DeletedMessageInfo[];
    pullDeleted: () => DeletedMessageInfo[];
    restore: (key: WAMessageKey, toJid?: string) => Promise<any>;
    size: () => number;
    stop: () => void;
};
export declare const attachAntiDelete: (sock: any, options?: { store?: MessageStore; maxMessagesPerChat?: number; ttl?: number; cleanupInterval?: number }) => AntiDeleteApi;
