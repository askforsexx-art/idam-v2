export interface StatusAudience {
    name?: string;
    emoji?: string;
}
export declare const getStatusAudienceMetadata: (audience: StatusAudience) => { audienceType: number; listName?: string; listEmoji?: string };
export declare const normalizeStatusAudienceSetting: (setting: any) => any;
