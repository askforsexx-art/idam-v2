// Typings for the modules ported from elaina-baileys. Builder helpers that return WhatsApp rich-response sections are typed loosely (`RichSection`).
export type RichSection = { __typename?: string; view_model?: { __typename: string; [key: string]: any }; [key: string]: any };
export declare const BLOKS_A2UI_TYPE: string;
export declare const BLOKS_A2UI_REPLY_ACTION: string;
export declare function readEmbeddedTabs(screen: any): any[];
export declare function readEmbeddedSections(screen: any): RichSection[];
export declare function decodeBloksWidget(msg: any): { type: string; uuid: string; fallback: string; data: string; params: any } | null;
export declare function collectTypenames(root: any, options?: { limit?: number }): string[];
export declare function decodeAIRich(msg: any): {
    responseId?: string;
    layouts: string[];
    typenames: string[];
    footerTypenames: string[];
    allTypenames: string[];
    sections: RichSection[];
    footerSections: RichSection[];
    embeddedScreens: any[];
    embeddedTabs: any[];
    embeddedSections: RichSection[];
    submessages: any[];
    unified: any;
} | null;
export interface RichMessageRead {
    kind: 'a2ui' | 'bloks' | 'airich' | 'interactive';
    text: string;
    title: string;
    buttons: { name: string; params: any }[];
    html: string[];
    typenames: string[];
    sections: RichSection[];
    footerSections: RichSection[];
    embeddedScreens: any[];
    embeddedTabs: any[];
    submessages: any[];
    responseId?: string;
    a2ui?: { surfaceId?: string; root?: string; catalogId?: string; version?: string; type?: string; components?: any[]; element?: any };
    bloks?: { type: string; uuid: string; fallback: string; params: any };
}
export declare function readRichMessage(msg: any): RichMessageRead | null;
