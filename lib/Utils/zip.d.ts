
export declare const crc32: (data: Uint8Array) => number;
export interface ZipEntry { name: string; data: Uint8Array; }
export declare const createZip: (entries: ZipEntry[]) => Buffer;
