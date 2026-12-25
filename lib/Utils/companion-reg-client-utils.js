"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildPairingQRData = exports.getPairingCodePlatform = exports.getCompanionPlatformId = exports.getCompanionWebClientType = exports.CompanionWebClientType = void 0;
/* Ported from scrlxrd-baileys Utils/companion-reg-client-utils.js (MIT).
   Companion registration platform mapping used by QR/pairing-code payloads. */
const CompanionWebClientType = {
    UNKNOWN: 0,
    CHROME: 1,
    EDGE: 2,
    FIREFOX: 3,
    IE: 4,
    OPERA: 5,
    SAFARI: 6,
    ELECTRON: 7,
    UWP: 8,
    OTHER_WEB_CLIENT: 9
};
exports.CompanionWebClientType = CompanionWebClientType;
const BROWSER_TO_COMPANION_WEB_CLIENT = {
    Chrome: CompanionWebClientType.CHROME,
    Edge: CompanionWebClientType.EDGE,
    Firefox: CompanionWebClientType.FIREFOX,
    IE: CompanionWebClientType.IE,
    Opera: CompanionWebClientType.OPERA,
    Safari: CompanionWebClientType.SAFARI
};
const getCompanionWebClientType = ([os, browserName]) => {
    if (browserName === 'Desktop') {
        return os === 'Windows' ? CompanionWebClientType.UWP : CompanionWebClientType.ELECTRON;
    }
    return BROWSER_TO_COMPANION_WEB_CLIENT[browserName] || CompanionWebClientType.OTHER_WEB_CLIENT;
};
exports.getCompanionWebClientType = getCompanionWebClientType;
const getCompanionPlatformId = (browser) => {
    return getCompanionWebClientType(browser).toString();
};
exports.getCompanionPlatformId = getCompanionPlatformId;
const PAIRING_CODE_OS = ['Mac OS', 'Windows', 'Ubuntu'];
const getPairingCodePlatform = (browser) => {
    const [os, browserName] = browser;
    if (browserName.toLowerCase().includes('android')) {
        return { id: getCompanionPlatformId(browser), display: `${browserName} (${os})` };
    }
    const name = browserName === 'Desktop' || Object.keys(BROWSER_TO_COMPANION_WEB_CLIENT).includes(browserName)
        ? browserName
        : 'Chrome';
    const knownOs = PAIRING_CODE_OS.includes(os) ? os : 'Mac OS';
    return { id: getCompanionPlatformId([knownOs, name, browser[2]]), display: `${name} (${knownOs})` };
};
exports.getPairingCodePlatform = getPairingCodePlatform;
const buildPairingQRData = (ref, noiseKeyB64, identityKeyB64, advB64, browser) => {
    return ('https://wa.me/settings/linked_devices#' +
        [ref, noiseKeyB64, identityKeyB64, advB64, getCompanionPlatformId(browser)].join(','));
};
exports.buildPairingQRData = buildPairingQRData;
