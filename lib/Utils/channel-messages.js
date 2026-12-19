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
var channel_messages_exports = {};
__export(channel_messages_exports, {
  makeNewsletterAdminInviteMessage: () => makeNewsletterAdminInviteMessage,
  makeNewsletterFollowerInviteMessage: () => makeNewsletterFollowerInviteMessage,
  makeQuestionMessage: () => makeQuestionMessage,
  makeQuestionReplyMessage: () => makeQuestionReplyMessage,
  makeQuestionResponseMessage: () => makeQuestionResponseMessage,
  prepareChannelMessageContent: () => prepareChannelMessageContent
});
module.exports = __toCommonJS(channel_messages_exports);
var import_WAProto = require("../../WAProto/index.js");
const requireObject = (value, name) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError(`${name} must be an object`);
  }
  return value;
};
const requireKey = (value, name = "key") => {
  requireObject(value, name);
  if (!value.id) {
    throw new TypeError(`${name}.id is required`);
  }
  return value;
};
const makeQuestionMessage = (input) => {
  const data = requireObject(input, "question");
  if (typeof data.text !== "string" || !data.text.length) {
    throw new TypeError("question.text is required");
  }
  return {
    questionMessage: import_WAProto.proto.Message.FutureProofMessage.create({
      message: {
        extendedTextMessage: import_WAProto.proto.Message.ExtendedTextMessage.create({
          text: data.text,
          contextInfo: { ...data.contextInfo || {}, isQuestion: true }
        })
      }
    })
  };
};
const makeQuestionResponseMessage = (input) => {
  const data = requireObject(input, "questionResponse");
  requireKey(data.key, "questionResponse.key");
  return {
    questionResponseMessage: import_WAProto.proto.Message.QuestionResponseMessage.create({
      key: data.key,
      text: data.text ?? ""
    })
  };
};
const makeQuestionReplyMessage = (input) => {
  const data = requireObject(input, "questionReply");
  if (typeof data.text !== "string" || !data.text.length) {
    throw new TypeError("questionReply.text is required");
  }
  if (data.serverQuestionId === void 0 || data.serverQuestionId === null) {
    throw new TypeError("questionReply.serverQuestionId is required");
  }
  const quoted = { serverQuestionId: Number(data.serverQuestionId) };
  if (data.quotedQuestion) quoted.quotedQuestion = data.quotedQuestion;
  if (data.quotedResponse) quoted.quotedResponse = data.quotedResponse;
  return {
    questionReplyMessage: import_WAProto.proto.Message.FutureProofMessage.create({
      message: {
        extendedTextMessage: import_WAProto.proto.Message.ExtendedTextMessage.create({
          text: data.text,
          contextInfo: {
            ...data.contextInfo || {},
            questionReplyQuotedMessage: quoted
          }
        })
      }
    })
  };
};
const makeNewsletterAdminInviteMessage = (input) => {
  const data = requireObject(input, "newsletterAdminInvite");
  if (!data.newsletterJid) {
    throw new TypeError("newsletterAdminInvite.newsletterJid is required");
  }
  return {
    newsletterAdminInviteMessage: import_WAProto.proto.Message.NewsletterAdminInviteMessage.create({
      newsletterJid: data.newsletterJid,
      newsletterName: data.newsletterName,
      jpegThumbnail: data.jpegThumbnail,
      caption: data.caption,
      inviteExpiration: data.inviteExpiration,
      contextInfo: data.contextInfo
    })
  };
};
const makeNewsletterFollowerInviteMessage = (input) => {
  const data = requireObject(input, "newsletterFollowerInvite");
  if (!data.newsletterJid) {
    throw new TypeError("newsletterFollowerInvite.newsletterJid is required");
  }
  return {
    newsletterFollowerInviteMessageV2: import_WAProto.proto.Message.NewsletterFollowerInviteMessage.create({
      newsletterJid: data.newsletterJid,
      newsletterName: data.newsletterName,
      jpegThumbnail: data.jpegThumbnail,
      caption: data.caption,
      contextInfo: data.contextInfo
    })
  };
};
const channelBuilders = [
  ["question", makeQuestionMessage],
  ["questionReply", makeQuestionReplyMessage],
  ["questionResponse", makeQuestionResponseMessage],
  ["newsletterAdminInvite", makeNewsletterAdminInviteMessage],
  ["newsletterFollowerInvite", makeNewsletterFollowerInviteMessage]
];
const prepareChannelMessageContent = (content) => {
  if (!content || typeof content !== "object" || Array.isArray(content)) {
    return content;
  }
  for (const [key, builder] of channelBuilders) {
    if (content[key] !== void 0 && content[key] !== null) {
      return { rawMessage: builder(content[key]) };
    }
  }
  return content;
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  makeNewsletterAdminInviteMessage,
  makeNewsletterFollowerInviteMessage,
  makeQuestionMessage,
  makeQuestionReplyMessage,
  makeQuestionResponseMessage,
  prepareChannelMessageContent
});
