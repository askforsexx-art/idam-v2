import type { WAVersion } from '../Types';
import type { ILogger } from './logger';
export declare const WA_WEB_VERSION_CACHE_MS: number;
export type ResolveWaWebVersionOptions = {
    logger?: ILogger;
    options?: RequestInit;
    timeoutMs?: number;
    cacheMs?: number;
    force?: boolean;
    minimum?: WAVersion;
};
export declare const isOlderWaVersion: (a: WAVersion, b: WAVersion) => boolean;
export declare const fetchWaWebVersionFromCheckUpdate: (options?: RequestInit) => Promise<WAVersion>;
export declare const resolveWaWebVersion: (options?: ResolveWaWebVersionOptions) => Promise<WAVersion | undefined>;
export declare const getCachedWaWebVersion: () => WAVersion | undefined;
export declare const clearWaWebVersionCache: () => void;
