export declare const isScheduledMessage: (msg: any) => boolean;
export declare const getScheduledMessageTime: (msg: any) => Date | null;
export declare const getMessagePaymentInfo: (msg: any) => any;
export declare const getMessageCommentMetadata: (msg: any) => any;
export declare const getMessageAddOns: (msg: any) => any[];
export declare const getPollCorrectAnswer: (pollMsg: any) => string | null;
export declare const toJid: (id?: string) => string;
export declare const getSenderLid: (message: any) => { jid: string; lid: string };
