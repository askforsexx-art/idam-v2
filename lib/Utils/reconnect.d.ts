export type ReconnectContext = { statusCode?: number; initiatedBy?: string; attempt: number; isLoggedIn: boolean };
export declare const defaultReconnectPolicy: (context: ReconnectContext) => number | false;
