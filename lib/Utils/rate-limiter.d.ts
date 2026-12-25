export declare class RateLimiter {
    constructor(config?: Partial<{ maxPerMinute: number; maxPerHour: number; maxPerDay: number; minDelayMs: number; maxDelayMs: number; newChatDelayMs: number; maxIdenticalMessages: number; burstAllowance: number; identicalMessageWindowMs: number }>);
    getDelay(recipient: string, content: string): Promise<number>;
    record(recipient: string, content: string): void;
    reserve(recipient: string, content: string): Promise<number>;
    getStats(): { lastMinute: number; lastHour: number; lastDay: number; limits: { perMinute: number; perHour: number; perDay: number }; knownChats: number };
    getKnownChats(): Set<string>;
    restoreKnownChats(chats: Iterable<string>): void;
    cleanup(now: number): void;
}
