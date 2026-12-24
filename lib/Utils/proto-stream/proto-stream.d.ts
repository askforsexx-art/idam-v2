import type { Readable } from 'node:stream';
export declare const PROTO_STREAM_EVENT_KINDS: Readonly<{
    readonly FIELD: "field";
    readonly ENTER: "enter";
    readonly LEAVE: "leave";
}>;
export type ProtoStreamEventKind = (typeof PROTO_STREAM_EVENT_KINDS)[keyof typeof PROTO_STREAM_EVENT_KINDS];
export interface ProtoStreamFieldEvent {
    readonly kind: typeof PROTO_STREAM_EVENT_KINDS.FIELD;
    readonly fieldNumber: number;
    readonly wireType: number;
    readonly depth: number;
     
    readonly value: Uint8Array;
     
    readonly raw: Uint8Array;
    readonly varintValue: number;
}
export interface ProtoStreamEnterEvent {
    readonly kind: typeof PROTO_STREAM_EVENT_KINDS.ENTER;
    readonly fieldNumber: number;
    readonly depth: number;
    readonly byteLength: number;
}
export interface ProtoStreamLeaveEvent {
    readonly kind: typeof PROTO_STREAM_EVENT_KINDS.LEAVE;
    readonly fieldNumber: number;
    readonly depth: number;
}
export type ProtoStreamEvent = ProtoStreamFieldEvent | ProtoStreamEnterEvent | ProtoStreamLeaveEvent;
 
export type ProtoStreamHandler = (event: ProtoStreamEvent) => void | Promise<void>;
export interface ProtoStreamOptions {
     
    readonly shouldDescend?: (fieldNumber: number, depth: number, byteLength: number) => boolean;
     
    readonly maxFieldBytes?: number;
}
 
export declare function streamProtoFields(source: Readable, onEvent: ProtoStreamHandler, options?: ProtoStreamOptions): Promise<void>;
