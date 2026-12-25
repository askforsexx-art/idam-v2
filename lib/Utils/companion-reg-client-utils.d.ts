export declare const CompanionWebClientType: { UNKNOWN: number; CHROME: number; EDGE: number; FIREFOX: number; IE: number; OPERA: number; SAFARI: number; ELECTRON: number; UWP: number; OTHER_WEB_CLIENT: number };
export declare const getCompanionWebClientType: (browser: [string, string, string]) => number;
export declare const getCompanionPlatformId: (browser: [string, string, string]) => string;
export declare const getPairingCodePlatform: (browser: [string, string, string]) => { id: string; display: string };
export declare const buildPairingQRData: (ref: string, noiseKeyB64: string, identityKeyB64: string, advB64: string, browser: [string, string, string]) => string;
