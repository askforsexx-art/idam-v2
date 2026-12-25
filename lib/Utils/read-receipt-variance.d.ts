
export interface ReadReceiptVarianceConfig { minMs?: number; maxMs?: number; skipProbability?: number; rng?: () => number; }
export declare const computeReadDelay: (config?: ReadReceiptVarianceConfig, rng?: () => number) => number | null;
export declare const readReceiptVariance: (config?: ReadReceiptVarianceConfig, rng?: () => number) => number | null;
export declare const scheduleReadReceipt: (sock: any, keys: any, config?: ReadReceiptVarianceConfig) => Promise<{ scheduled: boolean; reason?: string; delayMs: number | null; cancel?: () => void }>;
export declare const gaussianDelay: (rng: () => number, min: number, max: number) => number;
