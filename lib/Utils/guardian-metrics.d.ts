
export declare const renderGuardianPrometheus: (stats?: any, options?: { instance?: string; region?: string }) => string;
export declare const exportPrometheusMetrics: (getStats: any, options?: { instance?: string; region?: string }) => string;
export declare const createMetricsHandler: (getStats: any, options?: { instance?: string; region?: string }) => (req: any, res: any) => void;
export declare const createPeriodicExporter: (getStats: any, config?: { intervalMs?: number; onExport?: (text: string) => void; logger?: any; instance?: string; region?: string }) => { start(): void; stop(): void; tick(): void };
