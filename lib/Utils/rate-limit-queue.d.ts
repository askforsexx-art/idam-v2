export type RateLimitQueueOptions = {
    /** max tasks started per second (interval cap), default 1 */
    messagesPerSecond?: number;
    /** how many tasks may run concurrently, default 1 */
    concurrency?: number;
    /** random extra delay 0..jitterMs added before each task */
    jitterMs?: number;
    /** max waiting jobs; 0 = unbounded. Overflow rejects with code QUEUE_FULL */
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
