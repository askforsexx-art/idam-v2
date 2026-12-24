export type BanStatus = 'ACTIVE' | 'PROFILE_HIDDEN' | 'LIKELY_ACTIVE' | 'BANNED' | 'OFF_WHATSAPP' | 'UNKNOWN';
export type BanVerdict = {
    target?: string;
    status: BanStatus;
    emoji: string;
    confidence: number;
    deviceCount: number | null;
    registryExists: boolean | null;
    pageVisible: boolean | null;
    profileName: string | null;
};
export type SendPageProbe = { ok: boolean; generic: boolean | null; title: string | null; hasOwnPic: boolean };
export declare const normalizeJidTarget: (input: unknown) => string | null;
export declare const probeSendPage: (num: string, fetchImpl?: typeof fetch, opts?: { retries?: number; delayMs?: number; timeoutMs?: number }) => Promise<SendPageProbe>;
export declare const probeRegistry: (sock: any, target: string) => Promise<boolean | null>;
export declare const probeIdentityDevices: (sock: any, target: string, deps?: any) => Promise<number | null>;
export declare const buildVerdict: (target: string, factors: { devices?: number | null; registry?: boolean | null; page?: SendPageProbe }) => BanVerdict;
export declare const checkBanStatus: (sock: any, input: string, opts?: { fetchImpl?: typeof fetch; delayMs?: number; timeoutMs?: number; usyncDeps?: any }) => Promise<BanVerdict>;
export declare const makeBanCheckerSocket: (sock: any) => any;
