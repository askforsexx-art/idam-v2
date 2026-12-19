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
var rich_reader_exports = {};
__export(rich_reader_exports, {
  BLOKS_A2UI_REPLY_ACTION: () => BLOKS_A2UI_REPLY_ACTION,
  BLOKS_A2UI_TYPE: () => BLOKS_A2UI_TYPE,
  collectTypenames: () => collectTypenames,
  decodeAIRich: () => decodeAIRich,
  decodeBloksWidget: () => decodeBloksWidget,
  readEmbeddedSections: () => readEmbeddedSections,
  readEmbeddedTabs: () => readEmbeddedTabs,
  readRichMessage: () => readRichMessage
});
module.exports = __toCommonJS(rich_reader_exports);
var import_messages = require("../Utils/messages.js");
const trimEmpty = (object) => {
  for (const key of Object.keys(object)) {
    if (object[key] === void 0) {
      delete object[key];
    }
  }
  return object;
};
const BLOKS_A2UI_TYPE = "im_a2ui";
const BLOKS_A2UI_REPLY_ACTION = "a2ui_reply_action";
const readEmbeddedTabs = (screen) => {
  const tabs = [];
  if (Array.isArray(screen?.tabs)) {
    tabs.push(...screen.tabs);
  }
  for (const entry of Array.isArray(screen?.content) ? screen.content : []) {
    if (Array.isArray(entry?.tabs)) {
      tabs.push(...entry.tabs);
    }
  }
  return tabs;
};
const readEmbeddedSections = (screen) => {
  const sections = [];
  for (const entry of Array.isArray(screen?.content) ? screen.content : []) {
    if (entry?.view_model) {
      sections.push(entry);
      continue;
    }
    for (const section of Array.isArray(entry?.sections) ? entry.sections : []) {
      sections.push(section);
    }
  }
  for (const tab of readEmbeddedTabs(screen)) {
    for (const section of Array.isArray(tab?.sections) ? tab.sections : []) {
      sections.push(section);
    }
  }
  return sections;
};
const decodeBloksWidget = (msg) => {
  const message = msg?.message ?? msg;
  const interactive = message?.interactiveMessage ?? message?.viewOnceMessage?.message?.interactiveMessage ?? message?.viewOnceMessageV2?.message?.interactiveMessage;
  const widget = interactive?.bloksWidget;
  if (!widget) {
    return null;
  }
  let params = null;
  try {
    params = widget.data ? JSON.parse(widget.data) : null;
  } catch {
    params = null;
  }
  return {
    type: widget.type ?? "",
    uuid: widget.uuid ?? "",
    fallback: widget.fallback ?? "",
    data: widget.data ?? "",
    params
  };
};
const collectTypenames = (root, { limit = 2e4 } = {}) => {
  const found = /* @__PURE__ */ new Set();
  const stack = [root];
  let seen = 0;
  while (stack.length && seen < limit) {
    const node = stack.pop();
    seen++;
    if (Array.isArray(node)) {
      for (const entry of node) {
        if (entry && typeof entry === "object") {
          stack.push(entry);
        }
      }
      continue;
    }
    if (!node || typeof node !== "object") {
      continue;
    }
    if (typeof node.__typename === "string" && node.__typename) {
      found.add(node.__typename);
    }
    for (const value of Object.values(node)) {
      if (value && typeof value === "object") {
        stack.push(value);
      }
    }
  }
  return [...found].sort();
};
const decodeAIRich = (msg) => {
  const message = msg?.message ?? msg;
  const rich = message?.botForwardedMessage?.message?.richResponseMessage ?? message?.botForwardedMessage?.richResponseMessage ?? message?.richResponseMessage;
  if (!rich) {
    return null;
  }
  let unified = null;
  const data = rich.unifiedResponse?.data;
  if (data) {
    try {
      unified = JSON.parse(Buffer.from(data, "base64").toString("utf-8"));
    } catch {
      unified = null;
    }
  }
  const sections = Array.isArray(unified?.sections) ? unified.sections : [];
  const footerSections = Array.isArray(unified?.footer_sections) ? unified.footer_sections : [];
  const embeddedScreens = Array.isArray(unified?.embedded_screens) ? unified.embedded_screens : [];
  const readPrimitives = (section) => {
    const view = section?.view_model;
    if (Array.isArray(view?.primitives)) return view.primitives;
    if (view?.primitive) return [view.primitive];
    return [];
  };
  return {
    responseId: unified?.response_id,
    layouts: sections.map((section) => String(section?.view_model?.__typename ?? "").replace(/^GenAI(.*)LayoutViewModel$/, "$1")),
    typenames: [...new Set(sections.flatMap((section) => readPrimitives(section).map((primitive) => primitive?.__typename).filter(Boolean)))],
    footerTypenames: [...new Set(footerSections.flatMap((section) => readPrimitives(section).map((primitive) => primitive?.__typename).filter(Boolean)))],
    allTypenames: collectTypenames(unified),
    sections,
    footerSections,
    embeddedScreens,
    embeddedTabs: embeddedScreens.flatMap(readEmbeddedTabs),
    embeddedSections: embeddedScreens.flatMap(readEmbeddedSections),
    submessages: rich.submessages ?? [],
    unified
  };
};
const A2UI_TEXT_KEYS = Object.freeze(["text", "label", "title"]);
const readPrimitiveText = (primitive) => {
  if (!primitive || typeof primitive !== "object") {
    return "";
  }
  if (typeof primitive.text === "string") {
    return primitive.text;
  }
  if (typeof primitive.title === "string") {
    return primitive.title;
  }
  return "";
};
const readA2UIText = (components) => components.filter((component) => component?.component === "Text" || component?.component === "Heading").map((component) => A2UI_TEXT_KEYS.map((key) => component[key]).find((value) => typeof value === "string") ?? "").filter(Boolean);
const parseBloksParams = (data) => {
  if (!data || typeof data !== "string") {
    return null;
  }
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};
const readRichMessage = (msg) => {
  const raw = msg?.message ?? msg;
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const content = (0, import_messages.extractMessageContent)(raw) ?? raw;
  const rich = decodeAIRich(raw);
  const widget = decodeBloksWidget(raw);
  const interactive = content?.interactiveMessage ?? raw?.interactiveMessage ?? raw?.viewOnceMessage?.message?.interactiveMessage ?? raw?.viewOnceMessageV2?.message?.interactiveMessage;
  if (!rich && !widget && !interactive) {
    return null;
  }
  const buttons = (interactive?.nativeFlowMessage?.buttons ?? []).map((button) => {
    let params = null;
    try {
      params = button?.buttonParamsJson ? JSON.parse(button.buttonParamsJson) : null;
    } catch {
      params = null;
    }
    return { name: button?.name ?? "", params };
  });
  const isA2UIWidget = widget?.type === BLOKS_A2UI_TYPE;
  const sectionPrimitives = (sections) => sections.flatMap((section) => {
    const view = section?.view_model;
    if (Array.isArray(view?.primitives)) return view.primitives;
    return view?.primitive ? [view.primitive] : [];
  });
  const primitives = sectionPrimitives(rich?.sections ?? []);
  const embeddedPrimitives = sectionPrimitives(rich?.embeddedSections ?? []);
  const richBloks = primitives.find((primitive) => primitive?.__typename === "FOABloksPrimitive" && primitive?.type === BLOKS_A2UI_TYPE);
  const a2uiParams = isA2UIWidget ? widget.params : parseBloksParams(richBloks?.data);
  const surface = a2uiParams?.createSurface;
  const a2uiComponents = Array.isArray(surface?.components) ? surface.components : [];
  const a2uiElement = !surface && a2uiParams && typeof a2uiParams === "object" ? a2uiParams : void 0;
  const isA2UI = isA2UIWidget || !!richBloks;
  const a2uiTextLines = readA2UIText(a2uiComponents);
  const bodyText = interactive?.body?.text ?? "";
  const widgetFallback = widget?.fallback ?? "";
  const bodyDuplicatesWidget = bodyText !== "" && bodyText === widgetFallback;
  const lines = [
    ...primitives.filter((primitive) => primitive !== richBloks).map(readPrimitiveText),
    ...a2uiTextLines,
    bodyDuplicatesWidget && a2uiTextLines.length ? "" : bodyText,
    interactive?.footer?.text ?? ""
  ].filter(Boolean);
  const kind = isA2UI ? "a2ui" : widget ? "bloks" : rich ? "airich" : "interactive";
  return trimEmpty({
    kind,
    text: lines.join("\n"),
    title: raw?.messageContextInfo?.botMetadata?.messageDisclaimerText || interactive?.header?.title || "",
    buttons,
    html: [...primitives, ...embeddedPrimitives].filter((p) => typeof p?.payload === "string").map((p) => p.payload),
    typenames: rich?.typenames ?? [],
    sections: rich?.sections ?? [],
    footerSections: rich?.footerSections ?? [],
    embeddedScreens: rich?.embeddedScreens ?? [],
    embeddedTabs: rich?.embeddedTabs ?? [],
    submessages: rich?.submessages ?? [],
    responseId: rich?.responseId,
    a2ui: isA2UI ? trimEmpty({
      surfaceId: surface?.surfaceId,
      root: surface?.root,
      catalogId: surface?.catalogId,
      version: a2uiParams?.version,
      type: a2uiParams?.type,
      components: a2uiComponents.length ? a2uiComponents : void 0,
      element: a2uiElement
    }) : void 0,
    bloks: widget ? { type: widget.type, uuid: widget.uuid, fallback: widget.fallback, params: widget.params } : void 0
  });
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BLOKS_A2UI_REPLY_ACTION,
  BLOKS_A2UI_TYPE,
  collectTypenames,
  decodeAIRich,
  decodeBloksWidget,
  readEmbeddedSections,
  readEmbeddedTabs,
  readRichMessage
});
