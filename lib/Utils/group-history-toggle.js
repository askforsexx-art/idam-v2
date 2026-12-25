"use strict";
/* Ported from upstream Baileys PR #3033 Utils/group-history-toggle.ts (field-97 SyncActionValue hand-coding). */
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodeSyncActionData = exports.decodeSyncActionData = exports.readGroupHistoryToggleAction = exports.GroupHistoryToggleMode = exports.GROUP_HISTORY_TOGGLE_ACTION = void 0;
const protococktail_1 = require("../../WAProto");
const proto_wire_1 = require("./proto-wire");
/** app state index name, `WAWebSyncdConst.Actions.GroupHistoryToggle` */
exports.GROUP_HISTORY_TOGGLE_ACTION = 'group_history_toggle';
/** `SyncActionValue.groupHistoryToggleAction` field number; newer than protococktail */
const GROUP_HISTORY_TOGGLE_FIELD = 97;
/** `SyncActionValue.GroupHistoryToggleAction.GroupHistoryToggleMode` */
exports.GroupHistoryToggleMode = {
    UNKNOWN: 0,
    ON: 1,
    OFF: 2
};
/** reads SyncActionValue field 97 out of encoded SyncActionData, which protobufjs drops */
const readGroupHistoryToggleAction = (syncActionData) => {
    for (const { field, value } of (0, proto_wire_1.readFields)(syncActionData)) {
        if (field !== 2 || !(value instanceof Uint8Array))
            continue;
        for (const inner of (0, proto_wire_1.readFields)(value)) {
            if (inner.field !== GROUP_HISTORY_TOGGLE_FIELD || !(inner.value instanceof Uint8Array))
                continue;
            const action = {};
            for (const mode of (0, proto_wire_1.readFields)(inner.value)) {
                if (mode.field === 1 && typeof mode.value === 'number') {
                    action.groupHistoryToggleMode = mode.value;
                }
            }
            return action;
        }
    }
    return undefined;
};
exports.readGroupHistoryToggleAction = readGroupHistoryToggleAction;
/** decodes SyncActionData and keeps a `groupHistoryToggleAction` on its value */
const decodeSyncActionData = (bytes) => {
    const syncAction = protococktail_1.proto.SyncActionData.decode(bytes);
    const toggle = (0, exports.readGroupHistoryToggleAction)(bytes);
    if (toggle) {
        const value = (syncAction.value || protococktail_1.proto.SyncActionValue.create());
        value.groupHistoryToggleAction = toggle;
        syncAction.value = value;
    }
    return syncAction;
};
exports.decodeSyncActionData = decodeSyncActionData;
/** encodes SyncActionData, writing a `groupHistoryToggleAction` on the value as field 97 */
const encodeSyncActionData = (data) => {
    const value = data.value;
    const toggle = value?.groupHistoryToggleAction;
    if (!toggle) {
        return protococktail_1.proto.SyncActionData.encode(data).finish();
    }
    const valueBytes = Buffer.concat([
        protococktail_1.proto.SyncActionValue.encode(value).finish(),
        (0, proto_wire_1.bytesField)(GROUP_HISTORY_TOGGLE_FIELD, (0, proto_wire_1.varintField)(1, toggle.groupHistoryToggleMode ?? exports.GroupHistoryToggleMode.UNKNOWN))
    ]);
    return Buffer.concat([
        data.index ? (0, proto_wire_1.bytesField)(1, data.index) : Buffer.alloc(0),
        (0, proto_wire_1.bytesField)(2, valueBytes),
        data.padding ? (0, proto_wire_1.bytesField)(3, data.padding) : Buffer.alloc(0),
        // int32: protobufjs writes a negative version as a 10 byte varint, varintField would clamp it
        typeof data.version === 'number' ? protococktail_1.proto.SyncActionData.encode({ version: data.version }).finish() : Buffer.alloc(0)
    ]);
};
exports.encodeSyncActionData = encodeSyncActionData;
