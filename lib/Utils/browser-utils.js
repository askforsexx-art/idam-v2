var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var browser_utils_exports = {};
__export(browser_utils_exports, {
  Browsers: () => Browsers,
  CompanionWebClientType: () => CompanionWebClientType,
  buildPairingQRData: () => buildPairingQRData,
  getCompanionPlatformId: () => getCompanionPlatformId,
  getCompanionWebClientType: () => getCompanionWebClientType,
  getPlatformId: () => getPlatformId,
  isAndroidBrowser: () => isAndroidBrowser,
  getPairingCodePlatform: () => getPairingCodePlatform
});
module.exports = __toCommonJS(browser_utils_exports);
var import_os = require("os");
var import_WAProto = require("../../WAProto/index.js");
const PLATFORM_MAP = {
  aix: "AIX",
  darwin: "Mac OS",
  win32: "Windows",
  android: "Android",
  freebsd: "FreeBSD",
  openbsd: "OpenBSD",
  sunos: "Solaris",
  linux: void 0,
  haiku: void 0,
  cygwin: void 0,
  netbsd: void 0
};
const Browsers = {
  

  

  android: (version = "13") => ["Android", "Chrome", version],
  ubuntu: (browser) => ["Ubuntu", browser, "22.04.4"],
  macOS: (browser) => ["Mac OS", browser, "14.4.1"],
  baileys: (browser) => ["Baileys", browser, "6.5.0"],
  windows: (browser) => ["Windows", browser, "10.0.22631"],
   
  appropriate: (browser) => [PLATFORM_MAP[(0, import_os.platform)()] || "Ubuntu", browser, (0, import_os.release)()]
};
const getPlatformId = (browser) => {
  const platformType = import_WAProto.proto.DeviceProps.PlatformType[browser.toUpperCase()];
  return platformType ? platformType.toString() : "1";
};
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
const BROWSER_TO_COMPANION_WEB_CLIENT = {
  Chrome: CompanionWebClientType.CHROME,
  Edge: CompanionWebClientType.EDGE,
  Firefox: CompanionWebClientType.FIREFOX,
  IE: CompanionWebClientType.IE,
  Opera: CompanionWebClientType.OPERA,
  Safari: CompanionWebClientType.SAFARI
};
const getCompanionWebClientType = ([os, browserName]) => {
  if (browserName === "Desktop") {
    return os === "Windows" ? CompanionWebClientType.UWP : CompanionWebClientType.ELECTRON;
  }
  return BROWSER_TO_COMPANION_WEB_CLIENT[browserName] || CompanionWebClientType.OTHER_WEB_CLIENT;
};
const isAndroidBrowser = (browser) =>
  Array.isArray(browser) && (browser[0] === "Android" || String(browser[1] || "").toLowerCase().includes("android"));




const getCompanionPlatformId = (browser, spoofAndroid = false) => {
  return spoofAndroid ? "e" : getCompanionWebClientType(browser).toString();
};
const getPairingCodePlatform = (browser, spoofAndroid = false) => {
  if (spoofAndroid) {
    const osVersion = typeof spoofAndroid === "object" ? spoofAndroid.osVersion || "13" : "13";
    return { id: getCompanionPlatformId(browser, true), display: `Android (${osVersion})` };
  }
  return { id: getCompanionPlatformId(browser), display: `${browser[1]} (${browser[0]})` };
};
const buildPairingQRData = (ref, noiseKeyB64, identityKeyB64, advB64, browser, spoofAndroid = false) => {
  const parts = [ref, noiseKeyB64, identityKeyB64, advB64];
  if (browser) parts.push(getCompanionPlatformId(browser, spoofAndroid));
  return parts.join(",");
};


0 && (module.exports = {
  Browsers,
  CompanionWebClientType,
  buildPairingQRData,
  getCompanionPlatformId,
  getCompanionWebClientType,
  getPlatformId,
  isAndroidBrowser,
  getPairingCodePlatform
});
