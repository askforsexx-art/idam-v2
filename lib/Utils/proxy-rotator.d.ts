
export type ProxyStrategy = 'round-robin' | 'random' | 'least-recently-used' | 'weighted';
export interface ProxyEndpoint { type: 'socks5' | 'socks5h' | 'http' | 'https'; host: string; port: number; username?: string; password?: string; label?: string; cooldownMs?: number; [k: string]: any; }
export interface ProxyRotatorConfig { pool: ProxyEndpoint[]; strategy?: ProxyStrategy; rotateOn?: Array<'disconnect' | 'ban-warning' | 'scheduled' | 'manual'>; scheduledIntervalMs?: number; maxFailures?: number; deadCooldownMs?: number; logger?: any; }
export declare class ProxyRotator {
    constructor(config: ProxyRotatorConfig);
    rotate(trigger?: string): any;
    current(): any;
    currentAgent(): any;
    reportSuccess(ep?: any): void;
    reportFailure(ep?: any): any;
    stop(): void;
    getStats(): { totalRotations: number; rotationsByTrigger: Record<string, number>; current: string | null; endpoints: any[] };
}
export declare const proxyRotator: (config: ProxyRotatorConfig) => ProxyRotator;
export declare const buildProxyUrl: (ep: ProxyEndpoint) => string;
export declare const DEFAULT_PROXY_ROTATOR_CONFIG: { strategy: ProxyStrategy; maxFailures: number; deadCooldownMs: number; scheduledIntervalMs: number };
