
export type CircadianProfile = 'default' | 'nightOwl' | 'earlyBird' | 'always_on';
export interface HumanEntropyConfig { enabled?: boolean; autoStart?: boolean; maxRecentContacts?: number; typingMinMs?: number; typingMaxMs?: number; presenceToggleMinMs?: number; presenceToggleMaxMs?: number; readReceipts?: boolean; presenceCycles?: boolean; typingBursts?: boolean; circadian?: CircadianProfile; timezone?: string; activeHours?: [number, number]; weekendFactor?: number; peakHours?: [number, number]; peakFactor?: number; lunchBreak?: [number, number]; lunchFactor?: number; tickMinMs?: number; tickMaxMs?: number; rng?: () => number; [k: string]: any; }
export interface HumanEntropyHandle { start(): void; stop(): void; getStats(): any; scheduler: any; config: HumanEntropyConfig; }
export declare const attachHumanEntropy: (sock: any, config?: HumanEntropyConfig | boolean) => HumanEntropyHandle;
export declare const createHumanEntropyService: (sock: any, config?: HumanEntropyConfig | boolean) => HumanEntropyHandle;
export declare const getCircadianMultiplier: (profile: CircadianProfile | string, hour: number) => number;
export declare const createScheduler: (config?: HumanEntropyConfig) => { factor(date?: Date): number; isActive(date?: Date): boolean; config: any };
export declare const isInBusinessHours: (config?: HumanEntropyConfig, date?: Date) => boolean;
export declare const hourInTz: (date: Date, timezone?: string) => number;
