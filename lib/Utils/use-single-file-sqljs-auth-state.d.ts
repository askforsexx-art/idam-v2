import type { AuthenticationState } from '../Types/index.js';
 
export declare const useSingleFileSQLJsAuthState: (filePath: string) => Promise<{
    state: AuthenticationState;
    saveCreds: () => Promise<void>;
}>;
