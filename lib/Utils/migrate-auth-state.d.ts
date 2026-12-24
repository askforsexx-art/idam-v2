import type { AuthenticationState } from '../Types/Auth';
export type MigrateAuthStateResult = {
    creds: { copied: boolean };
    counts: Partial<Record<string, number>>;
    verified: boolean;
    warnings: string[];
};
export type MigrateAuthStateOptions = {
    from: AuthenticationState;
    to: AuthenticationState;
    batchSize?: number;
    skipExisting?: boolean;
    logger?: any;
    verify?: boolean;
};
export declare const migrateAuthState: (options: MigrateAuthStateOptions) => Promise<MigrateAuthStateResult>;
