
export type CircuitState = 'closed' | 'open' | 'half-open';
export interface JidCircuitBreakerConfig { failureThreshold?: number; cooldownMs?: number; successThreshold?: number; maxTrackedJids?: number; }
export declare class JidCircuitBreaker {
    constructor(config?: JidCircuitBreakerConfig);
    state(jid: string): CircuitState;
    canSend(jid: string): boolean;
    recordSuccess(jid: string): CircuitState;
    recordFailure(jid: string): CircuitState;
    reset(jid?: string): void;
    getStats(jid?: string): any;
}
export declare const createJidCircuitBreaker: (config?: JidCircuitBreakerConfig) => JidCircuitBreaker;
