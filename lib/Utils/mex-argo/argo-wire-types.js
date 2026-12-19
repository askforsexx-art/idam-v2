var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var argo_wire_types_exports = {};
__export(argo_wire_types_exports, {
  WA_MEX_ARGO_WIRE_POOL: () => WA_MEX_ARGO_WIRE_POOL,
  WA_MEX_ARGO_WIRE_TYPES: () => WA_MEX_ARGO_WIRE_TYPES
});
module.exports = __toCommonJS(argo_wire_types_exports);
const WA_MEX_ARGO_WIRE_POOL = "data|xwa2_message_capping_info|total_quota|Int|used_quota|cycle_start_timestamp|String|cycle_end_timestamp|server_sent_timestamp|ote_status|XWA2MessageCappingOTEStatus|mv_status|XWA2MessageCappingMVStatus|capping_status|XWA2MessageCappingStatus|errors|extensions|xwa2_fetch_account_reachout_timelock|is_active|time_enforcement_ends|enforcement_type|XWA2ReachoutTimelockType";
const WA_MEX_ARGO_WIRE_TYPES = Object.freeze({
  FetchNewChatMessageCappingInfo: "r3;0;?r1;1;?r8;2;n3;I4;n3;I5;b6;S7;b6;S8;b6;S9;ba;Sb;bc;Sd;be;Sf?*Eg?X",
  FetchReachoutTimelock: "r3;0;?r1;h;r3;i;Bj;?b6;Sk;?bl;Sf?*Eg?X"
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  WA_MEX_ARGO_WIRE_POOL,
  WA_MEX_ARGO_WIRE_TYPES
});
