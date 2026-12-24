import type { SignalDataTypeMap, SignalKeyStore } from '../Types/Auth.js';
export declare class UsernameMappingStore {
    constructor(keyStore: Pick<SignalKeyStore, 'get' | 'set'>, options?: { maxSize?: number; logger?: any });
    getLIDForUsername(username: string): Promise<string | null>;
    getUsernameForLID(lidJid: string): Promise<string | null>;
    storeMapping(username: string, lidJid: string): Promise<boolean>;
    storeMappings(pairs: Array<{ username?: string; name?: string; lid?: string; lidJid?: string }>): Promise<number>;
    removeByUsername(username: string): Promise<boolean>;
    clearCache(): void;
    readonly size: number;
}
export declare const createUsernameMappingStore: (keyStore: Pick<SignalKeyStore, 'get' | 'set'>, opts?: { maxSize?: number; logger?: any }) => UsernameMappingStore;
export type { SignalDataTypeMap };
