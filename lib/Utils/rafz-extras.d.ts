export declare const createMessageScheduler: (sock: any) => { schedule: (jid: string, content: any, at: any, options?: any) => string; cancel: (id: string) => boolean; list: () => { id: string; jid: string; at: any }[] };
export declare const createAntiDelete: (sock: any, options?: any) => any;
export declare const broadcast: (sock: any, jids: string[], content: any, options?: any) => Promise<{ jid: string; ok: boolean; id?: string; error?: string }[]>;
export declare const jidTools: { toUser: (jid: string) => string; isGroup: (jid: string) => boolean; isStatus: (jid: string) => boolean; phoneOf: (jid: string) => string; lidGuess: (pn: string) => string };
export declare const presencePulse: (sock: any, jid: string, options?: { typingMs?: number }) => Promise<void>;
export declare const healthSnapshot: (sock: any) => { user: any; ws: any; lastPing: any; timestamp: number };
