export type AuthStateStats = {
    totalFiles: number;
    totalBytes: number;
    byType: Record<string, { files: number; bytes: number }>;
};
export type PruneAuthStateOptions = {
     
    dryRun?: boolean;
     
    tmpMaxAgeMs?: number;
     
    senderKeyMemoryMaxAgeDays?: number;
     
    deviceListMaxAgeDays?: number;
     
    tctokenMaxAgeDays?: number;
     
    senderKeyMaxAgeDays?: number;
     
    sessionMaxAgeDays?: number;
    now?: number;
};
export type PruneAuthStateResult = {
    dryRun: boolean;
    removed: Record<string, number>;
    removedFiles: number;
    freedBytes: number;
};
export declare const getAuthStateStats: (folder: string) => Promise<AuthStateStats>;
export declare const pruneAuthState: (folder: string, options?: PruneAuthStateOptions) => Promise<PruneAuthStateResult>;
