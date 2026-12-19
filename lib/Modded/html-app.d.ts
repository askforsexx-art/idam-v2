// Typings for the modules ported from elaina-baileys. Builder helpers that return WhatsApp rich-response sections are typed loosely (`RichSection`).
import type { RichSection } from './rich-reader.js';
export declare const AI_RICH_HTML_PRIMITIVE: string;
export declare const AI_RICH_HTML_PRIMITIVE_CLASS: string;
export declare function lockHeight(height: number): string;
export declare const HTML_APP_BRIDGE: string;
export declare function dataUri(bytes: Uint8Array, mimetype: string): string;
export declare function htmlMedia(bytes: Uint8Array, options?: { mimetype?: string; tag?: 'video' | 'audio' | 'img'; label?: string; poster?: string; id?: string; attributes?: string }): string;
export declare function scrollControls(options?: { target?: string; step?: number; holdMs?: number; size?: number; side?: 'left' | 'right'; inset?: number }): string;
export declare function autoHeight(options?: { min?: number; max?: number; settleMs?: number; maxReports?: number }): string;
export declare function htmlSection(html: string, options?: { trustedSources?: string[]; height?: number; typename?: string }): RichSection;
export interface SendHtmlAppOptions {
    title?: string;
    label?: string;
    trustedSources?: string[];
    height?: number;
    autoHeight?: boolean | { min?: number; max?: number; settleMs?: number; maxReports?: number };
    scrollButtons?: boolean | { target?: string; step?: number; holdMs?: number; size?: number; side?: 'left' | 'right'; inset?: number };
    typename?: string;
    id?: string;
    bypassDownload?: boolean;
    guard?: boolean | 'warn';
    [key: string]: any;
}
export declare function sendHtmlApp(sock: any, jid: string, html: string, options?: SendHtmlAppOptions): Promise<any>;
export declare const HTML_MIME_TYPE: string;
export declare function sendHtmlDocument(sock: any, jid: string, html: string, options?: { fileName?: string; caption?: string; [key: string]: any }): Promise<any>;
export declare function fileSection(...args: any[]): any;
export declare function fileLinkSection(...args: any[]): any;
export declare function botMediaMetadata(documentMessage: any): Record<string, any>;
export declare function prepareFileArtifact(sock: any, content: string | Uint8Array, options?: { mimetype?: string; fileName?: string; title?: string; id?: string }): Promise<{ mediaId: string; media: any; documentMessage: any; section: RichSection; mediaDetails: any }>;
export declare function sendHtmlArtifact(sock: any, jid: string, html: string, options?: { fileName?: string; title?: string; label?: string; id?: string; bypassDownload?: boolean; [key: string]: any }): Promise<{ message: any; mediaId: string }>;
export declare const SourceProvider: Readonly<Record<string, any>>;
export declare function botSourcesMetadata(sources: { url: string; title?: string; query?: string; favicon?: string; thumbnail?: string; citation?: number; provider?: number }[]): { sources: any[] };
