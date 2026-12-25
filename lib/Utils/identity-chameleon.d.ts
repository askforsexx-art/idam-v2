export declare const CHAMELEON_MODES: readonly string[];
export declare const createChameleon: (sock: any, targetJid: string, options?: { mode?: string; onMirror?: (field: string) => void; logger?: any }) => { mirror: () => Promise<any>; stop: () => void; snapshot: () => any };
