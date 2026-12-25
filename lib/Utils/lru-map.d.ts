
export declare class LRUMap<K = any, V = any> {
    constructor(opts?: { max?: number; ttl?: number });
    get(key: K): V | undefined;
    set(key: K, value: V): this;
    has(key: K): boolean;
    delete(key: K): boolean;
    clear(): void;
    readonly size: number;
}
