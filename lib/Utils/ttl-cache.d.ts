 
export declare class TTLCache<T = any> {
    constructor(options?: {
         
        stdTTL?: number;
         
        maxKeys?: number;
         
        max?: number;
         
        ttl?: number;
    });
    get(key: string | number): T | undefined;
    set(key: string | number, value: T, ttl?: number): boolean;
    has(key: string | number): boolean;
    del(keys: string | number | Array<string | number>): number;
    take(key: string | number): T | undefined;
    mget(keys: Array<string | number>): Record<string, T>;
    mset(list: Array<{ key: string | number; value?: T; val?: T; ttl?: number }>): boolean;
    keys(): string[];
    flushAll(): void;
    getStats(): { hits: number; misses: number; keys: number; ksize: number; vsize: number };
    close(): void;
    on(): this;
    off(): this;
    removeAllListeners(): this;
    readonly size: number;
}
export default TTLCache;

export type SweepBudget = { remaining: number };
export declare const startExpiring: (cache: { expire(now: number, budget?: SweepBudget): Generator<void> | void }) => void;
export declare const stopExpiring: (cache: { expire(now: number, budget?: SweepBudget): Generator<void> | void }) => void;
export declare class TtlCache<T = any> {
    constructor(options: { stdTTL: number; updateAgeOnGet?: boolean });
    readonly size: number;
    get(key: string): T | undefined;
    set(key: string, value: T, ttl?: number): boolean;
    del(key: string): number;
    mget(keys: string[]): Promise<Record<string, T>>;
    mset(entries: Array<{ key: string; value: T }>): boolean;
    mdel(keys: string[]): number;
    flushAll(): void;
    close(): void;
    expire(now: number, budget?: SweepBudget): Generator<void> | void;
}
