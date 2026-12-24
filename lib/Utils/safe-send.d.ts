export declare const safeSend: (sock: any, jid: string, content: any, options?: any, opts?: { retries?: number; baseDelay?: number }) => Promise<any>;
export declare const exportSession: (folder: string, outFile: string) => Promise<string>;
export declare const importSession: (bundleFile: string, folder: string) => Promise<string>;
export declare const withTimeout: <T>(promise: Promise<T>, ms: number, label?: string) => Promise<T>;
