import type { FullJid } from '../WABinary';
export declare const deviceCacheKey: (jid: FullJid) => string;
export declare const matchesDeviceRoster: (key: string, devices: FullJid[]) => boolean;
