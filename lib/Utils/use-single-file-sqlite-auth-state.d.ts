import type { AuthenticationState } from '../Types/index.js';
 
export declare const useSingleFileSQLiteAuthState: (filePath: string) => Promise<{
    state: AuthenticationState;
    saveCreds: () => Promise<void>;
}>;
