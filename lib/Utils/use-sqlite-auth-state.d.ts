import type { AuthenticationState } from '../Types/index.js';
import type { SqliteDriverOption } from './sqlite-auth-utils.js';
export interface SqliteAuthStateOptions {
    fileName?: string;
    migrateFromFolder?: string;
    logger?: any;
    maxPreKeys?: number;
    compactThresholdBytes?: number;
    encryptionKey?: Buffer | string;
    driver?: SqliteDriverOption;
}
export declare const useSqliteAuthState: (pathOrFolder: string, options?: SqliteAuthStateOptions) => Promise<{
    state: AuthenticationState;
    saveCreds: () => Promise<void>;
    db: any;
    close: () => void;
    compact: () => void;
    prunePreKeys: (...args: any[]) => any;
}>;
