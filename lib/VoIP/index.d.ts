import { EventEmitter } from 'node:events';
import type { WasmEngine } from './wasm-engine.js';
import { CallState, type AudioInputSource, type CallOptions, type GroupCallOptions, type JoinGroupCallInvite } from './types.js';

export { CallState };
export { VideoFeeder, VIDEO_FORMAT_I420 } from './video-feeder.js';
export { AudioFeeder } from './audio-feeder.js';
export type { AudioConfig, AudioInputSource, CallEvents, CallOptions, GroupCallOptions, JoinGroupCallInvite, RelayListUpdate, VoipSdkConfig } from './types.js';

export declare class ActiveCall extends EventEmitter {
    readonly callId: string;
    readonly engine: WasmEngine;
    groupJid?: string;
    _audioSource: AudioInputSource;
    _audioLoop: boolean;
    constructor(callId: string, engine: WasmEngine, durationMs: number);
    get state(): CallState;
    end: (reason?: string) => void;
    mute: (muted: boolean) => void;
    waitForEnd: () => Promise<string>;

     
    play: (source: string) => boolean;
    enqueue: (source: string | string[]) => number;
    skip: () => boolean;
    queued: () => number;
    nowPlaying: () => string | null;

    playVideo: (source: string) => boolean;
    enqueueVideo: (source: string | string[]) => number;
    skipVideo: () => boolean;
    queuedVideo: () => number;
    nowPlayingVideo: () => string | null;
    isVideo: () => boolean;

    startScreenShare: () => unknown;
    stopScreenShare: () => unknown;
    isScreenShare: () => boolean;

    _updateState: (state: number) => void;
    _emitAudio: (pcm: Float32Array) => void;
    _forceEnd: (reason: string) => void;
}

export type VoipClientConfig = {
     
    sock?: any;
    socket?: any;
    conn?: any;
    resourcesPath?: string;
    wasmPath?: string;
    storageDir?: string;
    enableLogs?: boolean;
     
    logger?: (...args: any[]) => void;
    debug?: boolean;
     
    ffmpegPath?: string;
     
    autoRejectIncoming?: boolean;
};

export declare class VoipClient {
    constructor(config?: VoipClientConfig);
    isInitialized: () => boolean;
    getActiveCall: () => ActiveCall | null;
    getSocket: () => any;
     
    connectWithSocket: (sock: any) => Promise<void>;
    connect: () => Promise<void>;
     
    attach: (socket: any) => Promise<void>;
     
    call: (target: string | CallOptions, opts?: Omit<CallOptions, 'to'>) => Promise<ActiveCall>;
    callGroup: (groupJid: string, opts?: GroupCallOptions) => Promise<ActiveCall>;
    joinGroupCall: (invite: JoinGroupCallInvite, opts?: CallOptions) => Promise<ActiveCall>;
    acceptCall: (isMicEnabled?: boolean) => unknown;
    endCall: (reason?: string) => void;
    mute: (muted?: boolean) => void;
    resetCallState: () => void;
    disconnect: () => void;
}

export declare const makeVoipClient: (socket: any, config?: VoipClientConfig) => Promise<VoipClient>;
export default VoipClient;
