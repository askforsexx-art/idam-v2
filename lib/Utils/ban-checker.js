"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeBanCheckerSocket = exports.checkBanStatus = exports.buildVerdict = exports.probeIdentityDevices = exports.probeRegistry = exports.probeSendPage = exports.normalizeJidTarget = void 0;

const normalizeJidTarget = (input) => {
    if (!input) return null;
    const userPart = String(input).split('@')[0];
    let num = userPart.replace(/[^0-9]/g, '');
    if (!num) return null;
    if (num.length < 8 || num.length > 15) return null;
    return num;
};
exports.normalizeJidTarget = normalizeJidTarget;

const probeSendPage = async (num, fetchImpl, { retries = 3, delayMs = 1500, timeoutMs = 15000 } = {}) => {
    const impl = fetchImpl || globalThis.fetch;
    if (!impl) return { ok: false, generic: null, title: null, hasOwnPic: false };
    for (let attempt = 0; attempt < retries; attempt++) {
        try {
            const res = await impl(`https://api.whatsapp.com/send?phone=${encodeURIComponent(num)}&type=phone_number&app_absent=0`, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
                    'Accept-Language': 'en-US,en;q=0.9'
                },
                signal: AbortSignal.timeout(timeoutMs)
            });
            const html = await res.text();
            const raw = ((html.match(/property="og:title" content="([^"]*)"/i) || [])[1] || '');
            const title = raw.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
            const generic = /share on whatsapp/i.test(title);
            const avatar = ((html.match(/property="og:image" content="([^"]*)"/i) || [])[1] || '');
            const hasOwnPic = !generic && /pps\.whatsapp\.net/i.test(avatar);
            if (!generic) {
                return { ok: true, generic: false, title: title.trim(), hasOwnPic };
            }
            if (attempt === retries - 1) {
                return { ok: true, generic: true, title: null, hasOwnPic: false };
            }
            if (delayMs > 0) await new Promise(r => setTimeout(r, delayMs));
        }
        catch (_) {
            if (attempt === retries - 1) return { ok: false, generic: null, title: null, hasOwnPic: false };
            if (delayMs > 0) await new Promise(r => setTimeout(r, delayMs));
        }
    }
    return { ok: false, generic: null, title: null, hasOwnPic: false };
};
exports.probeSendPage = probeSendPage;

const probeRegistry = async (sock, target) => {
    try {
        if (typeof sock?.onWhatsApp !== 'function') return null;
        const onWA = await sock.onWhatsApp(target + '@s.whatsapp.net');
        return Array.isArray(onWA) && onWA.length > 0 && onWA[0].exists === true;
    }
    catch (_) { return null; }
};
exports.probeRegistry = probeRegistry;

const probeIdentityDevices = async (sock, target, deps) => {
    try {
        if (typeof sock?.executeUSyncQuery !== 'function') return null;
        const { USyncQuery, USyncUser } = deps || require('../WAUSync');
        if (!USyncQuery || !USyncUser) return null;
        const q = new USyncQuery().withDeviceProtocol().withUser(new USyncUser().withId(target + '@s.whatsapp.net'));
        const devRes = await sock.executeUSyncQuery(q);
        if (devRes && Array.isArray(devRes.list) && devRes.list.length > 0) {
            const devInfo = devRes.list[0];
            const dl = devInfo?.devices?.deviceList || devInfo?.devices?.device_list || null;
            let devices = Array.isArray(dl) ? dl : null;
            if (devices === null && devInfo?.devices) {
                for (const k of Object.keys(devInfo.devices)) {
                    if (Array.isArray(devInfo.devices[k])) { devices = devInfo.devices[k]; break; }
                }
            }
            return devices === null ? null : devices.length;
        }
        return 0;
    }
    catch (_) { return null; }
};
exports.probeIdentityDevices = probeIdentityDevices;

const buildVerdict = (target, { devices, registry, page } = {}) => {
    const profileName = page?.title || null;
    const pageVisible = page?.ok === true && page.generic === false;
    const pageGeneric = page?.ok === true && page.generic === true;
    const base = { deviceCount: devices ?? null, registryExists: registry ?? null, pageVisible: page?.ok ? pageVisible : null, profileName };
    if (devices !== null && typeof devices !== 'undefined') {
        if (devices >= 2 && page?.ok) return { status: 'ACTIVE', emoji: '🟢', confidence: 0.99, ...base, profileName };
        if (devices === 1 && pageGeneric) return { status: 'BANNED', emoji: '🔴', confidence: 0.9, deviceCount: devices, registryExists: registry ?? null, pageVisible: false, profileName: null };
        if (devices === 1 && pageVisible) return { status: 'ACTIVE', emoji: '🟢', confidence: 0.8, ...base, profileName };
        if (devices === 0 && page?.ok) return { status: pageGeneric ? 'BANNED' : 'OFF_WHATSAPP', emoji: '🔴', confidence: 0.95, deviceCount: 0, registryExists: registry ?? null, pageVisible: false, profileName: null };
        if (devices === 0) return { status: 'OFF_WHATSAPP', emoji: '🔴', confidence: 0.85, deviceCount: 0, registryExists: registry ?? null, pageVisible: false, profileName: null };
    }
    if (page?.ok) {
        if (!pageGeneric && registry === true) return { status: 'ACTIVE', emoji: '🟢', confidence: 0.98, deviceCount: null, registryExists: registry, pageVisible: true, profileName };
        if (pageGeneric && registry === true) return { status: 'PROFILE_HIDDEN', emoji: '🟡', confidence: 0.6, deviceCount: null, registryExists: registry, pageVisible: false, profileName: null };
        if (pageGeneric && registry === false) return { status: 'OFF_WHATSAPP', emoji: '🔴', confidence: 0.9, deviceCount: null, registryExists: registry, pageVisible: false, profileName: null };
    }
    if (registry === true) return { status: 'LIKELY_ACTIVE', emoji: '🟡', confidence: 0.55, deviceCount: null, registryExists: registry, pageVisible: false, profileName: null };
    if (registry === false) return { status: 'OFF_WHATSAPP', emoji: '🔴', confidence: 0.7, deviceCount: null, registryExists: registry, pageVisible: false, profileName: null };
    return { status: 'UNKNOWN', emoji: '❓', confidence: 0, deviceCount: null, registryExists: null, pageVisible: null, profileName: null };
};
exports.buildVerdict = buildVerdict;

const checkBanStatus = async (sock, input, { fetchImpl, delayMs, timeoutMs, usyncDeps } = {}) => {
    const target = normalizeJidTarget(input);
    if (!target) throw new Error('checkBanStatus: invalid phone number (need 8-15 digits)');
    const [devices, registry, page] = await Promise.all([
        probeIdentityDevices(sock, target, usyncDeps),
        probeRegistry(sock, target),
        probeSendPage(target, fetchImpl, { delayMs: delayMs ?? 1500, timeoutMs: timeoutMs ?? 15000 })
    ]);
    return { target, ...buildVerdict(target, { devices, registry, page }) };
};
exports.checkBanStatus = checkBanStatus;

const makeBanCheckerSocket = (sock) => {
    try {
        sock.checkBanStatus = (input, opts) => checkBanStatus(sock, input, opts);
    } catch { }
    return sock;
};
exports.makeBanCheckerSocket = makeBanCheckerSocket;
