export declare const createCommandRouter: (sock: any, conf?: { prefix?: string; owners?: string[] }) => { on: (cmd: string, fn: (ctx: any) => any) => any; stop: () => void };
export declare const buildVCard: (contact: { name?: string; phone: string; org?: string; email?: string }) => string;
export declare const createReactionGuard: (options?: { maxPerMinute?: number }) => { allow: () => boolean };
