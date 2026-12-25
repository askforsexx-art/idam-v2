export declare const GROUP_HISTORY_TOGGLE_ACTION: string;
export declare const GroupHistoryToggleMode: { UNKNOWN: number; ON: number; OFF: number };
export type GroupHistoryToggleAction = any;
export declare const decodeSyncActionData: (bytes: Uint8Array) => any;
export declare const encodeSyncActionData: (data: any) => Uint8Array;
export declare const readGroupHistoryToggleAction: (syncActionData: Uint8Array) => { groupHistoryToggleMode?: number } | undefined;
