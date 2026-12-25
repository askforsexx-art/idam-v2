export type DisconnectClassification = { category: 'fatal' | 'recoverable' | 'rate-limited' | 'unknown'; shouldReconnect: boolean; backoffMs?: number; message: string; code: number };
export declare const classifyDisconnect: (statusCode: number | string) => DisconnectClassification;
