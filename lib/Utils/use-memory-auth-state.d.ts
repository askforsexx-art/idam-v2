import type { AuthenticationState } from '../Types/index.js';

export interface MemoryAuthStore {
    read: (type: string, id: string) => Promise<any>;
    readMany: (type: string, ids: string[]) => Promise<Record<string, any>>;
    write: (type: string, id: string, value: any) => Promise<void>;
    apply: (writes: Array<{ type: string; id: string; value: any }>, removals: Array<{ type: string; id: string }>) => Promise<void>;
    clear: () => Promise<void>;
    close: () => Promise<void>;
    dump: () => Record<string, any>;
}

export interface MemoryAuthStateResult {
    state: AuthenticationState;
    saveCreds: () => Promise<void>;
    clearAuthState: () => Promise<void>;
    close: () => Promise<void>;
    store: MemoryAuthStore;
}

export declare const useInMemoryAuthState: () => Promise<MemoryAuthStateResult>;
export declare const useMemoryAuthState: typeof useInMemoryAuthState;
