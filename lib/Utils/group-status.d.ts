export declare const MAX_STATUS_MENTIONS: number;
export declare const isGroupStatusAddon: (message: any) => boolean;
export declare const wrapGroupStatusMessage: (message: any) => any;
export declare const hasGroupStatusWrapper: (message: any) => boolean;
export declare const isGroupStatusStanza: (node: any) => boolean;
export declare const isGroupStatusMessage: (msg: { isGroupStatus?: boolean; message?: any }) => boolean;
export declare const generateStatusMentionMessage: (statusKey: any, target: string) => any;
export declare const getStatusMentionMetaAttrs: (target: string) => Record<string, string>;
export declare const getStatusMention: (message: any) => { statusId?: string; statusKey?: any; isGroupMention: boolean } | undefined;
