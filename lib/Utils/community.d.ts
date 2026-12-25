export declare const isCommunityGroupJid: (id: unknown) => id is string;
export declare const communityOwnerUpdate: (data: Record<string, any>) => { timestamp: number; id: string; owner: string; author?: string; authorPn?: string } | undefined;
