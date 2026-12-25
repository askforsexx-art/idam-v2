export declare const attachGroupHistory: (sock: any, deps?: any) => {
    sendGroupHistory: (groupJid: string, receivers: string[], messages: any[], options?: any) => Promise<{ bundle: any; sharedMessageKeys: any[]; notice?: any; noticeError?: Error }>;
    importGroupHistoryBundle: (message: any) => Promise<any[]>;
};
export declare const makeGroupHistorySocket: (config: any, deps?: any) => any;
