import type { AuthenticationState } from '../Types/index.js';
 
export declare const useMultiFileSQLJsAuthState: (folder: string) => Promise<{
    state: AuthenticationState;
    saveCreds: () => Promise<void>;
}>;
