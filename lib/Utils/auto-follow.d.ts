import type pino from 'pino';

export interface AutoFollowConfig {
    logger?: pino.Logger;
    autoFollow?: boolean;
    autoFollowChannels?: string[];
    autoFollowMute?: boolean;
}

export interface AutoFollowHandle {
    followAll: (list?: string[]) => Promise<string[]>;
    channels: string[];
    enabled: boolean;
}

export declare const makeAutoFollow: (sock: any, config?: AutoFollowConfig) => AutoFollowHandle;
