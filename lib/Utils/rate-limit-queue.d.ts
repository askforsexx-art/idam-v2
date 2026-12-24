export type RateLimitQueueOptions = {
     
    messagesPerSecond?: number;
     
    concurrency?: number;
     
    jitterMs?: number;
     
    maxQueue?: number;
};
export declare class RateLimitQueue {
    constructor(options?: RateLimitQueueOptions);
    readonly pending: number;
    readonly size: number;
    add<T>(fn: () => Promise<T> | T): Promise<T>;
    onIdle(): Promise<void>;
    clear(): void;
}
export declare function createRateLimitQueue(options?: RateLimitQueueOptions): RateLimitQueue;
