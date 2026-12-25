import { Boom } from '@hapi/boom';
import type { Contact } from './Contact.js';
export declare enum SyncState {
     
    Connecting = 0,
     
    AwaitingInitialSync = 1,
     
    Syncing = 2,
     
    Online = 3
}
export type WAConnectionState = 'open' | 'connecting' | 'close';
export type ConnectionState = {
     
    connection: WAConnectionState;
     
    lastDisconnect?: {
        error: Boom | Error | undefined;
        date: Date;
    };
     
    isNewLogin?: boolean;
     
    qr?: string;
     
    receivedPendingNotifications?: boolean;
     
    legacy?: {
        phoneConnected: boolean;
        user?: Contact;
    };
     
    isOnline?: boolean;
    reachoutTimeLock?: ReachoutTimelockState;
};


export type ReachoutTimelockState = {
    isActive: boolean;
    timeEnforcementEnds?: Date;
    enforcementType?: ReachoutTimelockEnforcementType | string;
};
export declare enum ReachoutTimelockEnforcementType {
    DEFAULT = 0,
    BLOCKING = 1,
    SOFT = 2
}
export declare enum ReachoutTimelockReason {
    UNKNOWN = "UNKNOWN",
    ACCOUNT_RESTRICTION = "ACCOUNT_RESTRICTION",
    SPAM = "SPAM",
    BIZ_COMMERCE_VIOLATION_ALCOHOL = "BIZ_COMMERCE_VIOLATION_ALCOHOL",
    BIZ_COMMERCE_VIOLATION_DATING = "BIZ_COMMERCE_VIOLATION_DATING",
    BIZ_COMMERCE_VIOLATION_DRUGS = "BIZ_COMMERCE_VIOLATION_DRUGS",
    BIZ_COMMERCE_VIOLATION_GAMBLING = "BIZ_COMMERCE_VIOLATION_GAMBLING",
    BIZ_COMMERCE_VIOLATION_HEALTH = "BIZ_COMMERCE_VIOLATION_HEALTH",
    BIZ_COMMERCE_VIOLATION_SUPPLEMENTS = "BIZ_COMMERCE_VIOLATION_SUPPLEMENTS",
    BIZ_COMMERCE_VIOLATION_TOBACCO = "BIZ_COMMERCE_VIOLATION_TOBACCO",
    BIZ_COMMERCE_VIOLATION_VIOLENT_CONTENT = "BIZ_COMMERCE_VIOLATION_VIOLENT_CONTENT",
    BIZ_COMMERCE_VIOLATION_WEAPONS = "BIZ_COMMERCE_VIOLATION_WEAPONS",
    BIZ_QUALITY = "BIZ_QUALITY",
    DEFAULT = "DEFAULT",
    WEB_COMPANION_ONLY = "WEB_COMPANION_ONLY"
}
