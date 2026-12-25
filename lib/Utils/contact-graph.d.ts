
export type ContactState = 'stranger' | 'handshake_sent' | 'handshake_complete' | 'known';
export interface ContactGraphConfig { handshakeMinDelayMs?: number; maxStrangerMessagesPerDay?: number; warmupWindowMs?: number; now?: () => number; }
export declare class ContactGraphWarmer {
    constructor(config?: ContactGraphConfig);
    state(jid: string): ContactState;
    recordHandshakeSent(jid: string): ContactState;
    recordInbound(jid: string): ContactState;
    markKnown(jid: string): ContactState;
    canMessage(jid: string): { allowed: boolean; reason: string; state: ContactState; retryAfterMs?: number };
    check(jid: string): { allowed: boolean; reason: string; state: ContactState; retryAfterMs?: number };
    recordOutbound(jid: string): { allowed: boolean; reason: string; state: ContactState };
    getStats(): any;
}
export declare const createContactGraphWarmer: (config?: ContactGraphConfig) => ContactGraphWarmer;
