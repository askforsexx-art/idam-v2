var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var history_stream_exports = {};
__export(history_stream_exports, {
  HistorySyncType: () => SYNC_TYPES,
  streamHistorySync: () => streamHistorySync
});
module.exports = __toCommonJS(history_stream_exports);
var import_zlib = require("zlib");
var import_WAProto = require("../../WAProto/index.js");
var import_messages_media = require("./messages-media.js");
var import_proto_stream = require("./proto-stream/proto-stream.js");
const HISTORY_FIELDS = { SYNC_TYPE: 1, CONVERSATIONS: 2 };
const CONVERSATION_MESSAGES = 2;
const MAX_RECORD_BYTES = 64 * 1024 * 1024;
const FIELD_KINDS = /* @__PURE__ */ new Map([
  [3, ["statusV3Messages", import_WAProto.proto.HistorySyncMsg]],
  [5, ["chunkOrder", null]],
  [6, ["progress", null]],
  [7, ["pushnames", import_WAProto.proto.Pushname]],
  [8, ["globalSettings", null]],
  [9, ["threadIdUserSecret", null]],
  [10, ["threadDsTimeframeOffset", null]],
  [11, ["recentStickers", null]],
  [12, ["pastParticipants", null]],
  [13, ["callLogRecords", null]],
  [14, ["aiWaitListState", null]],
  [15, ["phoneNumberToLidMappings", import_WAProto.proto.PhoneNumberToLIDMapping]],
  [16, ["companionMetaNonce", null]],
  [17, ["shareableChatIdentifierEncryptionKey", null]],
  [18, ["accounts", null]],
  [19, ["nctSalt", null]],
  [20, ["inlineContacts", import_WAProto.proto.InlineContact ?? null]],
  [21, ["inlineContactsProvided", null]]
]);
const concat = (parts) => Buffer.concat(parts.map((p) => Buffer.from(p)));
const SYNC_TYPES = import_WAProto.proto.HistorySync.HistorySyncType;
const streamHistorySync = async (msg, options, sink, logger) => {
  const chunk = { id: msg.peerDataRequestSessionId || msg.directPath || msg.fileSha256?.toString?.("hex"), syncType: msg.syncType };
  const summary = { ...chunk, conversations: 0, messages: 0, pushnames: 0, inlineContacts: 0, chunkOrder: void 0, progress: void 0 };
  try {
    let source;
    if (msg.initialHistBootstrapInlinePayload) {
      const { Readable } = await import("stream");
      source = Readable.from([Buffer.from(msg.initialHistBootstrapInlinePayload)]).pipe((0, import_zlib.createInflate)());
    } else {
      const raw = await (0, import_messages_media.downloadContentFromMessage)(msg, "md-msg-hist", { options });
      source = raw.pipe ? raw.pipe((0, import_zlib.createInflate)()) : raw;
      raw.on?.("error", (err) => source.destroy(err));
    }
    let header = null;
    let jid = null;
    const deliver = (kind, value) => sink.item({ kind, value }, chunk);
    const onEvent = (event) => {
      if (event.kind === import_proto_stream.PROTO_STREAM_EVENT_KINDS.ENTER) {
        header = [];
        jid = null;
        summary.conversations += 1;
        return void 0;
      }
      if (event.kind === import_proto_stream.PROTO_STREAM_EVENT_KINDS.LEAVE) {
        const parts = header;
        header = null;
        if (!parts)
          return void 0;
        const conversation = import_WAProto.proto.Conversation.decode(concat(parts));
        return deliver("conversations", conversation);
      }
      if (event.depth === 1) {
        if (event.fieldNumber === CONVERSATION_MESSAGES && event.wireType === 2) {
          summary.messages += 1;
          return deliver("conversations.messages", { conversationId: jid, message: import_WAProto.proto.HistorySyncMsg.decode(event.value.slice()) });
        }
        if (event.fieldNumber === 1 && event.wireType === 2)
          jid = Buffer.from(event.value).toString("utf8");
        if (header)
          header.push(event.raw.slice());
        return void 0;
      }
      if (event.fieldNumber === HISTORY_FIELDS.SYNC_TYPE || event.fieldNumber === HISTORY_FIELDS.CONVERSATIONS)
        return void 0;
      const entry = FIELD_KINDS.get(event.fieldNumber);
      if (!entry)
        return void 0;
      const [kind, type] = entry;
      if (kind === "chunkOrder")
        summary.chunkOrder = event.varintValue;
      if (kind === "progress")
        summary.progress = event.varintValue;
      if (kind === "pushnames")
        summary.pushnames += 1;
      if (kind === "inlineContacts")
        summary.inlineContacts += 1;
      if (event.wireType === 0)
        return deliver(kind, event.varintValue);
      const bytes = event.value.slice();
      return deliver(kind, type ? type.decode(bytes) : bytes);
    };
    await (0, import_proto_stream.streamProtoFields)(source, onEvent, {
      shouldDescend: (field, depth) => depth === 0 && field === HISTORY_FIELDS.CONVERSATIONS,
      maxFieldBytes: MAX_RECORD_BYTES
    });
    await sink.commit?.(summary);
    logger?.debug({ ...summary }, "history sync streamed to sink");
    return summary;
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    try {
      await sink.abort?.(chunk, err);
    } catch (abortErr) {
      logger?.warn({ err: abortErr }, "history sink abort failed");
    }
    throw err;
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  HistorySyncType,
  streamHistorySync
});
