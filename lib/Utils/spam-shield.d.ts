export declare const SPAM_KEYWORD_BANKS: Readonly<Record<string, RegExp>>;
export type SpamScoreResult = { score: number; verdict: 'clean' | 'suspicious' | 'spam'; signals: { id: string; weight: number; detail: string }[]; text: string };
export type SpamShieldStats = { scanned: number; clean: number; suspicious: number; spam: number; reported: number; blocked: number; reportErrors: number };
export type SpamShield = { stop: () => void; stats: () => SpamShieldStats; score: (message: any) => SpamScoreResult };
export declare const extractMessageText: (message: any) => string;
export declare const scoreMessageSpam: (message: any, options?: { weights?: Record<string, number>; thresholds?: { suspicious?: number; spam?: number } }) => SpamScoreResult;
export declare const createSpamShield: (sock: any, options?: { autoReport?: boolean; autoBlock?: boolean; flow?: string; reason?: number; minScore?: number; thresholds?: { suspicious?: number; spam?: number }; weights?: Record<string, number>; ignoreJids?: string[]; ignoreGroups?: boolean; maxTrackedSenders?: number; logger?: any }) => SpamShield;
