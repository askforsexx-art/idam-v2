export declare const mapYielding: <T, R>(items: readonly T[], worker: (item: T) => Promise<R>, options?: { concurrency?: number; sliceMs?: number }) => Promise<R[]>;
