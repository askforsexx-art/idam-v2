"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodeSyncActionData = exports.decodeSyncActionData = exports.GroupHistoryToggleMode = exports.GROUP_HISTORY_TOGGLE_ACTION = void 0;
const WAProto_1 = require("../../WAProto");

const GROUP_HISTORY_TOGGLE_ACTION = 'group_history_toggle';
exports.GROUP_HISTORY_TOGGLE_ACTION = GROUP_HISTORY_TOGGLE_ACTION;

const GroupHistoryToggleMode = {
    UNKNOWN: 0,
    ON: 1,
    OFF: 2
};
exports.GroupHistoryToggleMode = GroupHistoryToggleMode;

const decodeSyncActionData = (bytes) => WAProto_1.proto.SyncActionData.decode(bytes);
exports.decodeSyncActionData = decodeSyncActionData;

const encodeSyncActionData = (data) => WAProto_1.proto.SyncActionData.encode(data).finish();
exports.encodeSyncActionData = encodeSyncActionData;
