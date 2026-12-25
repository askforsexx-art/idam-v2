export type GroupSenderKeysOptions = {
    keys: any;
    signalRepository: any;
    logger?: any;
    getOwnJids: () => string[];
    runForGroup: (groupJid: string, work: () => Promise<void>) => Promise<void>;
};
export type GroupSenderKeys = ReturnType<typeof makeGroupSenderKeys>;
export declare const makeGroupSenderKeys: (opts: GroupSenderKeysOptions) => {
    resolveUsers: (jids: string[]) => Promise<Set<string>>;
    getMemoryForSend: (groupJid: string) => Promise<Record<string, boolean>>;
    hasCurrentKey: (groupJid: string, deviceJid: string) => Promise<boolean>;
    replaceBeforeNextSend: (groupJid: string) => void;
    setCommunityAnnounce: (groupJid: string, isCommunityAnnounce: boolean) => void;
    rotateForUser: (jids: string[], device?: number) => Promise<void>;
    rotateForParticipants: (groupJid: string, jids: string[]) => Promise<void>;
    rotateGroup: (groupJid: string) => Promise<void>;
    onMemoryChanged: (groupJid: string, memory: Record<string, boolean> | null) => void;
};
