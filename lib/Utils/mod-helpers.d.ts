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

export declare const buildNativeButtons: (text: string, buttons?: any[], footer?: string) => any;
export declare const buildListMessage: (text: string, buttonText: string, sections?: any[], footer?: string) => any;
export declare const sendListMessage: (sock: any, jid: string, text: string, buttonText: string, sections: any[], footer?: string, opts?: any) => Promise<any>;
export declare const buildAiRich: (text: string, opts?: any) => any;
export declare const withAiIcon: (content?: any) => any;
export declare const isLidJid: (jid: any) => boolean;
export declare const lidToJid: (lid: string, map?: Record<string, string>) => string;
export declare const resolveLid: (jid: string, keyOrMap?: any) => string;
export declare const displayName: (pushName: string, jid: string, fallback?: string) => string;
export declare const channelJid: (id: string) => string;
export declare const buildAlbum: (items?: any[], caption?: string) => any;
export declare const fullProfilePic: (sock: any, jid: string) => Promise<string>;
export declare const sendNativeButtons: (sock: any, jid: string, text: string, buttons: any[], footer?: string, opts?: any) => Promise<any>;
export declare const sendAiRich: (sock: any, jid: string, text: string, opts?: any) => Promise<any>;
export declare const buildAiRichHtml: (html: string, opts?: any) => any;
export declare const sendAiRichHtml: (sock: any, jid: string, html: string, opts?: any) => Promise<any>;
export declare const buildSideButtons: (text: string, buttons?: any[], footer?: string, opts?: any) => any;
export declare const sendSideButtons: (sock: any, jid: string, text: string, buttons: any[], footer?: string, opts?: any) => Promise<any>;
