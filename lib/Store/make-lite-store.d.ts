
export type LiteStoreBackend = any;
export declare const memoryBackend: (...args: any[]) => LiteStoreBackend;
export declare const sqliteBackend: (...args: any[]) => LiteStoreBackend;
export declare const redisBackend: (...args: any[]) => LiteStoreBackend;
export declare const makeLiteStore: (...args: any[]) => any;
