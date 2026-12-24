export declare const PROTO_WIRE_TYPES: Readonly<{
    readonly VARINT: 0;
    readonly FIXED64: 1;
    readonly LEN: 2;
    readonly START_GROUP: 3;
    readonly END_GROUP: 4;
    readonly FIXED32: 5;
}>;
export interface ProtoScanField {
    readonly fieldNumber: number;
    readonly wireType: number;
     
    readonly headerStart: number;
     
    readonly varintValue: number;
     
    readonly valueStart: number;
    readonly valueEnd: number;
}
interface VarintReadResult {
    readonly value: number;
    readonly next: number;
}
export declare function readProtoVarint(bytes: Uint8Array, start: number, end: number): VarintReadResult;
 
export declare function scanProtoFields(bytes: Uint8Array, start: number, end: number, onField: (field: ProtoScanField) => void): void;
export {};
