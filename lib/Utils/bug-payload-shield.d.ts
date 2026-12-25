
export interface BugPayloadShieldConfig { maxDepth?: number; maxStringLength?: number; maxArrayLength?: number; maxKeys?: number; maxMentions?: number; maxButtons?: number; maxPollOptions?: number; scoreThreshold?: number; onDetect?: (payload: any) => void; }
export interface BugPayloadInspection { suspicious: boolean; score: number; reasons: string[]; }
export declare const inspectContent: (content: any, config?: BugPayloadShieldConfig) => BugPayloadInspection;
export declare const attachBugPayloadShield: (sock: any, config?: BugPayloadShieldConfig) => { inspect(content: any): BugPayloadInspection; getStats(): any; detach(): void };
