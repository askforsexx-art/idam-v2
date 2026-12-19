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
var scheduled_message_exports = {};
__export(scheduled_message_exports, {
  SCHEDULED_MSG_MAX_MEDIA: () => SCHEDULED_MSG_MAX_MEDIA,
  SCHEDULED_MSG_MAX_PER_CHAT: () => SCHEDULED_MSG_MAX_PER_CHAT,
  SCHEDULED_MSG_META_TYPE: () => SCHEDULED_MSG_META_TYPE,
  SCHEDULED_MSG_RESOURCE_LIMIT_NACK_CODE: () => SCHEDULED_MSG_RESOURCE_LIMIT_NACK_CODE,
  SCHEDULED_MSG_REVEAL_KEY_BYTES: () => SCHEDULED_MSG_REVEAL_KEY_BYTES,
  SCHEDULED_MSG_REVEAL_KEY_IV_BYTES: () => SCHEDULED_MSG_REVEAL_KEY_IV_BYTES,
  SCHEDULED_MSG_REVEAL_KEY_RETENTION_DAYS: () => SCHEDULED_MSG_REVEAL_KEY_RETENTION_DAYS,
  SCHEDULED_MSG_TAG_BYTES: () => SCHEDULED_MSG_TAG_BYTES,
  SCHEDULED_MSG_WINDOW: () => SCHEDULED_MSG_WINDOW,
  buildConditionalRevealMessage: () => buildConditionalRevealMessage,
  buildScheduledMsgMetaNode: () => buildScheduledMsgMetaNode,
  buildUnscheduleProtocolMessage: () => buildUnscheduleProtocolMessage,
  decodeScheduledMessage: () => decodeScheduledMessage,
  decryptWithRevealKey: () => decryptWithRevealKey,
  encodeScheduledMessage: () => encodeScheduledMessage,
  encryptWithRevealKey: () => encryptWithRevealKey,
  generateRevealKey: () => generateRevealKey,
  generateRevealKeyId: () => generateRevealKeyId,
  isScheduledTimeValid: () => isScheduledTimeValid
});
module.exports = __toCommonJS(scheduled_message_exports);
var import_crypto = require("crypto");
var import_WAProto = require("../../WAProto/index.js");
const SCHEDULED_MSG_META_TYPE = "scheduled_message";
const SCHEDULED_MSG_MAX_PER_CHAT = 30;
const SCHEDULED_MSG_MAX_MEDIA = 1;
const SCHEDULED_MSG_RESOURCE_LIMIT_NACK_CODE = 419;
const SCHEDULED_MSG_REVEAL_KEY_BYTES = 32;
const SCHEDULED_MSG_REVEAL_KEY_IV_BYTES = 12;
const SCHEDULED_MSG_REVEAL_KEY_RETENTION_DAYS = 30;
const SCHEDULED_MSG_TAG_BYTES = 16;
const SCHEDULED_MSG_WINDOW = Object.freeze({
  chat: { minSeconds: 600, maxSeconds: 1209600 },
  newsletter: { minSeconds: 600, maxSeconds: 2592e3 }
});
const generateRevealKey = () => (0, import_crypto.randomBytes)(SCHEDULED_MSG_REVEAL_KEY_BYTES);
const generateRevealKeyId = () => (0, import_crypto.randomUUID)();
const encryptWithRevealKey = (plaintext, revealKey) => {
  const key = Buffer.from(revealKey);
  if (key.length !== SCHEDULED_MSG_REVEAL_KEY_BYTES) {
    throw new TypeError(`reveal key must be ${SCHEDULED_MSG_REVEAL_KEY_BYTES} bytes`);
  }
  const encIv = (0, import_crypto.randomBytes)(SCHEDULED_MSG_REVEAL_KEY_IV_BYTES);
  const cipher = (0, import_crypto.createCipheriv)("aes-256-gcm", key, encIv);
  const body = Buffer.concat([cipher.update(Buffer.from(plaintext)), cipher.final()]);
  return { encIv, encPayload: Buffer.concat([body, cipher.getAuthTag()]) };
};
const decryptWithRevealKey = (encPayload, encIv, revealKey) => {
  const key = Buffer.from(revealKey);
  const payload = Buffer.from(encPayload);
  if (payload.length < SCHEDULED_MSG_TAG_BYTES) {
    throw new TypeError("encrypted payload is too short to carry an auth tag");
  }
  const decipher = (0, import_crypto.createDecipheriv)("aes-256-gcm", key, Buffer.from(encIv));
  decipher.setAuthTag(payload.subarray(payload.length - SCHEDULED_MSG_TAG_BYTES));
  return Buffer.concat([
    decipher.update(payload.subarray(0, payload.length - SCHEDULED_MSG_TAG_BYTES)),
    decipher.final()
  ]);
};
const buildConditionalRevealMessage = ({ encPayload, encIv, revealKeyId }) => ({
  conditionalRevealMessage: {
    conditionalRevealMessageType: import_WAProto.proto.Message.ConditionalRevealMessage.ConditionalRevealMessageType.SCHEDULED_MESSAGE,
    encPayload: Buffer.from(encPayload),
    encIv: Buffer.from(encIv),
    revealKeyId
  }
});
const encodeScheduledMessage = (message, revealKey = generateRevealKey()) => {
  const plaintext = import_WAProto.proto.Message.encode(import_WAProto.proto.Message.fromObject(message)).finish();
  const { encIv, encPayload } = encryptWithRevealKey(plaintext, revealKey);
  const revealKeyId = generateRevealKeyId();
  return {
    revealKey,
    revealKeyId,
    encIv,
    encPayload,
    message: buildConditionalRevealMessage({ encPayload, encIv, revealKeyId })
  };
};
const decodeScheduledMessage = (conditionalRevealMessage, revealKey) => {
  const inner = conditionalRevealMessage?.conditionalRevealMessage ?? conditionalRevealMessage;
  if (!inner?.encPayload || !inner?.encIv) {
    throw new TypeError("conditionalRevealMessage is missing encPayload or encIv");
  }
  return import_WAProto.proto.Message.decode(decryptWithRevealKey(inner.encPayload, inner.encIv, revealKey));
};
const buildScheduledMsgMetaNode = ({ kind = "schedule", scheduledTimestampS, revealKeyId, revealKey }) => {
  if (!revealKeyId) {
    throw new TypeError("revealKeyId is required");
  }
  if (kind === "schedule" && !revealKey) {
    throw new TypeError("scheduling requires the reveal key");
  }
  const attrs = { type: SCHEDULED_MSG_META_TYPE };
  if (kind === "schedule") {
    if (!Number.isFinite(Number(scheduledTimestampS))) {
      throw new TypeError("scheduledTimestampS must be a unix timestamp in seconds");
    }
    attrs.st = String(Math.floor(Number(scheduledTimestampS)));
  }
  return {
    tag: "meta",
    attrs,
    content: [{
      tag: "key",
      attrs: { rkid: revealKeyId },
      content: kind === "schedule" ? Buffer.from(revealKey) : void 0
    }]
  };
};
const buildUnscheduleProtocolMessage = (key) => ({
  protocolMessage: {
    key,
    type: import_WAProto.proto.Message.ProtocolMessage.Type.MESSAGE_UNSCHEDULE
  }
});
const isScheduledTimeValid = (scheduledTimestampS, nowSeconds = Math.floor(Date.now() / 1e3), window = SCHEDULED_MSG_WINDOW.chat) => {
  const rounded = Math.floor(nowSeconds / 60) * 60;
  return scheduledTimestampS - rounded >= window.minSeconds && scheduledTimestampS - nowSeconds <= window.maxSeconds;
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SCHEDULED_MSG_MAX_MEDIA,
  SCHEDULED_MSG_MAX_PER_CHAT,
  SCHEDULED_MSG_META_TYPE,
  SCHEDULED_MSG_RESOURCE_LIMIT_NACK_CODE,
  SCHEDULED_MSG_REVEAL_KEY_BYTES,
  SCHEDULED_MSG_REVEAL_KEY_IV_BYTES,
  SCHEDULED_MSG_REVEAL_KEY_RETENTION_DAYS,
  SCHEDULED_MSG_TAG_BYTES,
  SCHEDULED_MSG_WINDOW,
  buildConditionalRevealMessage,
  buildScheduledMsgMetaNode,
  buildUnscheduleProtocolMessage,
  decodeScheduledMessage,
  decryptWithRevealKey,
  encodeScheduledMessage,
  encryptWithRevealKey,
  generateRevealKey,
  generateRevealKeyId,
  isScheduledTimeValid
});
