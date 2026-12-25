
export interface HumanizeConfig { enabled?: boolean; minDelay?: number; maxDelay?: number; typing?: boolean; perCharMs?: number; maxTotal?: number; [k: string]: any; }
export declare const normalizeHumanizeConfig: (config?: boolean | HumanizeConfig | null) => HumanizeConfig | null;
export declare const makeHumanizer: (sock: any, config?: boolean | HumanizeConfig) => { enabled: boolean; wrapSendMessage?: any; [k: string]: any };
