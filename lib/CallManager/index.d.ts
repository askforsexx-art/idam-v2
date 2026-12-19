import type { CallManager } from './dist/manager.js';
export * from './dist/index.js';
export declare const adaptSocket: <T extends object>(sock: T) => T;
export declare const createCallManager: (sock: any, options?: { dialRelay?: unknown }) => CallManager;
