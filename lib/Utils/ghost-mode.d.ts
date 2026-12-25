export type GhostModeHandle = { enabled: boolean; peek: () => void; off: () => boolean };
export declare const enableGhostMode: (sock: any) => GhostModeHandle;
export declare const disableGhostMode: (sock: any) => boolean;
export declare const isGhostMode: (sock: any) => boolean;
