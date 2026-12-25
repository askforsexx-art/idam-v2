export declare const BSUID_PATTERN: RegExp;
export interface ParsedBSUID {
    country: string;
    isParent: boolean;
    id: string;
    raw: string;
}
export declare const tryParseBSUID: (value: unknown) => ParsedBSUID | null;
export declare const parseBSUID: (value: string) => ParsedBSUID;
export declare const isBSUID: (value: unknown) => boolean;
export declare const isParentBSUID: (value: unknown) => boolean;
export declare const formatBSUID: (country: string, id: string, isParent?: boolean) => string;
export declare const bsuidToWhatsAppId: (value: string) => string;
