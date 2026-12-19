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
var extras_exports = {};
__export(extras_exports, {
  AI_RICH_NESTED_UNIFIED_RESPONSE_TYPENAME: () => AI_RICH_NESTED_UNIFIED_RESPONSE_TYPENAME,
  AI_RICH_RESPONSE_KEYS: () => AI_RICH_RESPONSE_KEYS,
  AI_RICH_UNIFIED_RESPONSE_TYPENAME_APP: () => AI_RICH_UNIFIED_RESPONSE_TYPENAME_APP,
  EMBEDDED_SCREEN_CONTEXTUAL_TYPENAME: () => EMBEDDED_SCREEN_CONTEXTUAL_TYPENAME,
  EMBEDDED_SCREEN_PRESENTATION: () => EMBEDDED_SCREEN_PRESENTATION,
  EMBEDDED_SCREEN_SINGLE_TYPENAME: () => EMBEDDED_SCREEN_SINGLE_TYPENAME,
  EMBEDDED_SCREEN_TABBED_TYPENAME: () => EMBEDDED_SCREEN_TABBED_TYPENAME,
  EMBEDDED_SCREEN_TAB_TYPENAME: () => EMBEDDED_SCREEN_TAB_TYPENAME,
  EMBEDDED_SCREEN_TYPENAME: () => EMBEDDED_SCREEN_TYPENAME,
  FooterActionType: () => FooterActionType,
  embeddedScreen: () => embeddedScreen,
  embeddedTab: () => embeddedTab,
  embeddedTabbedContent: () => embeddedTabbedContent,
  footerActionSection: () => footerActionSection
});
module.exports = __toCommonJS(extras_exports);
var import_crypto = require("crypto");
var import_message_builder = require("./message_builder.js");
const FooterActionType = Object.freeze({
  OPEN_FULL_VIEW: "OPEN_FULL_VIEW",
  DOWNLOAD_MEDIA: "DOWNLOAD_MEDIA",
  GENERATE_IMAGE: "GENERATE_IMAGE",
  CANCEL_REASONING: "CANCEL_REASONING",
  UPGRADE_TO_SUBS: "UPGRADE_TO_SUBS",
  COPY_LINK: "COPY_LINK",
  REMIX_MEDIA: "REMIX_MEDIA",
  USE_TEMPLATE: "USE_TEMPLATE"
});
const trimEmpty = (object) => {
  for (const key of Object.keys(object)) {
    if (object[key] === void 0) {
      delete object[key];
    }
  }
  return object;
};
const EMBEDDED_SCREEN_PRESENTATION = Object.freeze({
  HALF_HEIGHT: "HALF_HEIGHT",
  FULL_HEIGHT: "FULL_HEIGHT"
});
const EMBEDDED_SCREEN_TYPENAME = "FOAUnifiedResponseEmbeddedScreen";
const EMBEDDED_SCREEN_TABBED_TYPENAME = "FOAEmbeddedScreenContentTabbed";
const EMBEDDED_SCREEN_SINGLE_TYPENAME = "FOAEmbeddedSingleScreen";
const EMBEDDED_SCREEN_CONTEXTUAL_TYPENAME = "GenAIEmbeddedContextualScreenContent";
const EMBEDDED_SCREEN_TAB_TYPENAME = "FOAUnifiedResponseTab";
const AI_RICH_UNIFIED_RESPONSE_TYPENAME_APP = "GenAIUnifiedResponse";
const AI_RICH_NESTED_UNIFIED_RESPONSE_TYPENAME = "GenAINestedUnifiedResponse";
const readTypename = (label, value) => {
  if (value === void 0) {
    return void 0;
  }
  if (typeof value !== "string" || value.trim() === "") {
    throw new TypeError(label + " typename must be a non-empty string");
  }
  return value;
};
const embeddedTab = ({ id, header, tabHeader, sections = [], typename } = {}) => {
  if (!Array.isArray(sections)) {
    throw new TypeError("embeddedTab sections must be an array of sections");
  }
  return trimEmpty({
    __typename: readTypename("embeddedTab", typename),
    id: id ?? (0, import_crypto.randomUUID)(),
    header,
    tab_header: tabHeader,
    sections
  });
};
const embeddedTabbedContent = (tabs, { typename = EMBEDDED_SCREEN_TABBED_TYPENAME } = {}) => {
  if (!Array.isArray(tabs)) {
    throw new TypeError("embeddedTabbedContent tabs must be an array of tabs");
  }
  return { __typename: readTypename("embeddedTabbedContent", typename), tabs };
};
const AI_RICH_RESPONSE_KEYS = Object.freeze([
  "chunk_id",
  "surface",
  "product",
  "thread_type",
  "is_forwarded",
  "is_optimistic",
  "nested_responses"
]);
const embeddedScreen = ({ id, title, content, tabs, tabsTypename, typename, header, body, artifacts, steps, stepEntries, sources, pollId } = {}) => {
  if (content !== void 0 && !Array.isArray(content)) {
    throw new TypeError("embeddedScreen content must be an array of sections");
  }
  if (tabs !== void 0 && !Array.isArray(tabs)) {
    throw new TypeError("embeddedScreen tabs must be an array of tabs");
  }
  for (const [name, value] of [["artifacts", artifacts], ["steps", steps], ["stepEntries", stepEntries], ["sources", sources]]) {
    if (value !== void 0 && !Array.isArray(value)) {
      throw new TypeError("embeddedScreen " + name + " must be an array");
    }
  }
  const entries = content === void 0 ? [] : [...content];
  if (tabs !== void 0) {
    entries.push(embeddedTabbedContent(tabs, { typename: tabsTypename ?? EMBEDDED_SCREEN_TABBED_TYPENAME }));
  }
  return trimEmpty({
    __typename: readTypename("embeddedScreen", typename),
    id: id ?? (0, import_crypto.randomUUID)(),
    title: title === void 0 ? void 0 : String(title),
    content: entries.length ? entries : void 0,
    header,
    body,
    artifacts,
    steps,
    step_entries: stepEntries,
    sources,
    poll_id: pollId
  });
};
const footerActionSection = (actionType, { buttonText = "", url } = {}) => {
  if (!Object.values(FooterActionType).includes(actionType)) {
    throw new TypeError("footerActionSection actionType must be one of " + Object.values(FooterActionType).join(", "));
  }
  return import_message_builder.AIRich.newLayout("Single", {
    cta_text: String(buttonText),
    cta_type: actionType,
    ...url ? { cta_url: String(url) } : {},
    __typename: "GenAIFooterActionPrimitive"
  });
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AI_RICH_NESTED_UNIFIED_RESPONSE_TYPENAME,
  AI_RICH_RESPONSE_KEYS,
  AI_RICH_UNIFIED_RESPONSE_TYPENAME_APP,
  EMBEDDED_SCREEN_CONTEXTUAL_TYPENAME,
  EMBEDDED_SCREEN_PRESENTATION,
  EMBEDDED_SCREEN_SINGLE_TYPENAME,
  EMBEDDED_SCREEN_TABBED_TYPENAME,
  EMBEDDED_SCREEN_TAB_TYPENAME,
  EMBEDDED_SCREEN_TYPENAME,
  FooterActionType,
  embeddedScreen,
  embeddedTab,
  embeddedTabbedContent,
  footerActionSection
});
