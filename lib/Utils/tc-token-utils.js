"use strict";
Object.defineProperty(exports, "__esModule", { value: true });


const WABinary = () => require('../WABinary');




const BOT_PHONE_REGEX = /^1313555\d{4}$|^131655500\d{2}$/;
 
function isRegularUser(jid) {
    if (!jid)
        return false;
    const user = jid.split('@')[0] ?? '';
    if (user === '0')
        return false; 

    if (BOT_PHONE_REGEX.test(user))
        return false; 

    if (WABinary().isJidMetaAI(jid))
        return false; 

    return !!(WABinary().isPnUser(jid) || WABinary().isLidUser(jid) || WABinary().isHostedPnUser(jid) || WABinary().isHostedLidUser(jid) || jid.endsWith('@c.us'));
}
const TC_TOKEN_BUCKET_DURATION = 604800; 

const TC_TOKEN_NUM_BUCKETS = 4; 

 
const TC_TOKEN_INDEX_KEY = '__index';
 
async function readTcTokenIndex(keys) {
    const data = await keys.get('tctoken', [TC_TOKEN_INDEX_KEY]);
    const entry = data[TC_TOKEN_INDEX_KEY];
    if (!entry?.token?.length)
        return [];
    try {
        const parsed = JSON.parse(Buffer.from(entry.token).toString());
        if (!Array.isArray(parsed))
            return [];
        return parsed.filter((j) => typeof j === 'string' && j.length > 0 && j !== TC_TOKEN_INDEX_KEY);
    }
    catch {
        return [];
    }
}
 
async function buildMergedTcTokenIndexWrite(keys, addedJids) {
    const persisted = await readTcTokenIndex(keys);
    const merged = new Set(persisted);
    for (const jid of addedJids) {
        if (jid && jid !== TC_TOKEN_INDEX_KEY)
            merged.add(jid);
    }
    return {
        [TC_TOKEN_INDEX_KEY]: { token: Buffer.from(JSON.stringify([...merged])) }
    };
}


function isTcTokenExpired(timestamp) {
    if (timestamp === null || timestamp === undefined)
        return true;
    const ts = typeof timestamp === 'string' ? parseInt(timestamp) : timestamp;
    if (isNaN(ts))
        return true;
    const now = Math.floor(Date.now() / 1000);
    const currentBucket = Math.floor(now / TC_TOKEN_BUCKET_DURATION);
    const cutoffBucket = currentBucket - (TC_TOKEN_NUM_BUCKETS - 1);
    const cutoffTimestamp = cutoffBucket * TC_TOKEN_BUCKET_DURATION;
    return ts < cutoffTimestamp;
}
function shouldSendNewTcToken(senderTimestamp) {
    if (senderTimestamp === undefined)
        return true;
    const now = Math.floor(Date.now() / 1000);
    const currentBucket = Math.floor(now / TC_TOKEN_BUCKET_DURATION);
    const senderBucket = Math.floor(senderTimestamp / TC_TOKEN_BUCKET_DURATION);
    return currentBucket > senderBucket;
}
 
async function resolveTcTokenJid(jid, getLIDForPN) {
    if (WABinary().isLidUser(jid))
        return jid;
    const lid = await getLIDForPN(jid);
    return lid ?? jid;
}
 
async function resolveIssuanceJid(jid, issueToLid, getLIDForPN, getPNForLID) {
    if (issueToLid) {
        if (WABinary().isLidUser(jid))
            return jid;
        const lid = await getLIDForPN(jid);
        return lid ?? jid;
    }
    if (!WABinary().isLidUser(jid))
        return jid;
    if (getPNForLID) {
        const pn = await getPNForLID(jid);
        return pn ?? jid;
    }
    return jid;
}
async function buildTcTokenFromJid({ authState, jid, baseContent = [], getLIDForPN }) {
    try {
        const storageJid = await resolveTcTokenJid(jid, getLIDForPN);
        const tcTokenData = await authState.keys.get('tctoken', [storageJid]);
        const entry = tcTokenData?.[storageJid];
        const tcTokenBuffer = entry?.token;
        const timestamp = entry?.timestamp;
        if (!tcTokenBuffer?.length || timestamp === undefined || isTcTokenExpired(timestamp)) {
            if (tcTokenBuffer) {
                

                

                

                const cleared = entry?.senderTimestamp !== undefined
                    ? { token: Buffer.alloc(0), senderTimestamp: entry.senderTimestamp }
                    : null;
                await authState.keys.set({ tctoken: { [storageJid]: cleared } });
            }
            return baseContent.length > 0 ? baseContent : undefined;
        }
        baseContent.push({
            tag: 'tctoken',
            attrs: { t: String(timestamp) },
            content: tcTokenBuffer
        });
        return baseContent;
    }
    catch (error) {
        return baseContent.length > 0 ? baseContent : undefined;
    }
}
async function storeTcTokensFromIqResult({ result, fallbackJid, keys, getLIDForPN, onNewJidStored }) {
    const tokensNode = WABinary().getBinaryNodeChild(result, 'tokens');
    if (!tokensNode)
        return;
    const tokenNodes = WABinary().getBinaryNodeChildren(tokensNode, 'token');
    for (const tokenNode of tokenNodes) {
        if (tokenNode.attrs.type !== 'trusted_contact' || !(tokenNode.content instanceof Uint8Array)) {
            continue;
        }
        

        const rawJid = WABinary().jidNormalizedUser(fallbackJid || tokenNode.attrs.jid);
        if (!isRegularUser(rawJid))
            continue;
        const storageJid = await resolveTcTokenJid(rawJid, getLIDForPN);
        const existingTcData = await keys.get('tctoken', [storageJid]);
        const existingEntry = existingTcData[storageJid];
        const existingTs = existingEntry?.timestamp ? Number(existingEntry.timestamp) : 0;
        const incomingTs = tokenNode.attrs.t ? Number(tokenNode.attrs.t) : 0;
        

        if (!incomingTs)
            continue;
        if (existingTs > 0 && existingTs > incomingTs)
            continue;
        await keys.set({
            tctoken: {
                [storageJid]: {
                    ...existingEntry,
                    token: Buffer.from(tokenNode.content),
                    timestamp: tokenNode.attrs.t
                }
            }
        });
        onNewJidStored?.(storageJid);
    }
}

exports.readTcTokenIndex = readTcTokenIndex;
exports.buildMergedTcTokenIndexWrite = buildMergedTcTokenIndexWrite;
exports.isTcTokenExpired = isTcTokenExpired;
exports.shouldSendNewTcToken = shouldSendNewTcToken;
exports.resolveTcTokenJid = resolveTcTokenJid;
exports.resolveIssuanceJid = resolveIssuanceJid;
exports.buildTcTokenFromJid = buildTcTokenFromJid;
exports.storeTcTokensFromIqResult = storeTcTokensFromIqResult;
exports.TC_TOKEN_INDEX_KEY = TC_TOKEN_INDEX_KEY;



const DEFAULT_TC_TOKEN_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const knownTcTokenJids = new WeakMap();
const getKnownJidSet = (authState) => {
    let set = knownTcTokenJids.get(authState);
    if (!set) {
        set = new Set();
        knownTcTokenJids.set(authState, set);
    }
    return set;
};
function isLegacyTcTokenExpired(entry, maxAgeMs = DEFAULT_TC_TOKEN_MAX_AGE_MS) {
    if (!entry) {
        return true;
    }
    const ts = Number(entry.timestamp);
    if (!ts || Number.isNaN(ts)) {
        return true;
    }
    return Date.now() - ts * 1000 > maxAgeMs;
}
async function storeTcToken({ authState, jid, token, timestamp }) {
    await authState.keys.set({
        tctoken: { [jid]: { token, timestamp: timestamp !== null && timestamp !== void 0 ? timestamp : `${Math.floor(Date.now() / 1000)}` } }
    });
    getKnownJidSet(authState).add(jid);
}
async function revokeTcToken(authState, jid) {
    await authState.keys.set({ tctoken: { [jid]: null } });
    getKnownJidSet(authState).delete(jid);
}
async function pruneExpiredTcTokens(authState, { maxAgeMs = DEFAULT_TC_TOKEN_MAX_AGE_MS, logger } = {}) {
    const jids = [...getKnownJidSet(authState)];
    if (!jids.length) {
        return [];
    }
    const pruned = [];
    const data = await authState.keys.get('tctoken', jids);
    for (const jid of jids) {
        const entry = data === null || data === void 0 ? void 0 : data[jid];
        if (!entry) {
            getKnownJidSet(authState).delete(jid);
            continue;
        }
        if (isLegacyTcTokenExpired(entry, maxAgeMs)) {
            await revokeTcToken(authState, jid);
            pruned.push(jid);
        }
    }
    if (pruned.length) {
        logger === null || logger === void 0 ? void 0 : logger.debug({ pruned }, 'pruned expired trusted contact tokens');
    }
    return pruned;
}
exports.DEFAULT_TC_TOKEN_MAX_AGE_MS = DEFAULT_TC_TOKEN_MAX_AGE_MS;
exports.isLegacyTcTokenExpired = isLegacyTcTokenExpired;
exports.storeTcToken = storeTcToken;
exports.revokeTcToken = revokeTcToken;
exports.pruneExpiredTcTokens = pruneExpiredTcTokens;
