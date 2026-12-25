export type OutboundSchedulerStats = { accepted: number; started: number; completed: number; failed: number; rejected: number; discarded: number; queued: number; inFlight: number; paused: boolean; closed: boolean };
export type OutboundScheduler = {
    enqueue: (jid: string, content: any, options?: any) => Promise<any>;
    send: (jid: string, content: any, options?: any) => Promise<any>;
    pause: () => void;
    resume: () => void;
    drain: () => Promise<void>;
    close: () => void;
    stats: () => OutboundSchedulerStats;
};
export declare const createOutboundSendScheduler: (sock: any, options?: { maxConcurrent?: number; minIntervalMs?: number; maxQueueSize?: number; onEvent?: (type: string, info: any) => void }) => OutboundScheduler;
