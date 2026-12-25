
export type BanEventType = 'timelock' | 'rate_overlimit' | 'soft_ban' | 'hard_ban';
export type RecoveryPhase = 'paused' | 'recovering' | 'ramping' | 'graduated' | 'dead';
export interface RecoveryPlan { eventType: BanEventType; pauseDurationMs: number; resumeRateMultiplier: number; weeklyRampPercent: number; estimatedRecoveryDays: number; description: string; }
export declare class BanRecoveryOrchestrator {
    constructor(config?: { plans?: Partial<Record<BanEventType, RecoveryPlan>>; now?: () => number });
    getPlan(eventType: BanEventType): RecoveryPlan | null;
    recordEvent(eventType: BanEventType): any;
    handleEvent(eventType: BanEventType): any;
    currentRateMultiplier(at?: number): number;
    getPhase(at?: number): RecoveryPhase;
    getStatus(): any;
    clear(): void;
}
export declare const createBanRecoveryOrchestrator: (config?: any) => BanRecoveryOrchestrator;
export declare const DEFAULT_RECOVERY_PLANS: Record<BanEventType, RecoveryPlan>;
