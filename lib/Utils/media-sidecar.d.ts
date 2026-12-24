export type FirstFrameSidecarResult = { firstFrameSidecar: Buffer; firstFrameLength: number };
export type ScansSidecarResult = { scansSidecar: Buffer; scanLengths: number[] };
export declare const createStreamingSidecar: (macKey: Uint8Array, iv: Uint8Array) => { update: (buff: Uint8Array) => void; finalize: () => Buffer | undefined };
export declare const createFirstFrameSidecar: (macKey: Uint8Array, iv: Uint8Array) => { feedPlaintext: (buff: Buffer) => void; feedCipher: (buff: Buffer) => void; finalize: (fileLength: number) => FirstFrameSidecarResult | undefined };
export declare const alignScanLengthsToAesBlocks: (scanLengths: number[], totalEncryptedBytes: number) => number[];
export declare const createScansSidecar: (macKey: Uint8Array, iv: Uint8Array, logger?: any) => { feedPlaintext: (buff: Buffer) => void; feedCipher: (buff: Buffer) => void; finalize: (fileLength: number, encFilePath?: string) => Promise<ScansSidecarResult | undefined> };
