
import { EventEmitter } from 'events';
export type QueuePriority = 'high' | 'normal' | 'low';
export interface QueuedMessageItem { jid?: string; content?: any; priority?: QueuePriority; send?: (item: any) => Promise<any>; [k: string]: any; }
export interface MessageQueueConfig { maxAttempts?: number; retryBaseDelayMs?: number; maxQueueSize?: number; priorityOrder?: boolean; minIntervalMs?: number; send?: (item: any) => Promise<any>; }
export declare class MessageQueue extends EventEmitter {
    constructor(config?: MessageQueueConfig);
    enqueue(item: QueuedMessageItem | (() => Promise<any>)): Promise<any>;
    size(): number;
    getStats(): { enqueued: number; delivered: number; failed: number; retries: number; dropped: number; pending: number; processing: boolean };
    stop(): void;
    start(): void;
}
export declare const createMessageQueue: (config?: MessageQueueConfig) => MessageQueue;
