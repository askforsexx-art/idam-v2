
export interface PlanningStep { title: string; status?: string; [k: string]: any; }
export declare const buildReasoningSteps: (titles: string[]) => PlanningStep[];
export declare const buildSearchSteps: (titles: string[]) => PlanningStep[];
export declare const mixedSteps: (defs: any[]) => PlanningStep[];
export declare const replayPlanning: (sock: any, jid: string, steps: PlanningStep[], finalContent: any, options?: any) => Promise<any>;
export declare const replayPlanningOnly: (sock: any, jid: string, steps: PlanningStep[], options?: any) => Promise<any>;
