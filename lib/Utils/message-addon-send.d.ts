export declare const buildPollVoteMessage: (vote: any, messageSecret: Uint8Array, jids: any) => any;
export declare const buildEventResponseMessage: (answer: any, messageSecret: Uint8Array, jids: any) => any;
export declare const buildEventEditMessage: (options: any, messageSecret: Uint8Array, jids: any) => any;
export declare const encodePollAddOptionMessage: (input: any) => Buffer;
export declare const buildPollAddOptionMessage: (key: any, optionName: string, messageSecret: Uint8Array, originalSender: string, addonSender: string) => any;
export declare const getPollAddOptionMetaNode: (message: any) => any;
export declare const getAddonMetaAttrs: (message: any) => any;
