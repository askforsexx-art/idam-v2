
export interface DeviceFingerprintConfig { randomizeAppVersion?: boolean; randomizeOsVersion?: boolean; randomizeDeviceModel?: boolean; seed?: string; rng?: () => number; sessionId?: string; appVersionPool?: number[][]; osVersionPool?: string[]; deviceModelPool?: string[]; }
export interface DeviceFingerprint { appVersion: number[]; osVersion: string; deviceModel: string; sessionId: string; }
export declare const generateFingerprint: (config?: DeviceFingerprintConfig, sessionId?: string) => DeviceFingerprint;
export declare const applyFingerprint: <T extends Record<string, any>>(socketConfig: T, fp: DeviceFingerprint) => T;
export declare const seededRng: (seed: string) => () => number;
export declare const DEFAULT_APP_VERSION_POOL: number[][];
export declare const DEFAULT_OS_VERSION_POOL: string[];
export declare const DEFAULT_DEVICE_MODEL_POOL: string[];
