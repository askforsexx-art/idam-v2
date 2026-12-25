
export declare const SCHEDULED_MESSAGE_RETENTION_SECONDS: number;
export declare const SCHEDULED_MESSAGE_LIMIT_NACK_CODE: number;
export declare const parseScheduledMessageMeta: (stanza: any) => any;
export declare const decodeScheduledMessageRevealKey: (rk: any) => Buffer;
export declare const decryptConditionalRevealMessage: (message: any, revealKey: Buffer, outerMessageSecret?: any) => any;
export declare const encryptScheduledMessage: (...args: any[]) => any;
export declare const buildScheduledMessageMetaNode: (...args: any[]) => any;
export declare const getUnschedulableReason: (message: any) => string | null;
export declare const pendingScheduledMessageCacheKey: (revealKeyId: string) => string;
export declare const orphanRevealKeyCacheKey: (revealKeyId: string) => string;
export declare const sentScheduledMessageCacheKey: (chatJid: string, messageId: string) => string;
export declare const cancelledScheduledMessageCacheKey: (revealKeyId: string) => string;
