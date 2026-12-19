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
  AI_RICH_HTML_PRIMITIVE: () => AI_RICH_HTML_PRIMITIVE,
  AI_RICH_HTML_PRIMITIVE_CLASS: () => AI_RICH_HTML_PRIMITIVE_CLASS,
  HTML_APP_BRIDGE: () => HTML_APP_BRIDGE,
  HTML_MIME_TYPE: () => HTML_MIME_TYPE,
  SourceProvider: () => SourceProvider,
  autoHeight: () => autoHeight,
  botMediaMetadata: () => botMediaMetadata,
  botSourcesMetadata: () => botSourcesMetadata,
  dataUri: () => dataUri,
  fileLinkSection: () => fileLinkSection,
  fileSection: () => fileSection,
  htmlMedia: () => htmlMedia,
  htmlSection: () => htmlSection,
  lockHeight: () => lockHeight,
  prepareFileArtifact: () => prepareFileArtifact,
  scrollControls: () => scrollControls,
  sendHtmlApp: () => sendHtmlApp,
  sendHtmlArtifact: () => sendHtmlArtifact,
  sendHtmlDocument: () => sendHtmlDocument
});
module.exports = __toCommonJS(html_app_exports);
var import_crypto = require("crypto");
var import_message_builder = require("./message_builder.js");
var import_messages = require("../Utils/messages.js");
var import_html_app = require("../Utils/html-app.js");
const AI_RICH_HTML_PRIMITIVE = "GenAIaeacdsnwHtmlPrimitive";
const AI_RICH_HTML_PRIMITIVE_CLASS = "FOAHtmlPrimitive";
const trimEmpty = (object) => {
  for (const key of Object.keys(object)) {
    if (object[key] === void 0) {
      delete object[key];
    }
  }
  return object;
};
const lockHeight = (height) => {
  const px = Number(height);
  if (!Number.isFinite(px) || px <= 0) {
    throw new TypeError("height must be a positive number of pixels");
  }
  return "<style>html,body{margin:0;padding:0;height:" + px + "px;max-height:" + px + "px;overflow:hidden}#__wrap{height:" + px + 'px;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y}</style><script>document.addEventListener("DOMContentLoaded",function(){var w=document.createElement("div");w.id="__wrap";while(document.body.firstChild)w.appendChild(document.body.firstChild);document.body.appendChild(w)});</script>';
};
const HTML_APP_BRIDGE = "AndroidBridge";
const dataUri = (bytes, mimetype) => {
  if (typeof mimetype !== "string" || !mimetype.includes("/")) {
    throw new TypeError("dataUri needs a mimetype like video/mp4");
  }
  const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  if (!buffer.length) {
    throw new TypeError("dataUri needs a non-empty buffer");
  }
  return "data:" + mimetype + ";base64," + buffer.toString("base64");
};
const MEDIA_TAGS = /* @__PURE__ */ new Set(["video", "audio", "img"]);
const htmlMedia = (bytes, { mimetype, tag = "video", label = "Tap untuk memuat media", poster, id = "m" + (0, import_crypto.randomUUID)().slice(0, 8), attributes = "" } = {}) => {
  if (!MEDIA_TAGS.has(tag)) {
    throw new TypeError("htmlMedia tag must be one of " + [...MEDIA_TAGS].join(", "));
  }
  if (typeof id !== "string" || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(id)) {
    throw new TypeError("htmlMedia id must start with a letter and stay alphanumeric");
  }
  const uri = dataUri(bytes, mimetype);
  const controls = tag === "img" ? "" : ' controls preload="none" playsinline';
  const cover = poster && tag === "video" ? ' poster="' + String(poster).replace(/"/g, "&quot;") + '"' : "";
  const json = JSON.stringify(uri).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
  return "<" + tag + ' id="' + id + '"' + controls + cover + (attributes ? " " + attributes : "") + "></" + tag + '><button id="' + id + '_go" type="button">' + String(label).replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]) + "</button><script>(function(){var src=" + json + ",el=document.getElementById(" + JSON.stringify(id) + "),go=document.getElementById(" + JSON.stringify(id + "_go") + ');go.addEventListener("click",function(){if(el.src)return;el.src=src;go.disabled=true;go.textContent="\\u2713";if(el.play)el.play().catch(function(){})});})();</script>';
};
const scrollControls = ({ target = "#__wrap", step = 140, holdMs = 70, size = 36, side = "right", inset = 6 } = {}) => {
  const px = Number(step);
  const hold = Number(holdMs);
  const box = Number(size);
  const edge = Number(inset);
  if (typeof target !== "string" || target.trim() === "") {
    throw new TypeError("scrollControls target must be a CSS selector");
  }
  if (!Number.isFinite(px) || px <= 0) {
    throw new TypeError("scrollControls step must be a positive number of pixels");
  }
  if (!Number.isFinite(hold) || hold < 16) {
    throw new TypeError("scrollControls holdMs must be at least 16");
  }
  if (!Number.isFinite(box) || box < 24) {
    throw new TypeError("scrollControls size must be at least 24 pixels");
  }
  if (side !== "right" && side !== "left") {
    throw new TypeError('scrollControls side must be "right" or "left"');
  }
  if (!Number.isFinite(edge) || edge < 0) {
    throw new TypeError("scrollControls inset must not be negative");
  }
  return "<style>#__sc{position:fixed;" + side + ":" + edge + "px;bottom:" + edge + "px;z-index:2147483647;display:none;flex-direction:column;gap:" + Math.round(box / 6) + "px}#__sc button{width:" + box + "px;height:" + box + "px;padding:0;border:0;border-radius:" + Math.round(box / 4) + "px;background:rgba(0,0,0,.6);color:#fff;font:" + Math.round(box / 2) + "px/1 system-ui;touch-action:none;cursor:pointer;-webkit-tap-highlight-color:transparent}#__sc button:disabled{opacity:.3}</style><script>(function(){var STEP=" + px + ",HOLD=" + hold + ",SEL=" + JSON.stringify(target) + ';var box,up,down,timer=null;function pane(){return document.querySelector(SEL)||document.scrollingElement||document.body}function room(){var p=pane();return p?p.scrollHeight-p.clientHeight:0}function sync(){if(!box)return;var p=pane(),r=room();box.style.display=r>4?"flex":"none";if(r<=4)return;up.disabled=p.scrollTop<=0;down.disabled=p.scrollTop>=r-1}function move(by){var p=pane();if(!p)return;p.scrollTop+=by;sync()}function stop(){if(timer!==null){clearInterval(timer);timer=null}}function press(e,by){e.preventDefault();e.stopPropagation();stop();move(by);timer=setInterval(function(){move(by)},HOLD)}function make(label,by){var b=document.createElement("button");b.type="button";b.textContent=label;b.setAttribute("aria-label",by<0?"scroll up":"scroll down");b.addEventListener("touchstart",function(e){press(e,by)},{passive:false});b.addEventListener("touchend",function(e){e.preventDefault();stop()},{passive:false});b.addEventListener("touchcancel",stop);b.addEventListener("mousedown",function(e){press(e,by)});b.addEventListener("mouseup",stop);b.addEventListener("mouseleave",stop);b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation()});return b}function start(){if(box)return;box=document.createElement("div");box.id="__sc";up=make("\\u25b2",-STEP);down=make("\\u25bc",STEP);box.appendChild(up);box.appendChild(down);document.body.appendChild(box);var p=pane();if(p&&p.addEventListener)p.addEventListener("scroll",sync,{passive:true});if(typeof ResizeObserver==="function"){try{new ResizeObserver(sync).observe(document.body)}catch(e){}}addEventListener("load",sync);sync()}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();window.__scrollControls={by:move,sync:sync};})();</script>';
};
const autoHeight = ({ min = 60, max = 900, settleMs = 120, maxReports = 24 } = {}) => {
  const low = Number(min);
  const high = Number(max);
  const wait = Number(settleMs);
  const cap = Number(maxReports);
  if (!Number.isFinite(low) || low <= 0) {
    throw new TypeError("autoHeight min must be a positive number of pixels");
  }
  if (!Number.isFinite(high) || high <= low) {
    throw new TypeError("autoHeight max must be greater than min");
  }
  if (!Number.isFinite(wait) || wait < 0) {
    throw new TypeError("autoHeight settleMs must not be negative");
  }
  if (!Number.isFinite(cap) || cap < 1) {
    throw new TypeError("autoHeight maxReports must be at least 1");
  }
  return "<style>html,body{margin:0;padding:0}</style><script>(function(){var LOW=" + low + ",HIGH=" + high + ",WAIT=" + wait + ",CAP=" + cap + ';var sent=[],timer=null,stopped=false;function measure(){var d=document.documentElement,b=document.body;var h=Math.max(d?d.scrollHeight:0,b?b.scrollHeight:0,b?b.offsetHeight:0);return Math.min(HIGH,Math.max(LOW,Math.ceil(h)))}function report(){if(stopped)return;var h=measure();if(sent.length&&sent[sent.length-1]===h)return;if(sent.length>=2&&sent[sent.length-2]===h){stopped=true;return}sent.push(h);if(sent.length>=CAP)stopped=true;try{window.AndroidBridge.updateSize(h)}catch(e){stopped=true}}function schedule(){if(stopped)return;if(timer!==null)clearTimeout(timer);timer=setTimeout(function(){timer=null;report()},WAIT)}function start(){report();if(typeof ResizeObserver==="function"&&document.body){try{new ResizeObserver(schedule).observe(document.body)}catch(e){}}addEventListener("load",schedule)}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();})();</script>';
};
const htmlSection = (html, { trustedSources = [], height, typename = AI_RICH_HTML_PRIMITIVE } = {}) => {
  if (typeof html !== "string" || html.trim() === "") {
    throw new TypeError("htmlSection requires a non-empty HTML string");
  }
  if (!Array.isArray(trustedSources)) {
    throw new TypeError("htmlSection trustedSources must be an array of strings");
  }
  if (typeof typename !== "string" || typename.trim() === "") {
    throw new TypeError("htmlSection typename must be a non-empty string");
  }
  return import_message_builder.AIRich.newLayout("Single", {
    payload: height === void 0 ? html : lockHeight(height) + html,
    trusted_sources: trustedSources.map(String),
    __typename: typename
  });
};
const sendHtmlApp = async (sock, jid, html, { title = "", label, trustedSources, height, autoHeight: auto, scrollButtons, typename, id, bypassDownload = false, guard = "warn", ...options } = {}) => {
  if (!sock) {
    throw new TypeError("sendHtmlApp requires a socket as the first argument");
  }
  if (!jid) {
    throw new TypeError("sendHtmlApp requires a target jid");
  }
  if (auto && height !== void 0) {
    throw new TypeError("sendHtmlApp takes either height or autoHeight, not both");
  }
  if (auto) {
    html = autoHeight(auto === true ? void 0 : auto) + html;
  }
  if (scrollButtons) {
    html += scrollControls(scrollButtons === true ? void 0 : scrollButtons);
  }
  if (guard !== false) {
    const report = (0, import_html_app.checkHtmlApp)(html, { height });
    if (!report.ok && guard === true) {
      throw new TypeError("this html app will not behave in the WebView:\n  " + report.problems.join("\n  "));
    }
    if (guard === "warn") {
      for (const problem of report.problems) {
        sock.logger?.warn({ jid }, "html app: " + problem);
      }
      for (const warning of report.warnings) {
        sock.logger?.warn({ jid }, "html app: " + warning);
      }
    }
  }
  const rich = new import_message_builder.AIRich(sock);
  if (title) {
    rich.setTitle(title);
  }
  rich._addContent(
    htmlSection(html, { trustedSources, height, ...typename ? { typename } : {} }),
    label ? { messageType: 2, messageText: String(label) } : void 0,
    id ? { id } : {}
  );
  return rich.send(jid, { bypassDownload, ...options });
};
const HTML_MIME_TYPE = "text/html";
const sendHtmlDocument = async (sock, jid, html, { fileName = "app.html", caption, ...options } = {}) => {
  if (!sock) {
    throw new TypeError("sendHtmlDocument requires a socket as the first argument");
  }
  if (!jid) {
    throw new TypeError("sendHtmlDocument requires a target jid");
  }
  if (typeof html !== "string" || html.trim() === "") {
    throw new TypeError("sendHtmlDocument requires a non-empty HTML string");
  }
  const name = String(fileName);
  if (!/\.html?$/i.test(name)) {
    throw new TypeError("sendHtmlDocument fileName must end with .html or .htm");
  }
  return sock.sendMessage(jid, {
    document: Buffer.from(html, "utf-8"),
    mimetype: HTML_MIME_TYPE,
    fileName: name,
    ...caption ? { caption: String(caption) } : {},
    ...options
  });
};
const fileArtifact = (typename) => (url, { title = "", fileExtension = "html", fileLength = 0, pageCount, previewImage } = {}) => {
  if (typeof url !== "string" || url.trim() === "") {
    throw new TypeError("a file section requires a non-empty url");
  }
  return import_message_builder.AIRich.newLayout("Single", trimEmpty({
    title: String(title),
    url,
    file_extension: String(fileExtension).replace(/^\./, ""),
    file_length: Number(fileLength) || 0,
    page_count: pageCount === void 0 ? void 0 : Number(pageCount) || 0,
    preview_image: previewImage,
    __typename: typename
  }));
};
const fileSection = fileArtifact("GenAIFilePrimitive");
const fileLinkSection = fileArtifact("GenAIFileLinkPrimitive");
const b64 = (value) => value === void 0 || value === null ? void 0 : Buffer.isBuffer(value) || value instanceof Uint8Array ? Buffer.from(value).toString("base64") : String(value);
const botMediaMetadata = (documentMessage) => {
  if (!documentMessage) {
    throw new TypeError("botMediaMetadata requires a prepared document message");
  }
  return trimEmpty({
    fileSha256: b64(documentMessage.fileSha256),
    mediaKey: b64(documentMessage.mediaKey),
    fileEncSha256: b64(documentMessage.fileEncSha256),
    directPath: documentMessage.directPath,
    mediaKeyTimestamp: documentMessage.mediaKeyTimestamp ? Number(documentMessage.mediaKeyTimestamp) : void 0,
    mimetype: documentMessage.mimetype
  });
};
const prepareFileArtifact = async (sock, content, { mimetype = HTML_MIME_TYPE, fileName = "app.html", title, id } = {}) => {
  if (!sock) {
    throw new TypeError("prepareFileArtifact requires a socket as the first argument");
  }
  const body = typeof content === "string" ? Buffer.from(content, "utf-8") : content;
  if (!Buffer.isBuffer(body) && !(body instanceof Uint8Array)) {
    throw new TypeError("prepareFileArtifact content must be a string or a buffer");
  }
  const prepared = await (0, import_messages.prepareWAMessageMedia)(
    { document: Buffer.from(body), mimetype, fileName },
    { upload: sock.waUploadToServer }
  );
  const documentMessage = prepared.documentMessage;
  const media = botMediaMetadata(documentMessage);
  const mediaId = id ?? (0, import_crypto.randomUUID)();
  return {
    mediaId,
    media,
    documentMessage,
    section: import_message_builder.AIRich.newLayout("Single", {
      title: String(title || fileName),
      url: documentMessage.url ?? "",
      file_extension: fileName.includes(".") ? fileName.split(".").pop() : "",
      file_length: Number(documentMessage.fileLength) || 0,
      preview_image: {
        media_id: mediaId,
        mime_type: mimetype,
        url: documentMessage.url ?? "",
        url_fallback: ""
      },
      __typename: "GenAIFilePrimitive"
    }),
    mediaDetails: { id: mediaId, previewMedia: media, highResMedia: media }
  };
};
const sendHtmlArtifact = async (sock, jid, html, { fileName = "app.html", title, label, id, bypassDownload = false, ...options } = {}) => {
  if (!jid) {
    throw new TypeError("sendHtmlArtifact requires a target jid");
  }
  const artifact = await prepareFileArtifact(sock, html, { mimetype: HTML_MIME_TYPE, fileName, title, id });
  const rich = new import_message_builder.AIRich(sock);
  if (title) {
    rich.setTitle(title);
  }
  rich.setBotMetadata({ unifiedResponseMutation: { mediaDetailsMetadataList: [artifact.mediaDetails] } });
  rich._addContent(
    artifact.section,
    label ? { messageType: 2, messageText: String(label) } : void 0,
    {}
  );
  const message = await rich.send(jid, { bypassDownload, ...options });
  return { message, mediaId: artifact.mediaId };
};
const SourceProvider = Object.freeze({ UNKNOWN: 0, BING: 1, GOOGLE: 2, SUPPORT: 3, OTHER: 4 });
const botSourcesMetadata = (sources) => {
  if (!Array.isArray(sources) || sources.length === 0) {
    throw new TypeError("botSourcesMetadata requires a non-empty array of sources");
  }
  return {
    sources: sources.map((source, index) => {
      if (!source || typeof source !== "object" || Array.isArray(source)) {
        throw new TypeError("each source must be a plain object");
      }
      if (!source.url) {
        throw new TypeError("each source requires a url");
      }
      return trimEmpty({
        provider: source.provider ?? SourceProvider.OTHER,
        sourceProviderUrl: String(source.url),
        sourceTitle: source.title === void 0 ? void 0 : String(source.title),
        sourceQuery: source.query === void 0 ? void 0 : String(source.query),
        faviconCdnUrl: source.favicon === void 0 ? void 0 : String(source.favicon),
        thumbnailCdnUrl: source.thumbnail === void 0 ? void 0 : String(source.thumbnail),
        citationNumber: source.citation === void 0 ? index + 1 : Number(source.citation)
      });
    })
  };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AI_RICH_HTML_PRIMITIVE,
  AI_RICH_HTML_PRIMITIVE_CLASS,
  HTML_APP_BRIDGE,
  HTML_MIME_TYPE,
  SourceProvider,
  autoHeight,
  botMediaMetadata,
  botSourcesMetadata,
  dataUri,
  fileLinkSection,
  fileSection,
  htmlMedia,
  htmlSection,
  lockHeight,
  prepareFileArtifact,
  scrollControls,
  sendHtmlApp,
  sendHtmlArtifact,
  sendHtmlDocument
});
