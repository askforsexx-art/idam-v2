
export declare const getKeepAliveTimerLag: (now: number, expectedAt: number) => number;
export declare const shouldRecoverFromKeepAliveTimerLag: (timerLagMs: number, keepAliveIntervalMs: number, keepAliveGracePeriodMs: number) => boolean;
export declare const getKeepAliveRecoveryDelay: (...args: any[]) => number;
export declare const getKeepAliveRecoveryUntil: (...args: any[]) => number;
