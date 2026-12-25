export declare const IOS_PLATFORMS: readonly string[];
export declare const getPairedPlatform: (creds?: { platform?: string }) => string;
export declare const isIOSDevice: (creds?: { platform?: string }) => boolean;
export declare const formatInteractiveAsText: (content?: any) => string;
export declare const createSendInteractive: (deps: { sendMessage: (jid: string, content: any, options?: any) => Promise<any>; getCreds?: () => any; logger?: any }) => (jid: string, content: any, options?: any) => Promise<any>;
export declare const attachIOSCompat: (sock: any) => any;
