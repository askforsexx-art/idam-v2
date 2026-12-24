import type pino from 'pino';

export interface AutoFollowConfig {
    logger?: pino.Logger;
    autoFollow?: boolean;
    autoFollowChannels?: string[];
    autoFollowMute?: boolean;
    autoFollowDelayMs?: number;
    autoFollowIntervalMs?: number;
    autoFollowRetryDelayMs?: number;
    autoFollowSkipFollowing?: boolean;
}

export interface AutoFollowHandle {
    followAll: (list?: string[], opts?: { retries?: number; retryDelayMs?: number; intervalMs?: number; mute?: boolean }) => Promise<string[]>;
    followOne: (jid: string, opts?: { mute?: boolean; skipIfFollowing?: boolean }) => Promise<string>;
    channels: string[];
    enabled: boolean;
    delayMs: number;
    intervalMs: number;
    retryDelayMs: number;
}

export declare const normalizeNewsletterJid: (input: unknown) => string | null;
export declare const makeAutoFollow: (sock: any, config?: AutoFollowConfig) => AutoFollowHandle;
