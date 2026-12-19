/**
 * Helper murni untuk spec panggilan WhatsApp (WhatsApp Calls Research Group, https://wacrg.org/, spec CC BY 4.0).
 * Ringkasan lokal: docs/wacrg/. Tidak menggantikan `sock.voip` / `sock.calls`.
 */
export interface CallNode {
    tag: string;
    attrs: Record<string, string>;
    content?: CallNode[] | Uint8Array | string;
}

export declare const CALL_ACTIONS: readonly string[];
export declare const CALL_CAPABILITY_OFFER: Buffer;
export declare const CALL_CAPABILITY_PREACCEPT: Buffer;
export declare const OFFER_CHILD_ORDER: readonly string[];
export declare const ACCEPT_CHILD_ORDER: readonly string[];
export declare const PREACCEPT_CHILD_ORDER: readonly string[];
export declare const RELAY_LATENCY_OFFSET: number;
export declare const TransportMessageType: Readonly<{ RelayCandidate: '1'; PeerCandidate: '3'; KeepaliveReply: '9' }>;

export declare class CallSpecError extends Error {
    code: string;
    constructor(code: string, message?: string);
}

export interface ParsedCallStanza {
    from: string;
    id: string;
    t: number;
    offline: boolean;
    notify?: string;
    platform?: string;
    version?: string;
    tag: string;
    action: CallNode;
}
export interface CallRef { callId: string; callCreator: string }
export interface ParsedOffer extends CallRef {
    audio: { enc: string; rate: number }[];
    isVideo: boolean;
    callerPn?: string;
    callerCountryCode?: string;
    deviceClass?: string;
    joinable: boolean;
    groupJid?: string;
}
export interface ParsedTerminate extends CallRef {
    reason?: string;
    duration?: number;
    audioDuration?: number;
}
export interface ValidationResult { ok: boolean; errors: string[] }

export declare function parseCallStanza(node: CallNode): ParsedCallStanza | null;
export declare function getCallRef(action: CallNode): CallRef;
export declare function isVideoOffer(offer: CallNode): boolean;
export declare function parseOfferNotice(notice: CallNode): { isVideo: boolean; isGroup: boolean };
export declare function parseOffer(offer: CallNode): ParsedOffer;
export declare function parseTerminate(action: CallNode): ParsedTerminate;
export declare function parseMute(action: CallNode): CallRef & { muteState: string };

export declare function encodeRelayLatency(rttMs: number): string;
export declare function decodeRelayLatency(value: string | number): number | null;

export declare function buildOfferReceipt(callStanza: CallNode, own?: { ownPn?: string; ownLid?: string }): CallNode;
export declare function buildReject(p: { to: string; callId: string; callCreator: string }): CallNode;
export declare function buildTerminate(p: { to: string; callId: string; callCreator: string; reason?: string; devices?: string[] }): CallNode;
export declare function buildMute(p: { to: string; callId: string; callCreator: string; muted?: boolean; muteState?: string }): CallNode;
export declare function buildRelayLatency(p: {
    to: string; callId: string; callCreator: string; relayName: string; address: Uint8Array; rttMs: number; devices?: string[];
}): CallNode;
export declare function buildTransport(p: {
    to: string; callId: string; callCreator: string; relayToken?: Uint8Array;
    p2pCandRound?: number | string; transportMessageType?: string;
}): CallNode;
export declare function buildPreaccept(p: { to: string; id: string; callId: string; callCreator: string; rates?: number[] }): CallNode;
export declare function buildAccept(p: {
    to: string; callId: string; callCreator: string; rates?: number[]; te?: Uint8Array; capability?: boolean;
    rte?: Uint8Array; voipSettings?: Uint8Array;
}): CallNode;

export declare function validateOffer(offer: CallNode): ValidationResult;
export declare function validateAccept(accept: CallNode): ValidationResult;
export declare function validatePreaccept(preaccept: CallNode): ValidationResult;
export declare function validateReject(reject: CallNode): ValidationResult;

export declare function routeAudioFrame(payload: Uint8Array): 'opus' | 'mlow';
export declare function opusFrameMs(toc: number): number;
export type FrameToc =
    | { codec: 'opus'; frameMs: number; sampleRate: 16000; outputSamples: number; decodeBody: false }
    | {
          codec: 'mlow'; sid: boolean; vad: boolean; lowRate: boolean; enable: boolean; voiced: boolean; active: boolean;
          sampleRate: 16000 | 32000; frameMs: 10 | 20 | 60 | 120; outputSamples: number; decodeBody: boolean;
      };
export declare function parseFrameToc(toc: number): FrameToc;
export interface SplitRedFrame { isMain: boolean; timeCode: number; data: Buffer }
export declare function parseSplitRed(payload: Uint8Array): SplitRedFrame[];
export declare function buildSplitRed(p: { main: Uint8Array; mainTimeCode?: number; redundant?: { timeCode: number; data: Uint8Array }[] }): Buffer;
