'use strict';
// WebhookAlerts — clean-room implementation of the webhook-alert
// mechanism documented by baileys-antiban v4.7 (MIT): generic JSON POSTs,
// Telegram bot messages and Discord embeds when the guardian risk level
// crosses a configured minimum, with a per-alert cooldown. Wire it to
// the guardian by subscribing to sock.guardian events yourself, e.g.
//   sock.ev.on('account.health', h => alerts.alert({ risk: h.risk, score: h.riskScore, health: h }))
const RISK_ORDER = { low: 0, medium: 1, high: 2, critical: 3 };
const DEFAULT_CONFIG = {
    urls: [],
    minRiskLevel: 'medium',
    cooldownMs: 300000,
    includeStats: true,
    headers: {},
};

function riskBand(payload = {}) {
    if (payload.risk && RISK_ORDER[payload.risk] !== undefined) return payload.risk;
    const score = payload.score ?? payload.riskScore ?? payload.health?.riskScore ?? 0;
    if (score >= 80) return 'critical';
    if (score >= 40) return 'high';
    if (score >= 15) return 'medium';
    return 'low';
}

class WebhookAlerts {
    constructor(config = {}, fetchImpl) {
        this.config = { ...DEFAULT_CONFIG, ...config };
        this.fetch = fetchImpl || (typeof fetch !== 'undefined' ? fetch : undefined);
        this.lastAlertTime = 0;
        this.stats = { sent: 0, skippedCooldown: 0, skippedLevel: 0, failed: 0 };
    }

    async _post(url, body, headers = {}) {
        if (!this.fetch) throw new Error('no fetch implementation available (Node >= 18 required or inject fetchImpl)');
        const res = await this.fetch(url, {
            method: 'POST',
            headers: { 'content-type': 'application/json', ...this.config.headers, ...headers },
            body: typeof body === 'string' ? body : JSON.stringify(body),
        });
        if (res && res.ok === false) throw new Error(`webhook ${url} responded ${res.status}`);
    }

    async alert(payload = {}) {
        const risk = riskBand(payload);
        const now = Date.now();
        if (RISK_ORDER[risk] < (RISK_ORDER[this.config.minRiskLevel] ?? 1)) { this.stats.skippedLevel++; return { sent: false, reason: 'below_min_risk', risk }; }
        if (now - this.lastAlertTime < this.config.cooldownMs) { this.stats.skippedCooldown++; return { sent: false, reason: 'cooldown', risk }; }
        this.lastAlertTime = now;
        const score = payload.score ?? payload.riskScore ?? payload.health?.riskScore ?? 0;
        const body = {
            source: 'idam-account-guardian',
            timestamp: new Date(now).toISOString(),
            risk,
            score,
            recommendation: payload.recommendation || (risk === 'critical' ? 'pause_sending' : risk === 'high' ? 'slow_down' : 'monitor'),
            reasons: payload.reasons || payload.health?.reasons || [],
            ...(this.config.includeStats && payload.stats ? { stats: payload.stats } : {}),
            ...(payload.health ? { health: payload.health } : {}),
        };
        let sent = false;
        const { urls = [], telegram, discord } = this.config;
        for (const url of urls) {
            try { await this._post(url, body); sent = true; } catch { this.stats.failed++; }
        }
        if (telegram?.botToken && telegram?.chatId) {
            try {
                await this._post(`https://api.telegram.org/bot${telegram.botToken}/sendMessage`, {
                    chat_id: telegram.chatId,
                    text: `🛡️ IDAM guardian alert\nrisk: ${risk} (score ${score})\n${body.recommendation}`,
                });
                sent = true;
            } catch { this.stats.failed++; }
        }
        if (discord?.webhookUrl) {
            try {
                await this._post(discord.webhookUrl, {
                    embeds: [{
                        title: '🛡️ IDAM account guardian alert',
                        description: `risk: **${risk}** (score ${score})\nrecommendation: ${body.recommendation}`,
                        color: risk === 'critical' ? 0xff0000 : risk === 'high' ? 0xff8800 : 0xffcc00,
                        timestamp: body.timestamp,
                    }],
                });
                sent = true;
            } catch { this.stats.failed++; }
        }
        if (sent) this.stats.sent++;
        return { sent, risk, score };
    }

    getStats() { return { ...this.stats }; }
}

function createWebhookAlerts(config, fetchImpl) { return new WebhookAlerts(config, fetchImpl); }

module.exports = { WebhookAlerts, createWebhookAlerts, riskBand, RISK_ORDER, DEFAULT_WEBHOOK_CONFIG: DEFAULT_CONFIG };
