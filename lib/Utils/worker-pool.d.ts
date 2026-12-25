
export declare const POOL_SIZE: number;
export declare class WorkerPool {
    constructor(workerPath: string, size?: number);
    run(task: any): Promise<any>;
    shutdown(): Promise<void>;
}
export declare const getCryptoPool: (size?: number) => WorkerPool;
