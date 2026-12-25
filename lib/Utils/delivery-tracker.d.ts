
export interface DeliveryTrackerConfig { windowMs?: number; maxTracked?: number; }
export declare class DeliveryTracker {
    constructor(config?: DeliveryTrackerConfig);
    trackSent(id: string, jid?: string | null, at?: number): any;
    trackDelivered(id: string, at?: number): any;
    trackRead(id: string, at?: number): any;
    recordFailure(jid?: string | null, at?: number): void;
    markFailed(id: string, at?: number): void;
    getMessage(id: string): any;
    getStats(jid?: string): { windowMs: number; tracked: number; sent: number; delivered: number; read: number; failedMessages: number; failures: number; deliveryRate: number | null; readRate: number | null; avgDeliveryMs: number | null; avgReadMs: number | null };
    reset(): void;
}
export declare const createDeliveryTracker: (config?: DeliveryTrackerConfig) => DeliveryTracker;
