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
var html_app_exports = {};
__export(html_app_exports, {
  HTML_APP_BYTE_BUDGET: () => HTML_APP_BYTE_BUDGET,
  HTML_APP_BYTE_LIMIT: () => HTML_APP_BYTE_LIMIT,
  HTML_APP_MESSAGE_CEILING: () => HTML_APP_MESSAGE_CEILING,
  checkHtmlApp: () => checkHtmlApp,
  wireBytes: () => wireBytes
});
module.exports = __toCommonJS(html_app_exports);
const HTML_APP_MESSAGE_CEILING = 1024 * 1024;
const HTML_APP_BYTE_BUDGET = 960 * 1024;
const HTML_APP_BYTE_LIMIT = HTML_APP_BYTE_BUDGET;
const wireBytes = (html) => Buffer.byteLength(
  JSON.stringify(String(html)).replace(/[\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")),
  "utf-8"
);
const STORAGE_APIS = ["localStorage", "sessionStorage", "indexedDB", "document.cookie", "caches"];
const strip = (html) => html.replace(/<!--[\s\S]*?-->/g, "").replace(/data:[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]*;base64,[A-Za-z0-9+/=]+/gi, "data:");
const hasVisibilityGuard = (source) => /document\.(hidden|visibilityState)|visibilitychange|IntersectionObserver|cancelAnimationFrame|clearInterval/.test(source);
const checkHtmlApp = (html, { height, maxBytes = HTML_APP_BYTE_BUDGET } = {}) => {
  if (typeof html !== "string") {
    throw new TypeError("checkHtmlApp requires an HTML string");
  }
  const bytes = Buffer.byteLength(html, "utf-8");
  const wire = wireBytes(html);
  const source = strip(html);
  const problems = [];
  const warnings = [];
  if (wire > maxBytes) {
    problems.push(`${Math.round(wire / 1024)}KB on the wire, over the ${Math.round(maxBytes / 1024)}KB budget \u2014 a message past ${Math.round(HTML_APP_MESSAGE_CEILING / 1024)}KB is dropped by the receiving client, which logs it and renders nothing, so this one would arrive as silence`);
  }
  if (wire > bytes * 1.15) {
    warnings.push(`escaping inflates this page from ${Math.round(bytes / 1024)}KB to ${Math.round(wire / 1024)}KB \u2014 every non-ASCII character is rewritten as \\uXXXX, so emoji and accents cost up to three times their size`);
  }
  const remote = [...source.matchAll(/\b(?:src|href)\s*=\s*["']?(https?:)?\/\//gi)];
  if (remote.length) {
    problems.push(`${remote.length} remote subresource${remote.length === 1 ? "" : "s"} \u2014 the page runs in an opaque origin with no network, so every one of them fails silently; embed as data: URIs instead`);
  }
  if (/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon|new\s+EventSource/.test(source)) {
    problems.push("a call over the HTTP stack \u2014 fetch, XHR, sendBeacon and EventSource were measured dead in this WebView, and no securitypolicyviolation fires to tell the page why");
  }
  const socket = /new\s+WebSocket/.test(source);
  const peer = /RTCPeerConnection/.test(source);
  if (socket && !/wss:\/\//.test(source)) {
    problems.push("a WebSocket on something other than wss:// \u2014 the page is not a secure context, and a cleartext ws:// endpoint sends the room and every move in the open");
  }
  if ((socket || peer) && !hasVisibilityGuard(source)) {
    warnings.push("a live connection with nothing closing it \u2014 the bubble outlives the screen, so close or pause the socket on visibilitychange");
  }
  const storage = STORAGE_APIS.filter((api) => source.includes(api));
  if (storage.length) {
    problems.push(`${storage.join(", ")} \u2014 every storage API throws SecurityError in an opaque origin, so the catch branch always runs`);
  }
  if (/crypto\.subtle/.test(source)) {
    problems.push("crypto.subtle needs a secure context and this page is not one");
  }
  const rafLoop = /requestAnimationFrame/.test(source);
  const interval = /setInterval\s*\(/.test(source);
  if ((rafLoop || interval) && !hasVisibilityGuard(source)) {
    problems.push("an animation or timer loop with nothing to stop it \u2014 the bubble stays alive while the chat scrolls, so it keeps burning CPU and battery off-screen; gate it on document.hidden or an IntersectionObserver");
  }
  const reportsHeight = /AndroidBridge\s*\.\s*updateSize/.test(source);
  if (height === void 0 && !reportsHeight) {
    const pinned = /(?:html|body)[^{}]*\{[^{}]*height\s*:\s*\d/i.test(source);
    if (!pinned) {
      warnings.push("no height settled \u2014 pass height or autoHeight to sendHtmlApp, or call AndroidBridge.updateSize yourself, or the host and the page measure each other and the card shudders");
    }
  }
  if (/aspect-ratio\s*:/i.test(source)) {
    warnings.push("aspect-ratio makes the height depend on the width, which is the layout chase the host cannot settle");
  }
  if (/<canvas[^>]*style\s*=\s*["'][^"']*height\s*:\s*auto/i.test(source)) {
    warnings.push("a canvas at height:auto resizes with the bubble; give it pixel dimensions");
  }
  const dataUris = [...html.matchAll(/data:[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]*;base64,([A-Za-z0-9+/=]+)/gi)];
  const embedded = dataUris.reduce((total, match) => total + match[1].length, 0);
  if (embedded > bytes * 0.6 && dataUris.length) {
    warnings.push(`${Math.round(embedded / 1024)}KB of the page is embedded media \u2014 shrink it before the byte budget forces you to`);
  }
  return { ok: problems.length === 0, bytes, wireBytes: wire, embeddedBytes: embedded, problems, warnings };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  HTML_APP_BYTE_BUDGET,
  HTML_APP_BYTE_LIMIT,
  HTML_APP_MESSAGE_CEILING,
  checkHtmlApp,
  wireBytes
});
