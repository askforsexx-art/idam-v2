'use strict';
// Guardian Prometheus metrics — clean-room implementation of the
// observability mechanism documented by baileys-antiban v4.7 (MIT):
// renders guardian stats in Prometheus text exposition format and
// provides a plain (req, res) handler usable with any HTTP framework,
// plus a periodic exporter. Stats shapes are read defensively so both
// IDAM's Guardian getStats() and compatible shapes work.
const RISK_SCORES = { low: 0, medium: 1, high: 2, critical: 3 };

function num(v, d = 0) { return typeof v === 'number' && Number.isFinite(v) ? v : d; }

function renderGuardianPrometheus(stats = {}, options = {}) {
    const labels = options.instance ? `,instance="${options.instance}"` : '';
    const region = options.region ? `,region="${options.region}"` : '';
    const L = `{${(labels + region).replace(/^{,/, '').replace(/,$/, '')}}`;
    const health = stats.health || {};
    const score = num(health.riskScore ?? health.score ?? stats.riskScore ?? stats.healthScore);
    const risk = health.risk || stats.risk || (score >= 80 ? 'critical' : score >= 40 ? 'high' : score >= 15 ? 'medium' : 'low');
    const rate = stats.rate || stats.windows || {};
    const allowed = num(stats.messagesAllowed ?? stats.allowed ?? stats.sent?.total ?? stats.sent);
    const blocked = num(stats.messagesBlocked ?? stats.blocked?.total ?? stats.blocked);
    const disconnects = num(stats.disconnectsLastHour ?? stats.reconnectsLastHour ?? health.disconnectsLastHour);
    const failed1h = num(stats.failedLastHour ?? health.failedLastHour);
    const limits = stats.limits || stats.config || {};
    const lines = [
        `# HELP antiban_health_score Guardian risk score (0-100)`,
        `# TYPE antiban_health_score gauge`,
        `antiban_health_score${jsonLabels(L)} ${score}`,
        `# HELP antiban_health_risk Guardian risk band 0=low,1=medium,2=high,3=critical`,
        `# TYPE antiban_health_risk gauge`,
        `antiban_health_risk${jsonLabels(L)} ${RISK_SCORES[risk] ?? 0}`,
        `# HELP antiban_messages_allowed_total Messages allowed by guardian`,
        `# TYPE antiban_messages_allowed_total counter`,
        `antiban_messages_allowed_total${jsonLabels(L)} ${allowed}`,
        `# HELP antiban_messages_blocked_total Messages blocked by guardian`,
        `# TYPE antiban_messages_blocked_total counter`,
        `antiban_messages_blocked_total${jsonLabels(L)} ${blocked}`,
        `# HELP antiban_disconnects_last_hour Disconnects in last hour`,
        `# TYPE antiban_disconnects_last_hour gauge`,
        `antiban_disconnects_last_hour${jsonLabels(L)} ${disconnects}`,
        `# HELP antiban_failed_messages_last_hour Failed sends in last hour`,
        `# TYPE antiban_failed_messages_last_hour gauge`,
        `antiban_failed_messages_last_hour${jsonLabels(L)} ${failed1h}`,
        `# HELP antiban_rate_last_minute Sends in current minute window`,
        `# TYPE antiban_rate_last_minute gauge`,
        `antiban_rate_last_minute${jsonLabels(L)} ${num(rate.minute ?? rate.perMinute ?? stats.sentLastMinute)}`,
        `# HELP antiban_rate_last_hour Sends in current hour window`,
        `# TYPE antiban_rate_last_hour gauge`,
        `antiban_rate_last_hour${jsonLabels(L)} ${num(rate.hour ?? rate.perHour ?? stats.sentLastHour)}`,
        `# HELP antiban_rate_last_day Sends in current day window`,
        `# TYPE antiban_rate_last_day gauge`,
        `antiban_rate_last_day${jsonLabels(L)} ${num(rate.day ?? rate.perDay ?? stats.sentLastDay)}`,
        `# HELP antiban_rate_limit_per_minute Configured per-minute limit`,
        `# TYPE antiban_rate_limit_per_minute gauge`,
        `antiban_rate_limit_per_minute${jsonLabels(L)} ${num(limits.perMinute ?? limits.maxPerMinute)}`,
        `# HELP antiban_rate_limit_per_hour Configured per-hour limit`,
        `# TYPE antiban_rate_limit_per_hour gauge`,
        `antiban_rate_limit_per_hour${jsonLabels(L)} ${num(limits.perHour ?? limits.maxPerHour)}`,
        `# HELP antiban_rate_limit_per_day Configured per-day limit`,
        `# TYPE antiban_rate_limit_per_day gauge`,
        `antiban_rate_limit_per_day${jsonLabels(L)} ${num(limits.perDay ?? limits.maxPerDay)}`,
        `# HELP antiban_lifetime_reconnects Lifetime reconnects`,
        `# TYPE antiban_lifetime_reconnects counter`,
        `antiban_lifetime_reconnects${jsonLabels(L)} ${num(stats.lifetimeReconnects ?? stats.reconnects)}`,
        `# HELP antiban_active_retries Currently retrying messages`,
        `# TYPE antiban_active_retries gauge`,
        `antiban_active_retries${jsonLabels(L)} ${num(stats.activeRetries ?? stats.retries)}`,
        `# HELP antiban_pending_handshakes Pending contact handshakes`,
        `# TYPE antiban_pending_handshakes gauge`,
        `antiban_pending_handshakes${jsonLabels(L)} ${num(stats.pendingHandshakes)}`,
        `# HELP antiban_known_contacts Known contacts`,
        `# TYPE antiban_known_contacts gauge`,
        `antiban_known_contacts${jsonLabels(L)} ${num(stats.knownContacts)}`,
        `# HELP antiban_retry_spirals Retry spirals detected`,
        `# TYPE antiban_retry_spirals counter`,
        `antiban_retry_spirals${jsonLabels(L)} ${num(stats.retrySpirals)}`,
    ];
    return lines.join('\n') + '\n';
}

function jsonLabels(L) { return L === '{}' ? '' : L; }

function exportPrometheusMetrics(getStats, options = {}) {
    const stats = typeof getStats === 'function' ? getStats() : (getStats || {});
    return renderGuardianPrometheus(stats, options);
}

function createMetricsHandler(getStats, options = {}) {
    return (req, res) => {
        try {
            const body = exportPrometheusMetrics(getStats, options);
            res.writeHead(200, { 'content-type': 'text/plain; version=0.0.4; charset=utf-8' });
            res.end(body);
        } catch (e) {
            res.writeHead(500, { 'content-type': 'text/plain' });
            res.end(`# error rendering metrics: ${e?.message || e}\n`);
        }
    };
}

function createPeriodicExporter(getStats, config = {}) {
    const intervalMs = config.intervalMs ?? 30000;
    const onExport = config.onExport || (() => {});
    let timer = null;
    const tick = () => { try { onExport(exportPrometheusMetrics(getStats, config)); } catch (e) { config.logger?.warn?.(e?.message || e); } };
    return {
        start() { if (!timer) { timer = setInterval(tick, intervalMs); timer.unref?.(); tick(); } },
        stop() { if (timer) { clearInterval(timer); timer = null; } },
        tick,
    };
}

module.exports = { renderGuardianPrometheus, exportPrometheusMetrics, createMetricsHandler, createPeriodicExporter };
