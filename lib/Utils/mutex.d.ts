
export declare class Mutex {
    isLocked(): boolean;
    acquire(): Promise<() => void>;
    release(): void;
    waitForUnlock(): Promise<void>;
    runExclusive<T>(fn: () => Promise<T> | T): Promise<T>;
    withLock<T>(fn: () => Promise<T> | T): Promise<T>;
}
export declare class Semaphore {
    constructor(count?: number);
    acquire(): Promise<() => void>;
    release(): void;
    runExclusive<T>(fn: () => Promise<T> | T): Promise<T>;
}
export declare const makeMutex: () => Mutex;
export declare const makeKeyedMutex: () => { mutexFor(key: string): Mutex; run<T>(key: string, fn: () => Promise<T> | T): Promise<T>; withLock<T>(key: string, fn: () => Promise<T> | T): Promise<T>; delete(key: string): boolean; size(): number };
