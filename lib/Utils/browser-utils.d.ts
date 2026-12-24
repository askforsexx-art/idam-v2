import type { BrowsersMap } from '../Types/index.js';
export declare const Browsers: BrowsersMap;
export declare const getPlatformId: (browser: string) => string;
export declare const isAndroidBrowser: (browser: unknown) => boolean;
export declare const getPairingCodePlatform: (browser: [string, string, string], spoofAndroid?: boolean) => { id: string; display: string };
export declare const getCompanionPlatformId: (browser: [string, string, string], spoofAndroid?: boolean) => string;
export declare const buildPairingQRData: (ref: string, noiseKeyB64: string, identityKeyB64: string, advB64: string, browser?: [string, string, string], spoofAndroid?: boolean) => string;
//# sourceMappingURL=browser-utils.d.ts.map