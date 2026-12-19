// Typings for the modules ported from elaina-baileys. Builder helpers that return WhatsApp rich-response sections are typed loosely (`RichSection`).
import type { RichSection } from './rich-reader.js';
export declare const FooterActionType: Readonly<Record<string, any>>;
export declare const EMBEDDED_SCREEN_PRESENTATION: Readonly<Record<string, any>>;
export declare const EMBEDDED_SCREEN_TYPENAME: string;
export declare const EMBEDDED_SCREEN_TABBED_TYPENAME: string;
export declare const EMBEDDED_SCREEN_SINGLE_TYPENAME: string;
export declare const EMBEDDED_SCREEN_CONTEXTUAL_TYPENAME: string;
export declare const EMBEDDED_SCREEN_TAB_TYPENAME: string;
export declare const AI_RICH_UNIFIED_RESPONSE_TYPENAME_APP: string;
export declare const AI_RICH_NESTED_UNIFIED_RESPONSE_TYPENAME: string;
export declare function embeddedTab(options?: { id?: string; header?: any; tabHeader?: any; sections?: RichSection[]; typename?: string }): any;
export declare function embeddedTabbedContent(tabs: any[], options?: { typename?: string }): { __typename: string; tabs: any[] };
export declare const AI_RICH_RESPONSE_KEYS: readonly string[];
export declare function embeddedScreen(options?: { id?: string; title?: string; content?: any[]; tabs?: any[]; tabsTypename?: string; typename?: string; header?: any; body?: any; artifacts?: any[]; steps?: any[]; stepEntries?: any[]; sources?: any[]; pollId?: string }): any;
export declare function footerActionSection(actionType: string, options?: { buttonText?: string; url?: string }): RichSection;
