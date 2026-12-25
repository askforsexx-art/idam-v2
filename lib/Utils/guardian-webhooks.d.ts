
export type GuardianRiskLevel = 'low' | 'medium' | 'high' | 'critical';
export interface WebhookAlertsConfig { urls?: string[]; minRiskLevel?: GuardianRiskLevel; cooldownMs?: number; includeStats?: boolean; headers?: Record<string, string>; telegram?: { botToken: string; chatId: string }; discord?: { webhookUrl: string }; }
export declare class WebhookAlerts {
    constructor(config?: WebhookAlertsConfig, fetchImpl?: any);
    alert(payload?: any): Promise<{ sent: boolean; risk: GuardianRiskLevel; reason?: string; score?: number }>;
    getStats(): { sent: number; skippedCooldown: number; skippedLevel: number; failed: number };
}
export declare const createWebhookAlerts: (config?: WebhookAlertsConfig, fetchImpl?: any) => WebhookAlerts;
export declare const riskBand: (payload?: any) => GuardianRiskLevel;
export declare const RISK_ORDER: Record<GuardianRiskLevel, number>;
