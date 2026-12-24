import type { AuthenticationState } from '../Types/index.js';
 
export declare const useMultiFileSQLiteAuthState: (folder: string) => Promise<{
    state: AuthenticationState;
    saveCreds: () => Promise<void>;
}>;
