
export interface LegitimacyConfig { typoProbability?: number; typoCorrectMinMs?: number; typoCorrectMaxMs?: number; readGapMinMs?: number; readGapMaxMs?: number; midTypingPauseThresholdChars?: number; midTypingPauseMinMs?: number; midTypingPauseMaxMs?: number; rng?: () => number; }
export interface LegitimacyPlan { text: string; originalText: string; typoApplied: boolean; correction: { text: string; delayMs: number } | null; typingPauses: { afterChar: number; pauseMs: number }[]; readGapMs: number; }
export declare class LegitimacySignalInjector {
    constructor(config?: LegitimacyConfig);
    plan(text: string): LegitimacyPlan;
    getStats(): { planned: number; typosPlanned: number; pausesPlanned: number };
}
export declare const createLegitimacySignalInjector: (config?: LegitimacyConfig) => LegitimacySignalInjector;
export declare const injectTypos: (text: string, opts?: { rng?: () => number; probability?: number }) => { text: string; typoApplied: boolean; typoWord?: string; originalWord?: string };
export declare const planTypingPauses: (text: string, config?: LegitimacyConfig, rng?: () => number) => { afterChar: number; pauseMs: number }[];
export declare const planReadGap: (config?: LegitimacyConfig, rng?: () => number) => number;
