export type InboundClaim = { duplicate: boolean; key?: string };
export declare const claimInboundMessage: (message: any, processedMessageCache: any, meId: string | undefined, logger?: any) => Promise<InboundClaim>;
