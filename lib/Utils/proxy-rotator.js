'use strict';
// ProxyRotator — clean-room implementation of the proxy-pool mechanism
// documented by baileys-antiban v4.7 (MIT): multi-strategy rotation
// (round-robin / random / least-recently-used / weighted-by-health),
// per-endpoint health tracking with cooldowns, auto-failover, and
// scheduled proactive rotation. Dependency-free core: agents are built
// lazily via the optional `socks-proxy-agent` / `https-proxy-agent`
// packages only when currentAgent() is called.
const { Boom } = require('@hapi/boom');

const DEFAULTS = {
    strategy: 'round-robin',
    maxFailures: 3,
    deadCooldownMs: 600000,
    scheduledIntervalMs: 3600000,
};

function buildProxyUrl(ep) {
    const auth = ep.username ? `${encodeURIComponent(ep.username)}${ep.password ? ':' + encodeURIComponent(ep.password) : ''}@` : '';
    return `${ep.type}://${auth}${ep.host}:${ep.port}`;
}

class ProxyRotator {
    constructor(config = {}) {
        if (!config.pool || !config.pool.length) throw new Boom('proxyRotator: pool is required and must be non-empty', { statusCode: 400 });
        this.config = { ...DEFAULTS, ...config };
        this.endpoints = config.pool.map((ep, i) => ({
            ...ep,
            label: ep.label || `proxy-${i + 1}`,
            cooldownMs: ep.cooldownMs ?? 300000,
            health: 100,
            failures: 0,
            consecutiveFailures: 0,
            deadUntil: 0,
            cooldownUntil: 0,
            lastUsedAt: 0,
            uses: 0,
        }));
        this.currentIndex = 0;
        this.totalRotations = 0;
        this.rotationsByTrigger = {};
        this._timer = null;
        if ((config.rotateOn || []).includes('scheduled')) this._startScheduled();
    }

    _available(ep, now) { return now >= ep.deadUntil && now >= ep.cooldownUntil; }

    _pick(strategy, now) {
        const avail = this.endpoints.filter(ep => this._available(ep, now));
        if (!avail.length) return null;
        switch (strategy) {
            case 'random': return avail[Math.floor(Math.random() * avail.length)];
            case 'least-recently-used': return avail.reduce((a, b) => (a.lastUsedAt <= b.lastUsedAt ? a : b));
            case 'weighted': {
                const total = avail.reduce((s, ep) => s + Math.max(1, ep.health), 0);
                let r = Math.random() * total;
                for (const ep of avail) { r -= Math.max(1, ep.health); if (r <= 0) return ep; }
                return avail[avail.length - 1];
            }
            default: { // round-robin: first available at/after currentIndex (currentIndex always points AT the current endpoint)
                for (let i = 0; i < this.endpoints.length; i++) {
                    const idx = (this.currentIndex + i) % this.endpoints.length;
                    if (this._available(this.endpoints[idx], now)) return this.endpoints[idx];
                }
                return null;
            }
        }
    }

    rotate(trigger = 'manual') {
        const now = Date.now();
        // failure-driven rotation first cools the current endpoint down
        const cur = this.endpoints[this.currentIndex];
        if (cur && (trigger === 'disconnect' || trigger === 'ban-warning')) {
            cur.cooldownUntil = now + cur.cooldownMs;
        }
        if (this.config.strategy === 'round-robin') this.currentIndex = (this.currentIndex + 1) % this.endpoints.length;
        const next = this._pick(this.config.strategy, now);
        this.totalRotations++;
        this.rotationsByTrigger[trigger] = (this.rotationsByTrigger[trigger] || 0) + 1;
        if (next) { next.lastUsedAt = now; next.uses++; this.currentIndex = this.endpoints.indexOf(next); }
        return next;
    }

    current() {
        const now = Date.now();
        const cur = this.endpoints[this.currentIndex];
        if (cur && this._available(cur, now)) return cur;
        const picked = this._pick(this.config.strategy, now);
        if (picked) this.currentIndex = this.endpoints.indexOf(picked);
        return picked || cur || null;
    }

    reportSuccess(ep) {
        const target = ep ? this.endpoints.find(e => e === ep || e.label === ep.label) : this.current();
        if (!target) return;
        target.consecutiveFailures = 0;
        target.health = Math.min(100, target.health + 5);
    }

    reportFailure(ep) {
        const target = ep ? this.endpoints.find(e => e === ep || e.label === ep.label) : this.current();
        if (!target) return null;
        const now = Date.now();
        target.failures++;
        target.consecutiveFailures++;
        target.health = Math.max(0, target.health - 25);
        if (target.consecutiveFailures >= this.config.maxFailures) {
            target.deadUntil = now + this.config.deadCooldownMs;
            target.consecutiveFailures = 0;
            this.config.logger?.warn?.(`[proxy-rotator] ${target.label} marked dead for ${this.config.deadCooldownMs}ms`);
            return this.rotate('disconnect');
        }
        target.cooldownUntil = now + target.cooldownMs;
        return target;
    }

    currentAgent() {
        const ep = this.current();
        if (!ep) throw new Boom('proxyRotator: no available proxy endpoint', { statusCode: 503 });
        const url = buildProxyUrl(ep);
        try {
            if (ep.type.startsWith('socks')) {
                const { SocksProxyAgent } = require('socks-proxy-agent');
                return new SocksProxyAgent(url);
            }
            const { HttpsProxyAgent } = require('https-proxy-agent');
            return new HttpsProxyAgent(url);
        } catch (e) {
            throw new Boom(`proxyRotator: install 'socks-proxy-agent' or 'https-proxy-agent' to build agents for ${ep.type} proxies`, { statusCode: 500 });
        }
    }

    _startScheduled() {
        this._timer = setInterval(() => { if ((this.config.rotateOn || []).includes('scheduled')) this.rotate('scheduled'); }, this.config.scheduledIntervalMs);
        this._timer.unref?.();
    }

    stop() { if (this._timer) { clearInterval(this._timer); this._timer = null; } }

    getStats() {
        const now = Date.now();
        return {
            totalRotations: this.totalRotations,
            rotationsByTrigger: { ...this.rotationsByTrigger },
            current: this.current()?.label ?? null,
            endpoints: this.endpoints.map(ep => ({
                label: ep.label, type: ep.type, host: ep.host, port: ep.port,
                health: ep.health, failures: ep.failures, uses: ep.uses,
                dead: now < ep.deadUntil, coolingDown: now < ep.cooldownUntil,
            })),
        };
    }
}

function proxyRotator(config) { return new ProxyRotator(config); }

module.exports = { ProxyRotator, proxyRotator, buildProxyUrl, DEFAULT_PROXY_ROTATOR_CONFIG: DEFAULTS };
