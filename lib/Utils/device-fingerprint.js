'use strict';
// Device fingerprint randomization — clean-room implementation of the
// mechanism documented by baileys-antiban v4.7 (MIT): a stable-per-session
// pseudo-random (appVersion, osVersion, deviceModel) triple applied to
// the socket config's `browser` tuple, so a fleet doesn't present one
// identical, datacenter-looking fingerprint. Seeded for reproducibility.
const DEFAULT_APP_VERSION_POOL = [
    [2, 3000, 1058029178], [2, 3000, 1060042243], [2, 3000, 1046554623],
    [2, 3000, 1034435580], [2, 3000, 1050464941],
];
const DEFAULT_OS_VERSION_POOL = ['10', '11', '12', '13', '14', '15'];
const DEFAULT_DEVICE_MODEL_POOL = [
    'SM-G991B', 'SM-S918B', 'Pixel 8', 'Pixel 7 Pro', 'iPhone15,2',
    'iPhone16,1', '2201123G', '2109119DG', 'CPH2483', 'TECNO CK7n',
];

function seededRng(seed) {
    // xmur3-ish string hash -> mulberry32
    let h = 1779033703 ^ String(seed).length;
    const str = String(seed);
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return () => {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function generateFingerprint(config = {}, sessionId) {
    const appPool = config.appVersionPool || DEFAULT_APP_VERSION_POOL;
    const osPool = config.osVersionPool || DEFAULT_OS_VERSION_POOL;
    const modelPool = config.deviceModelPool || DEFAULT_DEVICE_MODEL_POOL;
    const rng = config.seed ? seededRng(config.seed) : (config.rng || Math.random);
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const sid = sessionId || config.sessionId || `${Date.now().toString(36)}-${Math.floor(rng() * 1e9).toString(36)}`;
    return {
        appVersion: config.randomizeAppVersion === false ? DEFAULT_APP_VERSION_POOL[0] : [...pick(appPool)],
        osVersion: config.randomizeOsVersion === false ? '13' : pick(osPool),
        deviceModel: config.randomizeDeviceModel === false ? modelPool[0] : pick(modelPool),
        sessionId: sid,
    };
}

function applyFingerprint(socketConfig = {}, fp) {
    if (!fp || socketConfig.fingerprint === false) return socketConfig;
    let Browsers;
    try { Browsers = require('./generics').Browsers; } catch { Browsers = undefined; }
    const browser = typeof Browsers?.android === 'function'
        ? Browsers.android(fp.osVersion, fp.deviceModel)
        : ['Android', fp.deviceModel, fp.osVersion];
    return { ...socketConfig, browser };
}

module.exports = {
    generateFingerprint, applyFingerprint, seededRng,
    DEFAULT_APP_VERSION_POOL, DEFAULT_OS_VERSION_POOL, DEFAULT_DEVICE_MODEL_POOL,
};
