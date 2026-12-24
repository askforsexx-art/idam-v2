import type { AuthenticationState } from '../Types/index.js';
import type { SqliteDriverOption } from './sqlite-auth-utils.js';
export interface SingleFileSQLiteAuthStateOptions {
    driver?: SqliteDriverOption;
}
export declare const useSingleFileSQLiteAuthState: (filePath: string, options?: SingleFileSQLiteAuthStateOptions) => Promise<{
    state: AuthenticationState;
    saveCreds: () => Promise<void>;
    close: () => void;
}>;
