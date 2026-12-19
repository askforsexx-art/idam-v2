"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

// ---- tambahan dari kurosaki-baileys ----
var NewChatMessageCappingStatusType;
(function (NewChatMessageCappingStatusType) {
    NewChatMessageCappingStatusType["NONE"] = "NONE";
    NewChatMessageCappingStatusType["FIRST_WARNING"] = "FIRST_WARNING";
    NewChatMessageCappingStatusType["SECOND_WARNING"] = "SECOND_WARNING";
    NewChatMessageCappingStatusType["CAPPED"] = "CAPPED";
})(NewChatMessageCappingStatusType || (exports.NewChatMessageCappingStatusType = NewChatMessageCappingStatusType = {}));

var SyncState;
(function (SyncState) {
    /** Socket sedang menyambung, notifikasi tertunda belum diterima. */
    SyncState[SyncState["Connecting"] = 0] = "Connecting";
    SyncState[SyncState["AwaitingInitialSync"] = 1] = "AwaitingInitialSync";
    SyncState[SyncState["Syncing"] = 2] = "Syncing";
    SyncState[SyncState["Online"] = 3] = "Online";
})(SyncState || (exports.SyncState = SyncState = {}));
