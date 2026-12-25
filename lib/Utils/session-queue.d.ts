
export declare class SessionMessageQueue {
    constructor(concurrency?: number);
    push<T>(fn: () => Promise<T>): Promise<T>;
}
