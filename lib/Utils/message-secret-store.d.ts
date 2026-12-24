export declare const getEphemeralExpiration: (message: any) => number | undefined;
export declare const getMessageSecretKeyId: (key: any, meId: string | undefined) => string | undefined;
export declare class MessageSecretStore {
    constructor(keys: any, getMeId: () => string | undefined, logger?: any, lidMapping?: any);
    remember(key: any, message: any, timestampS?: number, ephemeralS?: number): void;
    rememberMessages(messages: Iterable<any>): void;
    get(key: any): Promise<{ messageSecret: Uint8Array; timestampS?: number } | undefined>;
    flush(): Promise<void>;
    close(): void;
    forget(keys: any[]): Promise<void>;
    forgetChat(jid: string, untilS?: number): Promise<void>;
    applySyncAction(mutation: any): Promise<void>;
}
