export declare const COPY_NATIVE_FLOW: 'cta_copy';
export declare const MAX_CTA_BUTTONS: number;
export interface LimitedTimeOfferOptions {
    text: string;
    url?: string;
    copyCode?: string;
    expirationTime?: number | Date;
}
export type CopyButtonFormat = 'auto' | 'offer' | 'wrapped' | 'interactive';
export declare const markNoHybridInteractivePatch: (message: any) => any;
export declare const hasCopyButton: (message: any) => boolean;
export declare const hasHeaderMedia: (header: any) => boolean;
export declare const parseCopyButtonParams: (paramsJson: string | null | undefined) => { displayText?: string; copyCode: string } | undefined;
export declare const toCopyOfferMessage: (message: any) => any;
export declare const toLinkedDeviceOfferMessage: (message: any) => any;
export declare const patchInteractiveMessageForDevice: (message: any, recipientJid: string) => any;
export declare const mergeLimitedTimeOfferParams: (lto: LimitedTimeOfferOptions | undefined, existingParamsJson: string | undefined) => string | undefined;
export declare const applyCopyButtonFormat: (message: any, format?: CopyButtonFormat, logger?: any) => any;
