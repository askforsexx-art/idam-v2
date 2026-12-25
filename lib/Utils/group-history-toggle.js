"use strict";
 
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodeSyncActionData = exports.decodeSyncActionData = exports.readGroupHistoryToggleAction = exports.GroupHistoryToggleMode = exports.GROUP_HISTORY_TOGGLE_ACTION = void 0;
const protococktail_1 = require("../../WAProto");
const proto_wire_1 = require("./proto-wire");
 
exports.GROUP_HISTORY_TOGGLE_ACTION = 'group_history_toggle';
 
const GROUP_HISTORY_TOGGLE_FIELD = 97;
 
exports.GroupHistoryToggleMode = {
    UNKNOWN: 0,
    ON: 1,
    OFF: 2
};
 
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
        
        typeof data.version === 'number' ? protococktail_1.proto.SyncActionData.encode({ version: data.version }).finish() : Buffer.alloc(0)
    ]);
};
exports.encodeSyncActionData = encodeSyncActionData;
