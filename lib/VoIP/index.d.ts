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

    /** Replace whatever is playing with `source`. */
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
    /** Existing Baileys socket (also accepted as `socket` or `conn`). */
    sock?: any;
    socket?: any;
    conn?: any;
    resourcesPath?: string;
    wasmPath?: string;
    storageDir?: string;
    enableLogs?: boolean;
    /** Custom log sink, or `debug: true` to console.log. */
    logger?: (...args: any[]) => void;
    debug?: boolean;
    /** Path to ffmpeg (default: $FFMPEG_PATH or `ffmpeg`). */
    ffmpegPath?: string;
    /** Auto-reject incoming calls (an active outgoing call is unaffected). */
    autoRejectIncoming?: boolean;
};

export declare class VoipClient {
    constructor(config?: VoipClientConfig);
    isInitialized: () => boolean;
    getActiveCall: () => ActiveCall | null;
    getSocket: () => any;
    /** Hand over the socket after (re)connect; a different socket tears the old stack down first. */
    connectWithSocket: (sock: any) => Promise<void>;
    connect: () => Promise<void>;
    /** Rebind to a reconnected socket without rebuilding the engine. */
    attach: (socket: any) => Promise<void>;
    /** `to` can be digits, a `@s.whatsapp.net` JID or a `@lid` JID. */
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
