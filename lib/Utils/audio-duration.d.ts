export type ByteSource = {
    size: number;
    read(offset: number, length: number): Promise<Buffer>;
};
export declare const bufferSource: (buffer: Buffer) => ByteSource;
export declare const fileSource: (file: any) => Promise<ByteSource>;
export type Mp4Box = { type: string; start: number; end: number };
export type Mp4BoxBudget = { boxes: number };
export declare const newMp4BoxBudget: () => Mp4BoxBudget;
export declare const readMp4Boxes: (source: ByteSource, start: number, end: number, budget: Mp4BoxBudget) => Promise<Mp4Box[]>;
export declare const readMp4BoxData: (source: ByteSource, box: Mp4Box, length: number) => Promise<Buffer>;
export declare const readMp4TimedHeader: (source: ByteSource, box: Mp4Box | undefined) => Promise<{ timescale: number; duration: number } | undefined>;
export declare const readMp4TrackDuration: (source: ByteSource, handlerType: 'soun' | 'vide') => Promise<number | undefined>;
export declare const readAudioDuration: (source: ByteSource) => Promise<number | undefined>;
export declare const readAudioMimetype: (source: ByteSource) => Promise<string | undefined>;
