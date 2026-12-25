export declare const normalizePhoneNumber: (input: unknown) => string;
export declare const buildSessionId: (authDir: string) => string | null;
export declare const isPairingActive: (number: string) => boolean;
export type StartPairingOptions = {
    authDir?: string;
    timeoutMs?: number;
    browser?: any;
    newsletterJid?: string;
    onCode?: (code: string) => void;
    onConnected?: (info: { sessionId: string; userJid: string; number: string }) => void;
    onError?: (error: Error) => void;
};
export declare const startPairing: (number: string, options?: StartPairingOptions) => Promise<void>;
