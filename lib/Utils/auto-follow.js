"use strict";
// IDAM-Baileys — newsletter auto-follow on connect (config-driven).
// Feature ported from the Elaina-lineage forks' `autoFollow` socket option,
// implemented the transparent way: the channel list comes ONLY from your own
// socket config (`autoFollowChannels`), never from a hardcoded/author JID
// baked into the library. (Hardcoded-channel builds of this feature were
// flagged as trojanized packages in GHSA-v3xg-q84j-9543 / GHSA-h44p-f4ch-37hc
// precisely because they subscribe OTHER people's sessions without telling
// them — that pattern is not shipped here.)
//
// Usage:
//   makeWASocket({ auth, autoFollow: true, autoFollowChannels: ['123@newsletter'], autoFollowMute: true })
//   // or per-call: await sock.autoFollowNewsletter('123@newsletter')
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeAutoFollow = makeAutoFollow;

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function makeAutoFollow(sock, config = {}) {
    const logger = config.logger;
    const channels = Array.isArray(config.autoFollowChannels) ? config.autoFollowChannels.filter(Boolean) : [];
    const followOne = async (jid, opts = {}) => {
        await sock.newsletterFollow(jid);
        const mute = opts.mute ?? config.autoFollowMute ?? false;
        if (mute && typeof sock.newsletterMute === 'function') {
            await sock.newsletterMute(jid).catch(() => {});
        }
        return jid;
    };
    const followAll = async (list = channels) => {
        const done = [];
        for (const jid of list) {
            try { await followOne(jid); done.push(jid); }
            catch (e) { logger?.warn?.({ jid, err: e?.message }, 'auto-follow: failed to follow channel'); }
            if (list.length > 1) await delay(2000);
        }
        return done;
    };
    // Explicit per-call method, always available regardless of config.
    sock.autoFollowNewsletter = (jid, opts) => followOne(jid, opts);
    // Opt-in trigger: only runs when the user configured channels (and did not
    // set autoFollow: false). Fires once, on first connection open.
    const enabled = config.autoFollow !== false && channels.length > 0;
    if (enabled && sock.ev) {
        let fired = false;
        sock.ev.on('connection.update', async (update) => {
            if (fired || update?.connection !== 'open') return;
            fired = true;
            await followAll(channels);
        });
    }
    return { followAll, channels, enabled };
}
