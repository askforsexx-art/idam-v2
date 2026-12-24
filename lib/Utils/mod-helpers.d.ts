export declare const presencePulse: (sock: any, jid: string, opts?: { typingMs?: number; type?: string }) => Promise<void>;
export type BroadcastResult = { jid: string; ok: boolean; id?: string; error?: string };
export declare const staggeredBroadcast: (sock: any, jids: string[], content: any, opts?: { delayMs?: number; onProgress?: (done: number, total: number) => void; options?: any }) => Promise<BroadcastResult[]>;
export declare const broadcast: typeof staggeredBroadcast;
export type TimerScheduler = {
    schedule: (jid: string, content: any, at: Date | number, options?: any) => string;
    cancel: (id: string) => boolean;
    list: () => { id: string; jid: string; at: any }[];
    clearAll: () => void;
};
export declare const createTimerScheduler: (sock: any, opts?: { onError?: (err: any, job: { id: string; jid: string }) => void }) => TimerScheduler;
export declare const healthSnapshot: (sock: any) => { user: any; me: string | null; ws: any; lastPing: any; timestamp: number };
export declare const jidTools: {
    toUser: (jid: string) => string;
    isGroup: (jid: string) => boolean;
    isStatus: (jid: string) => boolean;
    phoneOf: (jid: string) => string;
    lidGuess: (pn: string) => string;
};
