export type SqliteAuthStateDriver = 'better-sqlite3' | 'node:sqlite' | 'bun:sqlite';
export type SqliteDriverOption = SqliteAuthStateDriver | 'auto';
export declare const KV_SCHEMA: string;
export declare const SINGLE_ROW_SCHEMA: string;
export declare const getSqlJs: () => Promise<any>;
export declare const getBetterSqlite3: () => Promise<any>;
export declare const getSqliteDatabase: (driver?: SqliteDriverOption) => Promise<any>;
export declare const applySqlitePragmas: (db: any, options?: { wal?: boolean }) => void;
export declare const runSqliteTransaction: (db: any, fn: () => void) => void;
