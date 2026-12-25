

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
var stdin_exports = {};
__export(stdin_exports, {
  QueryIds: () => QueryIds,
  XWAPaths: () => XWAPaths
});
module.exports = __toCommonJS(stdin_exports);
var XWAPaths;
(function(XWAPaths2) {
  XWAPaths2["xwa2_message_capping_info"] = "xwa2_message_capping_info";
  XWAPaths2["xwa2_fetch_account_reachout_timelock"] = "xwa2_fetch_account_reachout_timelock";
  XWAPaths2["xwa2_group_update_property"] = "xwa2_group_update_property";
  XWAPaths2["xwa2_group_query_by_id"] = "xwa2_group_query_by_id";
  XWAPaths2["xwa2_group_update_users_role"] = "xwa2_group_update_users_role";
  XWAPaths2["xwa2_newsletter_create"] = "xwa2_newsletter_create";
  XWAPaths2["xwa2_newsletter_subscribers"] = "xwa2_newsletter_subscribers";
  XWAPaths2["xwa2_newsletter_view"] = "xwa2_newsletter_view";
  XWAPaths2["xwa2_newsletter_metadata"] = "xwa2_newsletter";
  XWAPaths2["xwa2_newsletter_admin_count"] = "xwa2_newsletter_admin";
  XWAPaths2["xwa2_newsletter_mute_v2"] = "xwa2_newsletter_mute_v2";
  XWAPaths2["xwa2_newsletter_unmute_v2"] = "xwa2_newsletter_unmute_v2";
  XWAPaths2["xwa2_newsletter_follow"] = "xwa2_newsletter_follow";
  XWAPaths2["xwa2_newsletter_unfollow"] = "xwa2_newsletter_unfollow";
  XWAPaths2["xwa2_newsletter_change_owner"] = "xwa2_newsletter_change_owner";
  XWAPaths2["xwa2_newsletter_demote"] = "xwa2_newsletter_demote";
  XWAPaths2["xwa2_newsletter_delete_v2"] = "xwa2_newsletter_delete_v2";
  XWAPaths2["xwa2_newsletter_subscribed"] = "xwa2_newsletter_subscribed";
  XWAPaths2["xwa2_channel_enforcements"] = "xwa2_channel_enforcements";
  XWAPaths2["xwa2_channels_reports"] = "xwa2_channels_reports";
  XWAPaths2["xwa2_create_channel_report_appeal_v2"] = "xwa2_create_channel_report_appeal_v2";
  XWAPaths2["xwa2_newsletter_update_user_setting"] = "xwa2_newsletter_update_user_setting";
  XWAPaths2["xwa2_newsletter_admin_capabilities"] = "xwa2_newsletter_admin";
  XWAPaths2["xwa2_newsletter_admin_info"] = "xwa2_newsletter_admin";
  XWAPaths2["voter_list"] = "voter_list";
  XWAPaths2["xwa2_newsletters_reaction_sender_list"] = "xwa2_newsletters_reaction_sender_list";
  XWAPaths2["xwa2_newsletter_pin_messages"] = "xwa2_newsletter_pin_messages";
  XWAPaths2["xwa2_newsletter_unpin_messages"] = "xwa2_newsletter_unpin_messages";
  XWAPaths2["xwa2_newsletter_label_ai_content"] = "xwa2_newsletter_label_ai_content";
  XWAPaths2["xwa2_newsletter_label_paid_partnership"] = "xwa2_newsletter_label_paid_partnership";
  XWAPaths2["xwa2_newsletter_admin_invite_create"] = "xwa2_newsletter_admin_invite_create";
  XWAPaths2["xwa2_newsletter_admin_invite_revoke"] = "xwa2_newsletter_admin_invite_revoke";
  XWAPaths2["xwa2_newsletter_admin_invite_accept"] = "xwa2_newsletter_admin_invite_accept";
  XWAPaths2["xwa2_newsletters_recommended"] = "xwa2_newsletters_recommended";
  XWAPaths2["xwa2_newsletters_similar"] = "xwa2_newsletters_similar";
  XWAPaths2["xwa2_newsletter_admin_insights"] = "xwa2_newsletter_admin_insights";
  XWAPaths2["xwa2_newsletter_followers"] = "xwa2_newsletter_followers";
  XWAPaths2["pending_admin_invites"] = "xwa2_newsletter_admin";
  XWAPaths2["xwa2_newsletter_question_response_state_update"] = "xwa2_newsletter_question_response_state_update";
  XWAPaths2["xwa2_newsletters_directory_list"] = "xwa2_newsletters_directory_list";
  XWAPaths2["xwa2_newsletters_directory_search"] = "xwa2_newsletters_directory_search";
  XWAPaths2["xwa2_newsletters_directory_category_preview"] = "xwa2_newsletters_directory_category_preview";
})(XWAPaths || (XWAPaths = {}));
var QueryIds;
(function(QueryIds2) {
  QueryIds2["MESSAGE_CAPPING_INFO"] = "24503548349331633";
  QueryIds2["JOB_MUTATION"] = "7150902998257522";
  QueryIds2["REACHOUT_TIMELOCK"] = "23983697327930364";
  QueryIds2["GROUP_UPDATE_PROPERTY"] = "9418211574894172";
  QueryIds2["COMMUNITY_SUBGROUP_SUGGESTIONS"] = "23972005349071865";
  QueryIds2["COMMUNITY_TRANSFER_OWNERSHIP"] = "29643783178598899";
  QueryIds2["COMMUNITY_SUBGROUPS"] = "9935467776504344";
  QueryIds2["COMMUNITY_SUBGROUP_COUNTS"] = "24079399904996141";
  QueryIds2["CREATE"] = "8823471724422422";
  QueryIds2["UPDATE_METADATA"] = "24250201037901610";
  QueryIds2["METADATA"] = "6563316087068696";
  QueryIds2["SUBSCRIBERS"] = "9800646650009898";
  QueryIds2["FOLLOW"] = "9926858900719341";
  QueryIds2["UNFOLLOW"] = "6392786840836363";
  QueryIds2["MUTE"] = "6274038279359549";
  QueryIds2["UNMUTE"] = "6068417879924485";
  QueryIds2["ADMIN_COUNT"] = "7130823597031706";
  QueryIds2["CHANGE_OWNER"] = "7341777602580933";
  QueryIds2["DEMOTE"] = "6551828931592903";
  QueryIds2["DELETE"] = "30062808666639665";
  QueryIds2["SUBSCRIBED"] = "6388546374527196";
  QueryIds2["ENFORCEMENTS"] = "27835373536068060";
  QueryIds2["CHANNEL_REPORTS"] = "35936238352686172";
  QueryIds2["CREATE_REPORT_APPEAL"] = "27103316329328467";
  QueryIds2["UPDATE_USER_SETTING"] = "31938993655691868";
  QueryIds2["ADMIN_CAPABILITIES"] = "9801384413216421";
  QueryIds2["ADMIN_INFO"] = "26278439461859188";
  QueryIds2["POLL_VOTERS"] = "9407762219322536";
  QueryIds2["REACTION_SENDER_LIST"] = "29575462448733991";
  QueryIds2["PIN_MESSAGES"] = "27165709459706559";
  QueryIds2["UNPIN_MESSAGES"] = "28007176042216937";
  QueryIds2["LABEL_AI_CONTENT"] = "27909718265289596";
  QueryIds2["PAID_PARTNERSHIP_LABEL"] = "26102375079404865";
  QueryIds2["CREATE_ADMIN_INVITE"] = "9387141988078609";
  QueryIds2["REVOKE_ADMIN_INVITE"] = "9656078347839416";
  QueryIds2["ACCEPT_ADMIN_INVITE"] = "9580828702035549";
  QueryIds2["RECOMMENDED"] = "25806748772361516";
  QueryIds2["SIMILAR"] = "26217043484590756";
  QueryIds2["INSIGHTS"] = "9853618868050977";
  QueryIds2["FOLLOWERS"] = "27472091235714801";
  QueryIds2["PENDING_ADMIN_INVITES"] = "28049623068067370";
  QueryIds2["QUESTION_RESPONSE_STATE"] = "24636260219323456";
  QueryIds2["DIRECTORY_LIST"] = "26125047313831973";
  QueryIds2["DIRECTORY_SEARCH"] = "26301059626252132";
  QueryIds2["DIRECTORY_CATEGORIES"] = "35266481849605779";
})(QueryIds || (QueryIds = {}));


0 && (module.exports = {
  QueryIds,
  XWAPaths
});
