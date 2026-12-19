// Port dari kurosaki-baileys/lib/Socket/newsletter.js (ESM -> CJS).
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
  extendNewsletterSocket: () => extendNewsletterSocket,
  toNewsletterServerIds: () => toNewsletterServerIds,
  toNewsletterUserSettingInput: () => toNewsletterUserSettingInput
});
module.exports = __toCommonJS(stdin_exports);
var import_boom = require("@hapi/boom");
var import_crypto = require("crypto");
var import_WAProto = require("../../WAProto/index.js");
var import_Newsletter_kurosaki = require("../Types/Newsletter.kurosaki.js");
var import_decode_wa_message = require("../Utils/decode-wa-message.js");
var import_newsletter_status = require("../Utils/newsletter-status.js");
var import_messages_media = require("../Utils/messages-media.js");
var import_WABinary = require("../WABinary/index.js");
var import_mex = require("./mex.js");
const parseNewsletterCreateResponse = (response) => {
  const thread = response?.thread_metadata || response?.metadata;
  const id = response?.id || thread?.id;
  return {
    id,
    owner: void 0,
    name: thread?.name?.text || thread?.name || "",
    creation_time: parseInt(thread?.creation_time, 10) || 0,
    description: thread?.description?.text || thread?.description || "",
    invite: thread?.invite || "",
    subscribers: parseInt(thread?.subscribers_count, 10) || 0,
    verification: thread?.verification || void 0,
    picture: thread?.picture ? {
      id: thread.picture.id || "",
      directPath: thread.picture.direct_path || ""
    } : void 0,
    mute_state: response?.viewer_metadata?.mute || 0
  };
};
const parseNewsletterMetadata = (result) => {
  if (typeof result !== "object" || result === null) {
    return null;
  }
  if ("id" in result && typeof result.id === "string") {
    return result;
  }
  if ("result" in result && typeof result.result === "object" && result.result !== null && "id" in result.result) {
    return result.result;
  }
  return null;
};
const NEWSLETTER_REACTION_SETTINGS = /* @__PURE__ */ new Set(["ALL", "BASIC", "NONE", "BLOCKLIST"]);
const toNewsletterServerIds = (serverIds) => {
  const list = Array.isArray(serverIds) ? serverIds : [serverIds];
  if (!list.length) {
    throw new TypeError("a newsletter server id is required");
  }
  return list.map((id) => (0, import_newsletter_status.toNewsletterServerId)(id));
};
const toNewsletterUserSettingInput = (jid, type, muted) => {
  if (typeof jid !== "string" || !jid.endsWith("@newsletter")) {
    throw new TypeError(`${JSON.stringify(jid)} is not a newsletter jid`);
  }
  return {
    input: {
      newsletter_id: jid,
      type: type === "FOLLOWER_NOTIFICATIONS" ? "MUTE_FOLLOWER_ACTIVITY" : "MUTE_ADMIN_ACTIVITY",
      value: muted ? "ON" : "OFF"
    }
  };
};
const decodeNewsletterPlaintext = (plaintextNode) => {
  if (!plaintextNode?.content) {
    return void 0;
  }
  const buffer = typeof plaintextNode.content === "string" ? Buffer.from(plaintextNode.content, "binary") : Buffer.from(plaintextNode.content);
  return import_WAProto.proto.Message.decode(buffer).toJSON();
};
const decodeNewsletterMessageNodes = (parentNode, newsletterJid, logger) => {
  const messages = [];
  for (const child of (0, import_WABinary.getBinaryNodeChildren)(parentNode, "message")) {
    const plaintextNode = (0, import_WABinary.getBinaryNodeChild)(child, "plaintext");
    if (!plaintextNode?.content) {
      continue;
    }
    try {
      const fullMessage = import_WAProto.proto.WebMessageInfo.fromObject({
        key: {
          remoteJid: newsletterJid,
          id: child.attrs.id || child.attrs.server_id,
          fromMe: child.attrs.is_sender === "true"
        },
        message: decodeNewsletterPlaintext(plaintextNode),
        messageTimestamp: child.attrs.t ? +child.attrs.t : void 0
      }).toJSON();
      if (child.attrs.server_id) {
        fullMessage.key.server_id = child.attrs.server_id;
      }
      const meta = (0, import_decode_wa_message.extractNewsletterMessageMeta)(child);
      if (meta) {
        fullMessage.newsletterMeta = meta;
        if (meta.adminProfile?.name) {
          fullMessage.pushName = meta.adminProfile.name;
        }
      }
      messages.push(fullMessage);
    } catch (error) {
      logger?.error?.({ error }, "Failed to decode newsletter message");
    }
  }
  return messages;
};
const extendNewsletterSocket = (sock, config) => {
  const { query, generateMessageTag } = sock;
  const executeWMexQuery = (variables, queryId, dataPath, opName) => {
    return (0, import_mex.executeWMexQuery)(
      variables,
      queryId,
      dataPath,
      query,
      generateMessageTag,
      opName
    );
  };
  const newsletterUpdate = async (jid, updates) => {
    const variables = {
      newsletter_id: jid,
      updates: {
        settings: null,
        ...updates
      }
    };
    return executeWMexQuery(
      variables,
      import_Newsletter_kurosaki.QueryIds.UPDATE_METADATA,
      "xwa2_newsletter_update"
    );
  };
  const fetchMyAddOns = async (options, type) => {
    const attrs = { limit: String(options.limit ?? 100) };
    if (type) {
      attrs.type = type;
    }
    if (options.jid) {
      attrs.jid = options.jid;
    }
    const result = await query({
      tag: "iq",
      attrs: { id: generateMessageTag(), type: "get", xmlns: "newsletter", to: import_WABinary.S_WHATSAPP_NET },
      content: [{ tag: "my_addons", attrs, content: void 0 }]
    });
    const addOns = (0, import_WABinary.getBinaryNodeChild)(result, "my_addons");
    if (!addOns) {
      return [];
    }
    return (0, import_WABinary.getBinaryNodeChildren)(addOns, "messages").map((group) => ({
      jid: group.attrs?.jid,
      messages: (0, import_WABinary.getBinaryNodeChildren)(group, "message").map((entry) => {
        const reaction = (0, import_WABinary.getBinaryNodeChild)(entry, "reaction");
        const votes = (0, import_WABinary.getBinaryNodeChild)(entry, "votes");
        return {
          serverId: entry.attrs?.server_id ? Number(entry.attrs.server_id) : void 0,
          reaction: reaction ? { code: reaction.attrs?.code, t: reaction.attrs?.t ? Number(reaction.attrs.t) : void 0 } : void 0,
          pollVote: votes ? {
            t: votes.attrs?.t ? Number(votes.attrs.t) : void 0,
            hashes: (0, import_WABinary.getBinaryNodeChildren)(votes, "vote").map((vote) => Buffer.from(vote.content ?? []).toString("hex"))
          } : void 0
        };
      })
    }));
  };
  const newsletterUserSetting = async (jid, type, muted) => {
    const response = await executeWMexQuery(toNewsletterUserSettingInput(jid, type, muted), import_Newsletter_kurosaki.QueryIds.UPDATE_USER_SETTING, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_update_user_setting);
    return {
      id: response?.id ?? jid,
      state: response?.state?.type
    };
  };
  return {
    ...sock,
    executeWMexQuery,
    newsletterFetchAllSubscribe: async () => {
      return executeWMexQuery(
        {},
        "6388546374527196",
        "xwa2_newsletter_subscribed"
      );
    },
    newsletterMultipleFollow: async (jids) => {
      const jidArray = jids.split(/\s+/);
      for (const id of jidArray) {
        await executeWMexQuery(
          { newsletter_id: id },
          import_Newsletter_kurosaki.QueryIds.FOLLOW,
          import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_follow
        );
        await new Promise((resolve) => setTimeout(resolve, 550));
      }
    },
    newsletterAction: async (jid, type) => {
      await executeWMexQuery(
        { newsletter_id: jid },
        type.toUpperCase(),
        `xwa2_newsletter_${type.toLowerCase()}`
      );
    },
    cekIDSaluran: async (url) => {
      let channelId;
      if (url.includes("whatsapp.com/channel/")) {
        channelId = url.split("whatsapp.com/channel/")[1].split("/")[0];
      } else if (url.includes("wa.me/channel/")) {
        channelId = url.split("wa.me/channel/")[1].split("/")[0];
      } else {
        channelId = url;
      }
      const result = await executeWMexQuery(
        {
          input: {
            key: channelId,
            type: "INVITE",
            view_role: "GUEST"
          },
          fetch_viewer_metadata: true,
          fetch_full_image: true,
          fetch_creation_time: true
        },
        import_Newsletter_kurosaki.QueryIds.METADATA,
        import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_metadata
      );
      const metadataPath = result;
      return {
        id: metadataPath?.id,
        state: metadataPath?.state?.type,
        creation_time: +metadataPath?.thread_metadata?.creation_time || 0,
        name: metadataPath?.thread_metadata?.name?.text,
        description: metadataPath?.thread_metadata?.description?.text,
        invite: metadataPath?.thread_metadata?.invite,
        picture: (0, import_messages_media.getUrlFromDirectPath)(
          metadataPath?.thread_metadata?.picture?.direct_path || ""
        ),
        preview: (0, import_messages_media.getUrlFromDirectPath)(
          metadataPath?.thread_metadata?.preview?.direct_path || ""
        ),
        subscribers: +metadataPath?.thread_metadata?.subscribers_count || 0,
        verification: metadataPath?.thread_metadata?.verification,
        viewer_metadata: metadataPath?.viewer_metadata
      };
    },
    newsletterCreate: async (name, description) => {
      const variables = {
        input: {
          name,
          description: description ?? null
        }
      };
      const rawResponse = await executeWMexQuery(
        variables,
        import_Newsletter_kurosaki.QueryIds.CREATE,
        import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_create
      );
      return parseNewsletterCreateResponse(rawResponse);
    },
    newsletterUpdate,
    newsletterSubscribers: async (jid) => {
      return executeWMexQuery(
        { newsletter_id: jid },
        import_Newsletter_kurosaki.QueryIds.SUBSCRIBERS,
        import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_subscribers
      );
    },
    newsletterMetadata: async (type, key, options = {}) => {
      const variables = {
        fetch_creation_time: options.fetchCreationTime ?? true,
        fetch_full_image: options.fetchFullImage ?? true,
        fetch_viewer_metadata: options.fetchViewerMetadata ?? true,
        ...options.fetchPinnedMessages !== void 0 ? { fetch_pinned_messages: options.fetchPinnedMessages } : {},
        ...options.fetchStatusMetadata !== void 0 ? { fetch_status_metadata: options.fetchStatusMetadata } : {},
        ...options.fetchWamoSub !== void 0 ? { fetch_wamo_sub: options.fetchWamoSub } : {},
        input: {
          key,
          type: String(type).toUpperCase(),
          ...options.viewRole ? { view_role: options.viewRole } : {}
        }
      };
      const result = await executeWMexQuery(
        variables,
        import_Newsletter_kurosaki.QueryIds.METADATA,
        import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_metadata
      );
      return parseNewsletterMetadata(result);
    },
    newsletterFollow: (jid) => {
      return executeWMexQuery(
        { newsletter_id: jid },
        import_Newsletter_kurosaki.QueryIds.FOLLOW,
        import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_follow
      );
    },
    newsletterUnfollow: (jid) => {
      return executeWMexQuery(
        { newsletter_id: jid },
        import_Newsletter_kurosaki.QueryIds.UNFOLLOW,
        import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_unfollow
      );
    },
    newsletterMute: (jid) => {
      return executeWMexQuery(
        { newsletter_id: jid },
        import_Newsletter_kurosaki.QueryIds.MUTE,
        import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_mute_v2
      );
    },
    newsletterUnmute: (jid) => {
      return executeWMexQuery(
        { newsletter_id: jid },
        import_Newsletter_kurosaki.QueryIds.UNMUTE,
        import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_unmute_v2
      );
    },
    newsletterUpdateName: async (jid, name) => {
      return await newsletterUpdate(jid, { name });
    },
    newsletterUpdateDescription: async (jid, description) => {
      return await newsletterUpdate(jid, { description });
    },
    newsletterUpdatePicture: async (jid, content) => {
      const { img } = await (0, import_messages_media.generateProfilePicture)(content);
      return await newsletterUpdate(jid, { picture: img.toString("base64") });
    },
    newsletterRemovePicture: async (jid) => {
      return await newsletterUpdate(jid, { picture: "" });
    },
    newsletterReactMessage: async (jid, serverId, reaction) => {
      await query({
        tag: "message",
        attrs: {
          to: jid,
          ...reaction ? {} : { edit: "7" },
          type: "reaction",
          server_id: serverId,
          id: generateMessageTag()
        },
        content: [
          {
            tag: "reaction",
            attrs: reaction ? { code: reaction } : {}
          }
        ]
      });
    },
    newsletterFetchMessages: async (jid, count, since, after) => {
      const messageUpdateAttrs = {
        count: count.toString()
      };
      if (typeof since === "number") {
        messageUpdateAttrs.since = since.toString();
      }
      if (after) {
        messageUpdateAttrs.after = after.toString();
      }
      const result = await query({
        tag: "iq",
        attrs: {
          id: generateMessageTag(),
          type: "get",
          xmlns: "newsletter",
          to: jid
        },
        content: [
          {
            tag: "message_updates",
            attrs: messageUpdateAttrs
          }
        ]
      });
      return result;
    },
    subscribeNewsletterUpdates: async (jid) => {
      const result = await query({
        tag: "iq",
        attrs: {
          id: generateMessageTag(),
          type: "set",
          xmlns: "newsletter",
          to: jid
        },
        content: [{ tag: "live_updates", attrs: {}, content: [] }]
      });
      const liveUpdatesNode = (0, import_WABinary.getBinaryNodeChild)(result, "live_updates");
      const duration = liveUpdatesNode?.attrs?.duration;
      return duration ? { duration } : null;
    },
    newsletterAdminCount: async (jid) => {
      const response = await executeWMexQuery(
        { newsletter_id: jid },
        import_Newsletter_kurosaki.QueryIds.ADMIN_COUNT,
        import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_admin_count
      );
      return response.admin_count;
    },
    newsletterChangeOwner: async (jid, newOwnerJid) => {
      await executeWMexQuery(
        { newsletter_id: jid, user_id: newOwnerJid },
        import_Newsletter_kurosaki.QueryIds.CHANGE_OWNER,
        import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_change_owner
      );
    },
    newsletterDemote: async (jid, userJid) => {
      await executeWMexQuery(
        { newsletter_id: jid, user_id: userJid },
        import_Newsletter_kurosaki.QueryIds.DEMOTE,
        import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_demote
      );
    },
    newsletterDelete: async (jid) => {
      await executeWMexQuery(
        { newsletter_id: jid },
        import_Newsletter_kurosaki.QueryIds.DELETE,
        import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_delete_v2
      );
    },
    // ===== Diport dari elaina-baileys (Channel/Newsletter lengkap) =====
    newsletterSubscribed: async (options = {}) => {
      return executeWMexQuery({
        fetch_status_metadata: options.fetchStatusMetadata === true,
        fetch_wamo_sub: options.fetchWamoSub === true
      }, import_Newsletter_kurosaki.QueryIds.SUBSCRIBED, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_subscribed);
    },
    newsletterUpdateUserSetting: (jid, type, value) => newsletterUserSetting(jid, type, value),
    newsletterUpdateReactions: async (jid, setting) => {
      const value = String(setting ?? "").toUpperCase();
      if (!NEWSLETTER_REACTION_SETTINGS.has(value)) {
        throw new import_boom.Boom(`reaction setting must be one of ${[...NEWSLETTER_REACTION_SETTINGS].join(", ")}`, { statusCode: 400, data: { setting } });
      }
      return await newsletterUpdate(jid, { settings: { reaction_codes: { value } } });
    },
    newsletterFetchChannelMessages: async (type, key, count = 20, after, before) => {
      const messagesAttrs = {
        count: count.toString(),
        type,
        [type === "jid" ? "jid" : "key"]: key
      };
      if (after) {
        messagesAttrs.after = after.toString();
      }
      if (before) {
        messagesAttrs.before = before.toString();
      }
      const result = await query({
        tag: "iq",
        attrs: {
          id: generateMessageTag(),
          type: "get",
          xmlns: "newsletter",
          to: import_WABinary.S_WHATSAPP_NET
        },
        content: [
          {
            tag: "messages",
            attrs: messagesAttrs
          }
        ]
      });
      const messagesNode = (0, import_WABinary.getBinaryNodeChild)(result, "messages");
      if (!messagesNode) {
        return [];
      }
      const newsletterJid = messagesNode.attrs.jid || (type === "jid" ? key : void 0);
      return decodeNewsletterMessageNodes(messagesNode, newsletterJid, config.logger);
    },
    newsletterFetchMessageUpdates: async (jid, options = {}) => {
      const { count = 20, since, before, after } = options;
      const attrs = { count: String(count) };
      if (since !== void 0) {
        attrs.since = String(since);
      }
      if (before !== void 0) {
        attrs.before = String(before);
      } else if (after !== void 0) {
        attrs.after = String(after);
      }
      const result = await query({
        tag: "iq",
        attrs: { id: generateMessageTag(), type: "get", xmlns: "newsletter", to: jid },
        content: [{ tag: "message_updates", attrs, content: void 0 }]
      });
      const updates = (0, import_WABinary.getBinaryNodeChild)(result, "message_updates");
      const messages = updates && (0, import_WABinary.getBinaryNodeChild)(updates, "messages");
      return {
        jid: messages?.attrs?.jid ?? jid,
        messages: messages ? decodeNewsletterMessageNodes(messages, messages.attrs?.jid ?? jid, config.logger) : []
      };
    },
    newsletterQuestionResponses: async (jid, serverId, options = {}) => {
      const { count = 20, before, filter, searchText } = options;
      const attrs = { server_id: String(serverId), count: String(count) };
      if (before !== void 0) {
        attrs.before = String(before);
      }
      const content = [];
      if (filter) {
        content.push({ tag: "filters", attrs: {}, content: [{ tag: filter, attrs: {}, content: void 0 }] });
      }
      if (searchText) {
        content.push({ tag: "search", attrs: { text: searchText }, content: void 0 });
      }
      const result = await query({
        tag: "iq",
        attrs: { id: generateMessageTag(), type: "get", xmlns: "newsletter", to: jid },
        content: [{ tag: "question_responses", attrs, content: content.length ? content : void 0 }]
      });
      const responses = (0, import_WABinary.getBinaryNodeChild)(result, "question_responses");
      if (!responses) {
        return { jid, serverId: Number(serverId), responses: [] };
      }
      return {
        jid: result.attrs?.from ?? jid,
        serverId: responses.attrs?.server_id ? Number(responses.attrs.server_id) : Number(serverId),
        responses: (0, import_WABinary.getBinaryNodeChildren)(responses, "question_response").map((entry) => {
          const messageNode = (0, import_WABinary.getBinaryNodeChild)(entry, "message");
          const sender = (0, import_WABinary.getBinaryNodeChild)(entry, "sender");
          const picture = sender && (0, import_WABinary.getBinaryNodeChild)(sender, "picture");
          const flags = (0, import_WABinary.getBinaryNodeChild)(entry, "flags");
          const plaintext = messageNode && (0, import_WABinary.getBinaryNodeChild)(messageNode, "plaintext");
          return {
            id: messageNode?.attrs?.id,
            t: messageNode?.attrs?.t ? Number(messageNode.attrs.t) : void 0,
            isSender: messageNode?.attrs?.is_sender === "true",
            responseServerId: messageNode?.attrs?.response_server_id,
            sender: {
              lid: sender?.attrs?.lid,
              notifyName: sender?.attrs?.notify_name,
              pictureDirectPath: picture?.attrs?.direct_path
            },
            replied: flags ? !!(0, import_WABinary.getBinaryNodeChild)(flags, "replied") : false,
            starred: flags ? !!(0, import_WABinary.getBinaryNodeChild)(flags, "starred") : false,
            message: decodeNewsletterPlaintext(plaintext)
          };
        })
      };
    },
    newsletterMyAddOns: async (options = {}) => {
      return fetchMyAddOns(options, void 0);
    },
    newsletterStatusMyAddOns: async (options = {}) => {
      return fetchMyAddOns(options, "status");
    },
    newsletterAdminCapabilities: async (jid) => {
      const response = await executeWMexQuery({ newsletter_id: jid }, import_Newsletter_kurosaki.QueryIds.ADMIN_CAPABILITIES, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_admin_capabilities);
      return response?.capabilities ?? [];
    },
    newsletterEnforcements: async (jid, locale = "en_US") => {
      const response = await executeWMexQuery({ newsletter_id: jid, locale }, import_Newsletter_kurosaki.QueryIds.ENFORCEMENTS, import_Newsletter_kurosaki.XWAPaths.xwa2_channel_enforcements);
      const mapBase = (entry) => ({
        enforcementId: entry?.enforcement_id,
        createdAt: entry?.enforcement_creation_time ? Number(entry.enforcement_creation_time) : void 0,
        violationCategory: entry?.enforcement_violation_category,
        source: entry?.enforcement_source,
        appealState: entry?.appeal_state,
        appealCreatedAt: entry?.appeal_creation_time ? Number(entry.appeal_creation_time) : void 0,
        appealReasonOptions: (entry?.appeal_reason_options ?? []).map((option) => ({
          reason: option?.reason,
          label: option?.label
        })),
        appealFormUrl: entry?.enforcement_extra_data?.ip_violation_report_data?.appeal_form_url,
        policy: entry?.enforcement_policy_information ? {
          headline: entry.enforcement_policy_information.headline,
          subtitle: entry.enforcement_policy_information.subtitle,
          overview: entry.enforcement_policy_information.overview,
          explanation: entry.enforcement_policy_information.explanation,
          adminDisclaimer: entry.enforcement_policy_information.admin_disclaimer
        } : void 0
      });
      const nested = (list) => (list ?? []).map((entry) => mapBase(entry?.base_enforcement_data ?? entry));
      return {
        adminProfiles: (response?.admin_profiles ?? []).map(mapBase),
        profilePictureDeletions: (response?.profile_picture_deletions ?? []).map(mapBase),
        suspensions: (response?.suspensions ?? []).map(mapBase),
        violatingMessages: nested(response?.violating_messages),
        geoSuspensions: nested(response?.geosuspensions)
      };
    },
    newsletterReports: async (locale = "en_US") => {
      const response = await executeWMexQuery({ locale }, import_Newsletter_kurosaki.QueryIds.CHANNEL_REPORTS, import_Newsletter_kurosaki.XWAPaths.xwa2_channels_reports);
      return response?.channels_reports ?? [];
    },
    newsletterAppealReport: async (reportId, reason) => {
      return executeWMexQuery({ report_id: String(reportId), reason }, import_Newsletter_kurosaki.QueryIds.CREATE_REPORT_APPEAL, import_Newsletter_kurosaki.XWAPaths.xwa2_create_channel_report_appeal_v2);
    },
    newsletterCanPostStatus: async (jid) => {
      const capabilities = await executeWMexQuery({ newsletter_id: jid }, import_Newsletter_kurosaki.QueryIds.ADMIN_CAPABILITIES, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_admin_capabilities);
      const list = capabilities?.capabilities ?? [];
      return {
        canPost: list.includes("CHANNEL_STATUS_PRODUCER"),
        canPostMusic: list.includes("CHANNEL_STATUS_MUSIC"),
        capabilities: list
      };
    },
    newsletterAdminInfo: async (jid) => {
      const response = await executeWMexQuery({ newsletter_id: jid }, import_Newsletter_kurosaki.QueryIds.ADMIN_INFO, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_admin_info);
      return {
        id: response?.id ?? jid,
        adminCount: response?.admin_count ?? 0,
        adminProfile: response?.admin_profile ? {
          id: response.admin_profile.id,
          name: response.admin_profile.name,
          picture: response.admin_profile.picture ? {
            id: response.admin_profile.picture.id,
            directPath: response.admin_profile.picture.direct_path
          } : void 0
        } : void 0,
        adminProfilesEnabled: response?.admin_settings?.admin_profiles_enabled ?? false
      };
    },
    newsletterPollVoters: async (jid, serverId, options = {}) => {
      return executeWMexQuery({
        input: {
          newsletter_id: jid,
          server_id: String(serverId),
          limit: options.limit ?? 100,
          vote_hash: options.voteHash
        }
      }, import_Newsletter_kurosaki.QueryIds.POLL_VOTERS, import_Newsletter_kurosaki.XWAPaths.voter_list);
    },
    newsletterReactionSenders: async (jid, serverId) => {
      return executeWMexQuery({
        input: {
          id: jid,
          server_id: String(serverId)
        }
      }, import_Newsletter_kurosaki.QueryIds.REACTION_SENDER_LIST, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletters_reaction_sender_list);
    },
    newsletterPinMessages: async (jid, serverIds) => {
      const messageIds = toNewsletterServerIds(serverIds);
      return executeWMexQuery({ newsletter_id: jid, input: { message_ids: messageIds } }, import_Newsletter_kurosaki.QueryIds.PIN_MESSAGES, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_pin_messages);
    },
    newsletterUnpinMessages: async (jid, serverIds) => {
      const messageIds = toNewsletterServerIds(serverIds);
      return executeWMexQuery({ newsletter_id: jid, input: { message_ids: messageIds } }, import_Newsletter_kurosaki.QueryIds.UNPIN_MESSAGES, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_unpin_messages);
    },
    newsletterLabelAiContent: async (jid, serverId, messageType = "MESSAGE") => {
      return executeWMexQuery({
        newsletter_id: jid,
        server_id: String(serverId),
        message_type: messageType
      }, import_Newsletter_kurosaki.QueryIds.LABEL_AI_CONTENT, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_label_ai_content);
    },
    newsletterLabelPaidPartnership: async (jid, serverId, messageType = "MESSAGE") => {
      return executeWMexQuery({
        newsletter_id: jid,
        server_id: String(serverId),
        message_type: messageType
      }, import_Newsletter_kurosaki.QueryIds.PAID_PARTNERSHIP_LABEL, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_label_paid_partnership);
    },
    newsletterCreateAdminInvite: async (jid, userJid) => {
      return executeWMexQuery({ newsletter_id: jid, user_id: userJid }, import_Newsletter_kurosaki.QueryIds.CREATE_ADMIN_INVITE, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_admin_invite_create);
    },
    newsletterRevokeAdminInvite: async (jid, userJid) => {
      return executeWMexQuery({ newsletter_id: jid, user_id: userJid }, import_Newsletter_kurosaki.QueryIds.REVOKE_ADMIN_INVITE, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_admin_invite_revoke);
    },
    newsletterAcceptAdminInvite: async (jid) => {
      return executeWMexQuery({ newsletter_id: jid }, import_Newsletter_kurosaki.QueryIds.ACCEPT_ADMIN_INVITE, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_admin_invite_accept);
    },
    newsletterDirectoryList: async (options = {}) => {
      return executeWMexQuery({
        fetch_status_metadata: options.fetchStatusMetadata ?? false,
        input: {
          view: options.view ?? "RECOMMENDED",
          filters: {
            country_codes: options.countryCodes ?? [],
            categories: options.categories ?? []
          },
          limit: options.limit ?? 20,
          start_cursor: options.cursorToken
        }
      }, import_Newsletter_kurosaki.QueryIds.DIRECTORY_LIST, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletters_directory_list);
    },
    newsletterDirectorySearch: async (searchText, options = {}) => {
      return executeWMexQuery({
        fetch_status_metadata: options.fetchStatusMetadata ?? false,
        input: {
          search_text: searchText,
          categories: options.categories ?? [],
          limit: options.limit ?? 20,
          start_cursor: options.cursorToken
        }
      }, import_Newsletter_kurosaki.QueryIds.DIRECTORY_SEARCH, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletters_directory_search);
    },
    newsletterDirectoryCategories: async (options = {}) => {
      return executeWMexQuery({
        fetch_status_metadata: options.fetchStatusMetadata ?? false,
        input: {
          categories: options.categories ?? [],
          country_code: options.countryCode || void 0,
          per_category_limit: options.perCategoryLimit ?? 10
        }
      }, import_Newsletter_kurosaki.QueryIds.DIRECTORY_CATEGORIES, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletters_directory_category_preview);
    },
    newsletterSendPollVote: async (jid, parentServerId, options) => {
      const names = Array.isArray(options) ? options : [options];
      const votes = names.map((name) => ({
        tag: "vote",
        attrs: {},
        content: (0, import_crypto.createHash)("sha256").update(String(name), "utf-8").digest()
      }));
      const messageId = generateMessageTag();
      await query({
        tag: "message",
        attrs: {
          to: jid,
          id: messageId,
          type: "poll",
          server_id: String(parentServerId)
        },
        content: [
          { tag: "meta", attrs: { polltype: "vote" } },
          { tag: "votes", attrs: {}, content: votes }
        ]
      });
      return { id: messageId };
    },
    newsletterInsights: async (jid, options = {}) => {
      return executeWMexQuery({
        input: {
          newsletter_id: jid,
          metrics: options.metrics ?? ["NET_FOLLOWS", "UNFOLLOWS"]
        }
      }, import_Newsletter_kurosaki.QueryIds.INSIGHTS, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_admin_insights);
    },
    newsletterFollowers: async (jid, options = {}) => {
      return executeWMexQuery({
        input: {
          newsletter_id: jid,
          count: options.count ?? 100
        }
      }, import_Newsletter_kurosaki.QueryIds.FOLLOWERS, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_followers);
    },
    newsletterPendingAdminInvites: async (jid) => {
      const response = await executeWMexQuery({ newsletter_id: jid }, import_Newsletter_kurosaki.QueryIds.PENDING_ADMIN_INVITES, import_Newsletter_kurosaki.XWAPaths.pending_admin_invites);
      return (response?.pending_admin_invites ?? []).map((invite) => ({
        id: invite?.user?.id,
        phoneNumber: invite?.user?.pn
      }));
    },
    newsletterQuestionResponseState: async (jid, serverId, responseServerId, state) => {
      return executeWMexQuery({
        newsletter_id: jid,
        server_id: String(serverId),
        response_server_id: String(responseServerId),
        state
      }, import_Newsletter_kurosaki.QueryIds.QUESTION_RESPONSE_STATE, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletter_question_response_state_update);
    },
    newsletterRecommended: async (options = {}) => {
      return executeWMexQuery({
        fetch_status_metadata: options.fetchStatusMetadata ?? false,
        input: {
          limit: options.limit ?? 20,
          country_codes: options.countryCodes ?? []
        }
      }, import_Newsletter_kurosaki.QueryIds.RECOMMENDED, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletters_recommended);
    },
    newsletterSimilar: async (jid, options = {}) => {
      return executeWMexQuery({
        fetch_status_metadata: options.fetchStatusMetadata ?? false,
        input: {
          newsletter_id: jid,
          limit: options.limit ?? 20,
          country_codes: options.countryCodes ?? []
        }
      }, import_Newsletter_kurosaki.QueryIds.SIMILAR, import_Newsletter_kurosaki.XWAPaths.xwa2_newsletters_similar);
    }
  };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  extendNewsletterSocket,
  toNewsletterServerIds,
  toNewsletterUserSettingInput
});
