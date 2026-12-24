import type { AuthenticationState } from '../Types/index.js';
import type { SqliteDriverOption } from './sqlite-auth-utils.js';
export interface MultiFileSQLiteAuthStateOptions {
    driver?: SqliteDriverOption;
}
export declare const useMultiFileSQLiteAuthState: (folder: string, options?: MultiFileSQLiteAuthStateOptions) => Promise<{
    state: AuthenticationState;
    saveCreds: () => Promise<void>;
}>;
