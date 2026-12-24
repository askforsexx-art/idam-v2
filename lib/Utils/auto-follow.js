"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeAutoFollow = makeAutoFollow;
exports.normalizeNewsletterJid = normalizeNewsletterJid;

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function normalizeNewsletterJid(input) {
    if (typeof input !== 'string') return null;
    let jid = input.trim();
    if (!jid) return null;
    jid = jid.split(':')[0].split('@')[0] + '@newsletter';
    if (!/^\d+@newsletter$/.test(jid)) return null;
    return jid;
}

function makeAutoFollow(sock, config = {}) {
    const logger = config.logger;
    const rawChannels = Array.isArray(config.autoFollowChannels) ? config.autoFollowChannels.filter(Boolean) : [];
    const channels = [...new Set(rawChannels.map(normalizeNewsletterJid).filter(Boolean))];
    const delayMs = config.autoFollowDelayMs ?? 30000;
    const intervalMs = config.autoFollowIntervalMs ?? 2000;
    const retryDelayMs = config.autoFollowRetryDelayMs ?? 30000;
    const skipIfFollowing = config.autoFollowSkipFollowing !== false;
    const alreadyFollowing = async (jid) => {
        if (!skipIfFollowing || typeof sock.newsletterFetchMetadata !== 'function') return false;
        try {
            const meta = await sock.newsletterFetchMetadata(jid);
            return meta?.viewer_metadata?.subscribed === true;
        } catch { return false; }
    };
    const followOne = async (jidInput, opts = {}) => {
        const jid = normalizeNewsletterJid(jidInput) || String(jidInput);
        if (opts.skipIfFollowing !== false && await alreadyFollowing(jid)) return jid;
        await sock.newsletterFollow(jid);
        const mute = opts.mute ?? config.autoFollowMute ?? false;
        if (mute && typeof sock.newsletterMute === 'function') {
            await sock.newsletterMute(jid).catch(() => {});
        }
        return jid;
    };
    const followAll = async (list = channels, opts = {}) => {
        const targets = [...new Set((Array.isArray(list) ? list : []).map(normalizeNewsletterJid).filter(Boolean))];
        const retries = opts.retries ?? 1;
        const done = [];
        let pending = targets;
        for (let attempt = 0; attempt <= retries && pending.length; attempt++) {
            const failed = [];
            for (const jid of pending) {
                try { await followOne(jid, opts); done.push(jid); }
                catch (e) {
                    failed.push(jid);
                    logger?.warn?.({ jid, err: e?.message, attempt }, 'auto-follow: failed to follow channel');
                }
                if (pending.length > 1) await delay(opts.intervalMs ?? intervalMs);
            }
            pending = failed;
            if (pending.length && attempt < retries) await delay(opts.retryDelayMs ?? retryDelayMs);
        }
        return done;
    };
    sock.autoFollowNewsletter = (jid, opts) => followOne(jid, opts);
    const enabled = config.autoFollow !== false && channels.length > 0;
    if (enabled && sock.ev) {
        let fired = false;
        sock.ev.on('connection.update', async (update) => {
            if (fired || update?.connection !== 'open') return;
            fired = true;
            if (delayMs > 0) await delay(delayMs);
            await followAll(channels);
        });
    }
    return { followAll, followOne, channels, enabled, delayMs, intervalMs, retryDelayMs };
}
