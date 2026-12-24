import type { proto } from '../../WAProto/index.js';
export declare const CHAT_THEME_COLOR_PRESETS: Readonly<Record<string, string>>;
export declare const CHAT_THEME_PRESETS: Readonly<Record<string, string>>;
export declare const CHAT_BUBBLE_PRESETS: Readonly<Record<string, string>>;
export declare const CHAT_ANIMATED_WALLPAPER_PRESETS: Readonly<Record<string, string>>;
export declare const CHAT_STOCK_WALLPAPER_IDS: readonly string[];
export type ChatThemeContent =
    | string
    | { reset: true }
    | { color: string; bubble?: string; colorSchemeId?: string }
    | { theme: string; bubble?: string; dimLevel?: number }
    | { bubble: string }
    | { colorSchemeId: string }
    | { stockWallpaper: string; dimLevel?: number }
    | { animatedWallpaper: string; dimLevel?: number }
    | { wallpaper: any; dimLevel?: number; bubble?: string }
    | { defaultWallpaper?: boolean; bubble?: string };
export type PrepareChatThemeOptions = {
    upload?: (encFilePath: string, opts: { fileEncSha256B64: string; mediaType: string; timeoutMs?: number }) => Promise<{ directPath: string }>;
    logger?: any;
    options?: any;
    mediaUploadTimeoutMs?: number;
};
export declare const isChatThemeExample: (content: unknown) => boolean;
export declare const getChatThemeExamples: () => { themes: Record<string, string>; bubbles: Readonly<Record<string, string>>; animatedWallpapers: Readonly<Record<string, string>>; usage: string[] };
export declare const prepareChatThemeMessages: (content: ChatThemeContent, options?: PrepareChatThemeOptions) => Promise<proto.Message[]>;
export declare const prepareChatThemeMessage: (content: ChatThemeContent, options?: PrepareChatThemeOptions) => Promise<proto.Message>;
