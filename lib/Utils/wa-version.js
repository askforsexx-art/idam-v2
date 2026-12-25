"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearWaWebVersionCache = exports.getCachedWaWebVersion = exports.resolveWaWebVersion = exports.fetchWaWebVersionFromCheckUpdate = exports.isOlderWaVersion = exports.WA_WEB_VERSION_CACHE_MS = void 0;
const boom_1 = require("@hapi/boom");
const wa_web_version_1 = require("./wa-web-version");
exports.WA_WEB_VERSION_CACHE_MS = 60 * 60 * 1000;
const CHECK_UPDATE_URL = 'https://web.whatsapp.com/check-update?version=1&platform=web';
const DEFAULT_HEADERS = {
    'sec-fetch-site': 'none',
    'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
};
let cached;
let pending;
const isOlderWaVersion = (a, b) => {
    for (let i = 0; i < 3; i++) {
        if (a[i] !== b[i]) {
            return a[i] < b[i];
        }
    }
    return false;
};
exports.isOlderWaVersion = isOlderWaVersion;
const parseWaVersion = (raw) => {
    const parts = raw?.trim().split('.').map(Number);
    if (parts?.length !== 3 || parts.some(part => !Number.isInteger(part) || part < 0)) {
        return undefined;
    }
    return parts;
};
const fetchWaWebVersionFromCheckUpdate = async (options = {}) => {
    const response = await fetch(CHECK_UPDATE_URL, {
        ...options,
        method: 'GET',
        headers: { ...DEFAULT_HEADERS, ...options.headers }
    });
    if (!response.ok) {
        throw new boom_1.Boom(`Failed to fetch check-update: ${response.statusText}`, { statusCode: response.status });
    }
    const body = await response.json();
    const version = parseWaVersion(body?.currentVersion);
    if (!version) {
        throw new boom_1.Boom('Could not find the current version in the check-update response', { statusCode: 500 });
    }
    return version;
};
exports.fetchWaWebVersionFromCheckUpdate = fetchWaWebVersionFromCheckUpdate;
const fetchLiveWaWebVersion = async ({ logger, options, timeoutMs }) => {
    const controller = new AbortController();
    const timer = timeoutMs ? setTimeout(() => controller.abort(), timeoutMs) : undefined;
    const fetchOptions = { ...(options || {}), signal: controller.signal };
    try {
        const { response, version } = await (0, wa_web_version_1.requestWaWebVersion)(fetchOptions);
        if (response?.ok && version) {
            return version;
        }
        logger?.warn({ err: new Error('no client revision in sw.js') }, 'could not read the WA Web version off sw.js, falling back to check-update');
        return await fetchWaWebVersionFromCheckUpdate(fetchOptions);
    }
    catch (err) {
        logger?.warn({ err }, 'could not fetch the live WA Web version, keeping the configured one');
        return undefined;
    }
    finally {
        clearTimeout(timer);
    }
};
const resolveWaWebVersion = async ({ logger, options, timeoutMs = 10000, cacheMs = exports.WA_WEB_VERSION_CACHE_MS, force = false, minimum } = {}) => {
    if (!force && cached && cached.expiresAt > Date.now() && !(minimum && isOlderWaVersion(cached.version, minimum))) {
        return cached.version;
    }
    if (!pending) {
        pending = fetchLiveWaWebVersion({ logger, options, timeoutMs })
            .then(version => {
            if (version && minimum && isOlderWaVersion(version, minimum)) {
                logger?.warn({ version, minimum }, 'WA answered an older web version than the bundled one, keeping the bundled one');
                return undefined;
            }
            if (version) {
                cached = { version, expiresAt: Date.now() + cacheMs };
            }
            return version;
        })
            .finally(() => {
            pending = undefined;
        });
    }
    return pending;
};
exports.resolveWaWebVersion = resolveWaWebVersion;
const getCachedWaWebVersion = () => cached?.version;
exports.getCachedWaWebVersion = getCachedWaWebVersion;
const clearWaWebVersionCache = () => {
    cached = undefined;
};
exports.clearWaWebVersionCache = clearWaWebVersionCache;
