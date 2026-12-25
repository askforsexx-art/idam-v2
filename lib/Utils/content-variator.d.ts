
export interface ContentVariatorConfig { zeroWidthChars?: boolean; punctuationVariation?: boolean; emojiPadding?: boolean; synonyms?: boolean; density?: number; rng?: () => number; customVariator?: (text: string, index: number) => string; }
export declare class ContentVariator {
    constructor(config?: ContentVariatorConfig);
    vary(text: string, index?: number): string;
}
export declare const createContentVariator: (config?: ContentVariatorConfig) => ContentVariator;
export declare const varyText: (text: string, config?: ContentVariatorConfig) => string;
export declare const ZERO_WIDTH_CHARS: string[];
