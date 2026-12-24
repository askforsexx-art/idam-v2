export declare const MAX_STICKERS_PER_PACK: number;
export declare const MAX_STICKER_PACK_EMOJIS: number;
export declare const MAX_STICKER_PACK_ENTRY_BYTES: number;
export declare const MAX_STICKER_PACK_SOURCE_BYTES: number;
export declare const buildStoredZip: (entries: { name: string; data: Buffer }[]) => Buffer;
export declare const prepareStickerPackMessage: (pack: any, options: any) => Promise<any>;
export declare const makeStickerPack: (opts?: any) => any;
