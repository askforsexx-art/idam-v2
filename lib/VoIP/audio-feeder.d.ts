import type { AudioInputSource } from './types.js';

export type AudioFeederHooks = {
    onTrackStart?: (track: string) => void;
    onTrackEnd?: (track: string) => void;
    onIdle?: () => void;
    ffmpegPath?: string;
};

export declare class AudioFeeder {
    droppedChunks: number;
    underflowChunks: number;
    bytesProduced: number;
    chunksEmitted: number;
    rebuffers: number;
    tracksPlayed: number;
    readonly queuedChunks: number;
    readonly playlistLength: number;
    readonly currentTrack: string | null;
    readonly idle: boolean;
    constructor(sampleRate: number, channels: number, framesPerChunk: number, onChunk: (chunk: Float32Array) => void, source?: AudioInputSource, hooks?: AudioFeederHooks);
    enqueue: (source: string | string[]) => number;
    clearPlaylist: () => void;
    skip: () => boolean;
    start: (playlist?: string[]) => void;
    stop: () => void;
}
export default AudioFeeder;
