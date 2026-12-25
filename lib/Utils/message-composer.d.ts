
export declare const JS_KEYWORDS: Set<string>;
export declare const PYTHON_KEYWORDS: Set<string>;
export declare const LANGUAGE_KEYWORDS: Record<string, any>;
export declare const CodeHighlightType: any;
export declare const RichSubMessageType: any;
export declare const tokenizeCode: (code: string, language?: string) => any[];
export declare const buildRichContextInfo: (quoted?: any, options?: any) => any;
export declare const buildBotForwardedMessage: (submessages: any[], contextInfo?: any, unifiedResponse?: any) => any;
export declare const generateTableContent: (title: string, headers: string[], rows: any[][], quoted?: any, options?: any) => any;
export declare const generateListContent: (title: string, items: any[], quoted?: any, options?: any) => any;
export declare const generateCodeBlockContent: (code: string, quoted?: any, options?: any) => any;
export declare const generateLatexContent: (quoted?: any, options?: any) => any;
export declare const generateLatexImageContent: (...args: any[]) => any;
export declare const generateLatexInlineImageContent: (...args: any[]) => any;
export declare const captureUnifiedResponse: (...args: any[]) => any;
export declare const generateUnifiedResponseContent: (quoted?: any, captured?: any) => any;
export declare const generateRichMessageContent: (submessages: any[], quoted?: any, options?: any) => any;
