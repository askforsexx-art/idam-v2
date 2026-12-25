"use strict";
Object.defineProperty(exports, "__esModule", { value: true });



var NewChatMessageCappingStatusType;
(function (NewChatMessageCappingStatusType) {
    NewChatMessageCappingStatusType["NONE"] = "NONE";
    NewChatMessageCappingStatusType["FIRST_WARNING"] = "FIRST_WARNING";
    NewChatMessageCappingStatusType["SECOND_WARNING"] = "SECOND_WARNING";
    NewChatMessageCappingStatusType["CAPPED"] = "CAPPED";
})(NewChatMessageCappingStatusType || (exports.NewChatMessageCappingStatusType = NewChatMessageCappingStatusType = {}));

var SyncState;
(function (SyncState) {
     
    SyncState[SyncState["Connecting"] = 0] = "Connecting";
    SyncState[SyncState["AwaitingInitialSync"] = 1] = "AwaitingInitialSync";
    SyncState[SyncState["Syncing"] = 2] = "Syncing";
    SyncState[SyncState["Online"] = 3] = "Online";
})(SyncState || (exports.SyncState = SyncState = {}));

var ReachoutTimelockEnforcementType;
(function (ReachoutTimelockEnforcementType) {
    ReachoutTimelockEnforcementType[ReachoutTimelockEnforcementType["DEFAULT"] = 0] = "DEFAULT";
    ReachoutTimelockEnforcementType[ReachoutTimelockEnforcementType["BLOCKING"] = 1] = "BLOCKING";
    ReachoutTimelockEnforcementType[ReachoutTimelockEnforcementType["SOFT"] = 2] = "SOFT";
})(ReachoutTimelockEnforcementType || (exports.ReachoutTimelockEnforcementType = ReachoutTimelockEnforcementType = {}));

var ReachoutTimelockReason;
(function (ReachoutTimelockReason) {
    ReachoutTimelockReason["UNKNOWN"] = "UNKNOWN";
    ReachoutTimelockReason["ACCOUNT_RESTRICTION"] = "ACCOUNT_RESTRICTION";
    ReachoutTimelockReason["SPAM"] = "SPAM";
    ReachoutTimelockReason["BIZ_COMMERCE_VIOLATION_ALCOHOL"] = "BIZ_COMMERCE_VIOLATION_ALCOHOL";
    ReachoutTimelockReason["BIZ_COMMERCE_VIOLATION_DATING"] = "BIZ_COMMERCE_VIOLATION_DATING";
    ReachoutTimelockReason["BIZ_COMMERCE_VIOLATION_DRUGS"] = "BIZ_COMMERCE_VIOLATION_DRUGS";
    ReachoutTimelockReason["BIZ_COMMERCE_VIOLATION_GAMBLING"] = "BIZ_COMMERCE_VIOLATION_GAMBLING";
    ReachoutTimelockReason["BIZ_COMMERCE_VIOLATION_HEALTH"] = "BIZ_COMMERCE_VIOLATION_HEALTH";
    ReachoutTimelockReason["BIZ_COMMERCE_VIOLATION_SUPPLEMENTS"] = "BIZ_COMMERCE_VIOLATION_SUPPLEMENTS";
    ReachoutTimelockReason["BIZ_COMMERCE_VIOLATION_TOBACCO"] = "BIZ_COMMERCE_VIOLATION_TOBACCO";
    ReachoutTimelockReason["BIZ_COMMERCE_VIOLATION_VIOLENT_CONTENT"] = "BIZ_COMMERCE_VIOLATION_VIOLENT_CONTENT";
    ReachoutTimelockReason["BIZ_COMMERCE_VIOLATION_WEAPONS"] = "BIZ_COMMERCE_VIOLATION_WEAPONS";
    ReachoutTimelockReason["BIZ_QUALITY"] = "BIZ_QUALITY";
    ReachoutTimelockReason["DEFAULT"] = "DEFAULT";
    ReachoutTimelockReason["WEB_COMPANION_ONLY"] = "WEB_COMPANION_ONLY";
})(ReachoutTimelockReason || (exports.ReachoutTimelockReason = ReachoutTimelockReason = {}));
