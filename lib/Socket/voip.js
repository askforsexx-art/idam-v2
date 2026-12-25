"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachVoip = attachVoip;
exports.makeVoipSocket = makeVoipSocket;
const boom_1 = require("@hapi/boom");

/*
 * VoIP attach layer over lib/VoIP (WASM engine already in-tree).
 * Ported from cv3inx-baileys lib/Socket/voip.js (MIT): the engine loads
 * lazily on the first call, incoming group-call offers are tracked
 * passively via CB:call so joinGroupCall works without loading WASM
 * early, and the engine is torn down when the socket closes.
 * Deviation: control proxies guard against ActiveCall API drift with a
 * clear 501 instead of a TypeError.
 */

const ACTIVE_CALL_METHODS = [
    'mute', 'waitForEnd', 'play', 'enqueue', 'skip', 'queued', 'nowPlaying',
    'playVideo', 'enqueueVideo', 'skipVideo', 'queuedVideo', 'nowPlayingVideo',
    'isVideo', 'startScreenShare', 'stopScreenShare', 'isScreenShare'
];

function attachVoip(sock, voipConfig = {}) {
    let client;
    let voip;
    const incomingGroupCalls = new Map();
    const INCOMING_CALL_TTL_MS = 15 * 60 * 1000;

    if (sock?.ws?.on) {
        sock.ws.on('CB:call', node => {
            try {
                const child = Array.isArray(node?.content) ? node.content[0] : null;
                if (!child) return;
                const callId = String(child.attrs?.['call-id'] || child.attrs?.call_id || '').trim();
                const groupJid = String(child.attrs?.['group-jid'] || child.attrs?.group_jid || '').trim();
                const callCreatorJid = String(child.attrs?.['call-creator'] || node.attrs?.from || '').trim();
                if (child.tag === 'offer' && callId && groupJid && groupJid.endsWith('@g.us')) {
                    const children = Array.isArray(child.content) ? child.content : [];
                    const isVideo = children.some(c => c?.tag === 'video');
                    const groupInfo = children.find(c => c?.tag === 'group_info');
                    const lidUserJids = [];
                    const pnUserJids = [];
                    const deviceJidsCsv = [];
                    if (groupInfo && Array.isArray(groupInfo.content)) {
                        for (const u of groupInfo.content) {
                            if (u?.tag !== 'user' || !u?.attrs?.jid) continue;
                            const uJid = String(u.attrs.jid);
                            const devs = Array.isArray(u.content)
                                ? u.content.filter(d => d?.tag === 'device' && d?.attrs?.jid).map(d => String(d.attrs.jid))
                                : [uJid];
                            lidUserJids.push(uJid);
                            pnUserJids.push(uJid.endsWith('@s.whatsapp.net') ? uJid : '');
                            deviceJidsCsv.push((devs.length ? devs : [uJid]).join(','));
                        }
                    }
                    incomingGroupCalls.set(groupJid, {
                        callId,
                        groupJid,
                        callCreatorJid,
                        initialPeerJid: String(node.attrs?.from || callCreatorJid),
                        isVideo,
                        pnUserJids,
                        lidUserJids,
                        deviceJidsCsv,
                        timestamp: Date.now()
                    });
                } else if ((child.tag === 'terminate' || child.tag === 'reject') && callId) {
                    for (const [gJid, info] of incomingGroupCalls.entries()) {
                        if (info.callId === callId) incomingGroupCalls.delete(gJid);
                    }
                }
            } catch { }
        });
    }

    const getIncomingGroupCall = groupJid => {
        const key = String(groupJid || '').trim();
        if (!key) return null;
        const entry = incomingGroupCalls.get(key);
        if (!entry) return null;
        if (Date.now() - entry.timestamp > INCOMING_CALL_TTL_MS) {
            incomingGroupCalls.delete(key);
            return null;
        }
        return entry;
    };

    const getVoipClient = () => {
        client ??= Promise.resolve()
            .then(() => {
                const { makeVoipClient } = require('../VoIP');
                return makeVoipClient(sock, voipConfig);
            })
            .then(started => (voip = started))
            .catch(error => {
                client = undefined;
                throw error;
            });
        return client;
    };
    const getActiveCall = () => voip?._activeCall ?? null;
    const requireActiveCall = () => {
        const call = getActiveCall();
        if (!call) {
            throw new boom_1.Boom('no active call; start one with callUser, callGroup or joinGroupCall', { statusCode: 404 });
        }
        return call;
    };
    sock.ev?.on?.('connection.update', ({ connection }) => {
        if (connection === 'close' && client) {
            const closing = client;
            client = undefined;
            voip = undefined;
            closing.then(engine => engine.disconnect()).catch(() => { });
        }
    });
    const controls = Object.fromEntries(ACTIVE_CALL_METHODS.map(name => [
        `call${name[0].toUpperCase()}${name.slice(1)}`,
        (...args) => {
            const call = requireActiveCall();
            if (typeof call[name] !== 'function') {
                throw new boom_1.Boom(`active call does not support ${name}()`, { statusCode: 501 });
            }
            return call[name](...args);
        }
    ]));
    return {
        ...controls,
        getVoipClient,
        getActiveCall,
        getIncomingGroupCall,
        callUser: async (jid, options) => (await getVoipClient()).call(String(jid).split('@')[0].split(':')[0], options),
        callGroup: async (groupJid, options) => (await getVoipClient()).callGroup(groupJid, options),
        joinGroupCall: async (invite, options) => (await getVoipClient()).joinGroupCall(invite, options),
        acceptCall: async (isMicEnabled = true) => (await getVoipClient()).acceptCall(isMicEnabled),
        endCall: () => getActiveCall()?.end(),
        resetCallState: () => voip?.resetCallState()
    };
}

function makeVoipSocket(sock, voipConfig = {}) {
    return Object.assign(sock, attachVoip(sock, voipConfig));
}
