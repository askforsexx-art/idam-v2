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
var rich_messages_exports = {};
__export(rich_messages_exports, {
  BASH_KEYWORDS: () => BASH_KEYWORDS,
  CodeHighlightType: () => CodeHighlightType,
  GO_KEYWORDS: () => GO_KEYWORDS,
  JS_KEYWORDS: () => JS_KEYWORDS,
  LANGUAGE_KEYWORDS: () => LANGUAGE_KEYWORDS,
  LUA_KEYWORDS: () => LUA_KEYWORDS,
  PYTHON_KEYWORDS: () => PYTHON_KEYWORDS,
  RichSubMessageType: () => RichSubMessageType,
  buildBotForwardedMessage: () => buildBotForwardedMessage,
  buildRichContextInfo: () => buildRichContextInfo,
  captureUnifiedResponse: () => captureUnifiedResponse,
  generateCodeBlockContent: () => generateCodeBlockContent,
  generateCodeBlockContentV2: () => generateCodeBlockContentV2,
  generateLatexContent: () => generateLatexContent,
  generateLatexImageContent: () => generateLatexImageContent,
  generateLatexInlineImageContent: () => generateLatexInlineImageContent,
  generateLinkContent: () => generateLinkContent,
  generateLinkContentV2: () => generateLinkContentV2,
  generateListContent: () => generateListContent,
  generateRichMessageContent: () => generateRichMessageContent,
  generateTableContent: () => generateTableContent,
  generateTableContentV2: () => generateTableContentV2,
  generateUnifiedResponseContent: () => generateUnifiedResponseContent,
  toTableMetadataV2: () => toTableMetadataV2,
  tokenizeCode: () => tokenizeCode,
  tokenizeCodeV2: () => tokenizeCodeV2
});
module.exports = __toCommonJS(rich_messages_exports);
var import_WAProto = require("../../WAProto/index.js");
var import_generics = require("./generics.js");
var import_crypto = require("crypto");
const JS_KEYWORDS = /* @__PURE__ */ new Set([
  "import",
  "export",
  "from",
  "default",
  "as",
  "const",
  "let",
  "var",
  "function",
  "class",
  "extends",
  "new",
  "return",
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "break",
  "continue",
  "try",
  "catch",
  "finally",
  "throw",
  "async",
  "await",
  "yield",
  "typeof",
  "instanceof",
  "in",
  "of",
  "delete",
  "void",
  "true",
  "false",
  "null",
  "undefined",
  "NaN",
  "Infinity",
  "this",
  "super",
  "static",
  "get",
  "set",
  "debugger",
  "with"
]);
const PYTHON_KEYWORDS = /* @__PURE__ */ new Set([
  "import",
  "from",
  "as",
  "def",
  "class",
  "return",
  "if",
  "elif",
  "else",
  "for",
  "while",
  "break",
  "continue",
  "try",
  "except",
  "finally",
  "raise",
  "with",
  "yield",
  "lambda",
  "pass",
  "del",
  "global",
  "nonlocal",
  "assert",
  "True",
  "False",
  "None",
  "and",
  "or",
  "not",
  "in",
  "is",
  "async",
  "await",
  "self",
  "print"
]);
const GO_KEYWORDS = /* @__PURE__ */ new Set([
  "func",
  "package",
  "import",
  "return",
  "if",
  "else",
  "for",
  "switch",
  "case",
  "break",
  "continue",
  "type",
  "struct",
  "interface",
  "map",
  "chan",
  "go",
  "defer",
  "const",
  "var",
  "range",
  "true",
  "false",
  "nil",
  "select",
  "default",
  "fallthrough"
]);
const LUA_KEYWORDS = /* @__PURE__ */ new Set([
  "function",
  "end",
  "if",
  "then",
  "else",
  "elseif",
  "for",
  "while",
  "do",
  "local",
  "return",
  "true",
  "false",
  "nil",
  "repeat",
  "until",
  "in",
  "not",
  "and",
  "or"
]);
const BASH_KEYWORDS = /* @__PURE__ */ new Set([
  "if",
  "then",
  "else",
  "elif",
  "fi",
  "for",
  "while",
  "do",
  "done",
  "case",
  "esac",
  "echo",
  "export",
  "return",
  "in",
  "function",
  "local",
  "read",
  "set",
  "unset",
  "true",
  "false",
  "exit",
  "source",
  "alias",
  "declare",
  "typeset"
]);
const LANGUAGE_KEYWORDS = {
  javascript: JS_KEYWORDS,
  typescript: JS_KEYWORDS,
  js: JS_KEYWORDS,
  ts: JS_KEYWORDS,
  python: PYTHON_KEYWORDS,
  py: PYTHON_KEYWORDS,
  go: GO_KEYWORDS,
  golang: GO_KEYWORDS,
  lua: LUA_KEYWORDS,
  bash: BASH_KEYWORDS,
  sh: BASH_KEYWORDS,
  shell: BASH_KEYWORDS
};
var CodeHighlightType;
(function(CodeHighlightType2) {
  CodeHighlightType2[CodeHighlightType2["DEFAULT"] = 0] = "DEFAULT";
  CodeHighlightType2[CodeHighlightType2["KEYWORD"] = 1] = "KEYWORD";
  CodeHighlightType2[CodeHighlightType2["METHOD"] = 2] = "METHOD";
  CodeHighlightType2[CodeHighlightType2["STRING"] = 3] = "STRING";
  CodeHighlightType2[CodeHighlightType2["NUMBER"] = 4] = "NUMBER";
  CodeHighlightType2[CodeHighlightType2["COMMENT"] = 5] = "COMMENT";
})(CodeHighlightType || (CodeHighlightType = {}));
var RichSubMessageType;
(function(RichSubMessageType2) {
  RichSubMessageType2[RichSubMessageType2["UNKNOWN"] = 0] = "UNKNOWN";
  RichSubMessageType2[RichSubMessageType2["GRID_IMAGE"] = 1] = "GRID_IMAGE";
  RichSubMessageType2[RichSubMessageType2["TEXT"] = 2] = "TEXT";
  RichSubMessageType2[RichSubMessageType2["INLINE_IMAGE"] = 3] = "INLINE_IMAGE";
  RichSubMessageType2[RichSubMessageType2["TABLE"] = 4] = "TABLE";
  RichSubMessageType2[RichSubMessageType2["CODE"] = 5] = "CODE";
  RichSubMessageType2[RichSubMessageType2["DYNAMIC"] = 6] = "DYNAMIC";
  RichSubMessageType2[RichSubMessageType2["MAP"] = 7] = "MAP";
  RichSubMessageType2[RichSubMessageType2["LATEX"] = 8] = "LATEX";
  RichSubMessageType2[RichSubMessageType2["CONTENT_ITEMS"] = 9] = "CONTENT_ITEMS";
})(RichSubMessageType || (RichSubMessageType = {}));
const tokenizeCode = (codeStr, language = "javascript") => {
  const keywords = LANGUAGE_KEYWORDS[language] || JS_KEYWORDS;
  const blocks = [];
  const lines = codeStr.split("\n");
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    const isLast = li === lines.length - 1;
    const nl = isLast ? "" : "\n";
    if (!line.trim()) {
      blocks.push({
        highlightType: CodeHighlightType.DEFAULT,
        codeContent: line + nl
      });
      continue;
    }
    if (line.trim().startsWith("//") || line.trim().startsWith("#")) {
      blocks.push({
        highlightType: CodeHighlightType.COMMENT,
        codeContent: line + nl
      });
      continue;
    }
    const regex = /(\/\/.*$|#.*$)|(["'`](?:[^"'`\\]|\\.)*["'`])|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_$][\w$]*\b)|([^\s\w$"'`]+)|(\s+)/g;
    let match;
    const tokens = [];
    while ((match = regex.exec(line)) !== null) {
      const val = match[0];
      if (match[1]) {
        tokens.push({
          highlightType: CodeHighlightType.COMMENT,
          codeContent: val
        });
      } else if (match[2]) {
        tokens.push({
          highlightType: CodeHighlightType.STRING,
          codeContent: val
        });
      } else if (match[3]) {
        tokens.push({
          highlightType: CodeHighlightType.NUMBER,
          codeContent: val
        });
      } else if (match[4]) {
        if (keywords.has(val)) {
          tokens.push({
            highlightType: CodeHighlightType.KEYWORD,
            codeContent: val
          });
        } else {
          const after = line.slice(regex.lastIndex).trimStart();
          if (after.startsWith("(")) {
            tokens.push({
              highlightType: CodeHighlightType.METHOD,
              codeContent: val
            });
          } else {
            tokens.push({
              highlightType: CodeHighlightType.DEFAULT,
              codeContent: val
            });
          }
        }
      } else {
        tokens.push({
          highlightType: CodeHighlightType.DEFAULT,
          codeContent: val
        });
      }
    }
    if (tokens.length === 0) {
      blocks.push({
        highlightType: CodeHighlightType.DEFAULT,
        codeContent: line + nl
      });
      continue;
    }
    const merged = [];
    for (const t of tokens) {
      const prev = merged.length > 0 ? merged[merged.length - 1] : void 0;
      if (prev && prev.highlightType === t.highlightType) {
        prev.codeContent += t.codeContent;
      } else {
        merged.push({ ...t });
      }
    }
    if (merged.length > 0) {
      merged[merged.length - 1].codeContent += nl;
    }
    blocks.push(...merged);
  }
  return blocks;
};
const buildRichContextInfo = (quoted) => {
  const ctxInfo = {
    forwardingScore: 1,
    isForwarded: true,
    forwardedAiBotMessageInfo: { botJid: "867051314767696@bot" },
    forwardOrigin: 4
  };
  if (quoted?.key) {
    ctxInfo.stanzaId = quoted.key.id;
    ctxInfo.participant = quoted.key.participant || quoted.sender || quoted.key.remoteJid;
    ctxInfo.quotedMessage = quoted.message;
  }
  return ctxInfo;
};
const buildBotForwardedMessage = (submessages, contextInfo, unifiedResponse) => {
  const richResponse = {
    messageType: 1,
    submessages,
    contextInfo
  };
  if (unifiedResponse) {
    richResponse.unifiedResponse = unifiedResponse;
  }
  return {
    botForwardedMessage: {
      message: {
        richResponseMessage: richResponse
      }
    }
  };
};
const generateTableContent = (title, headers, rows, quoted, options = {}) => {
  const { footer, headerText } = options;
  const tableRows = [
    { items: headers, isHeading: true },
    ...rows.map((row) => ({ items: row.map(String) }))
  ];
  const submessages = [];
  if (headerText) {
    submessages.push({ messageType: 2, messageText: headerText });
  }
  submessages.push({
    messageType: 4,
    tableMetadata: { title, rows: tableRows }
  });
  if (footer) {
    submessages.push({ messageType: 2, messageText: footer });
  }
  const ctxInfo = buildRichContextInfo(quoted);
  return {
    message: buildBotForwardedMessage(submessages, ctxInfo),
    messageId: (0, import_generics.generateMessageIDV2)()
  };
};
const generateListContent = (title, items, quoted, options = {}) => {
  const { footer, headerText } = options;
  const tableRows = items.map((item) => ({
    items: Array.isArray(item) ? item.map(String) : [String(item)]
  }));
  const submessages = [];
  if (headerText) {
    submessages.push({ messageType: 2, messageText: headerText });
  }
  submessages.push({
    messageType: 4,
    tableMetadata: { title, rows: tableRows }
  });
  if (footer) {
    submessages.push({ messageType: 2, messageText: footer });
  }
  const ctxInfo = buildRichContextInfo(quoted);
  return {
    message: buildBotForwardedMessage(submessages, ctxInfo),
    messageId: (0, import_generics.generateMessageIDV2)()
  };
};
const generateCodeBlockContent = (code, quoted, options = {}) => {
  const { title, footer, language = "javascript" } = options;
  const submessages = [];
  if (title) {
    submessages.push({ messageType: 2, messageText: title });
  }
  submessages.push({
    messageType: 5,
    codeMetadata: {
      codeLanguage: language,
      codeBlocks: tokenizeCode(code, language)
    }
  });
  if (footer) {
    submessages.push({ messageType: 2, messageText: footer });
  }
  const ctxInfo = buildRichContextInfo(quoted);
  return {
    message: buildBotForwardedMessage(submessages, ctxInfo),
    messageId: (0, import_generics.generateMessageIDV2)()
  };
};
const generateLatexContent = (quoted, options) => {
  const { text, expressions, headerText, footer } = options;
  const submessages = [];
  if (headerText) {
    submessages.push({ messageType: 2, messageText: headerText });
  }
  const latexExpressions = expressions.map((expr) => {
    const entry = {
      latexExpression: expr.latexExpression,
      url: expr.url,
      width: expr.width,
      height: expr.height
    };
    if (expr.fontHeight !== void 0) entry.fontHeight = expr.fontHeight;
    if (expr.imageTopPadding !== void 0)
      entry.imageTopPadding = expr.imageTopPadding;
    if (expr.imageLeadingPadding !== void 0)
      entry.imageLeadingPadding = expr.imageLeadingPadding;
    if (expr.imageBottomPadding !== void 0)
      entry.imageBottomPadding = expr.imageBottomPadding;
    if (expr.imageTrailingPadding !== void 0)
      entry.imageTrailingPadding = expr.imageTrailingPadding;
    return entry;
  });
  submessages.push({
    messageType: 8,
    latexMetadata: {
      text: text || "",
      expressions: latexExpressions
    }
  });
  if (footer) {
    submessages.push({ messageType: 2, messageText: footer });
  }
  const ctxInfo = buildRichContextInfo(quoted);
  return {
    message: buildBotForwardedMessage(submessages, ctxInfo),
    messageId: (0, import_generics.generateMessageIDV2)()
  };
};
const generateLatexImageContent = async (quoted, options, uploadFn, renderLatexToPng) => {
  const { text, expressions, headerText, footer } = options;
  const submessages = [];
  if (headerText) {
    submessages.push({ messageType: 2, messageText: headerText });
  }
  const latexExpressions = await Promise.all(
    expressions.map(async (expr) => {
      const { buffer, width, height } = await renderLatexToPng(
        expr.latexExpression
      );
      const uploadResult = await uploadFn(buffer, "image");
      const imageUrl = uploadResult.url || uploadResult.directPath;
      return {
        latexExpression: expr.latexExpression,
        url: imageUrl,
        width,
        height
      };
    })
  );
  submessages.push({
    messageType: 8,
    latexMetadata: {
      text: text || "",
      expressions: latexExpressions
    }
  });
  if (footer) {
    submessages.push({ messageType: 2, messageText: footer });
  }
  const ctxInfo = buildRichContextInfo(quoted);
  return {
    message: buildBotForwardedMessage(submessages, ctxInfo),
    messageId: (0, import_generics.generateMessageIDV2)()
  };
};
const generateLatexInlineImageContent = async (quoted, options, uploadFn, renderLatexToPng) => {
  const { text, expressions, headerText, footer } = options;
  const submessages = [];
  if (headerText) {
    submessages.push({ messageType: 2, messageText: headerText });
  }
  if (text) {
    submessages.push({ messageType: 2, messageText: text });
  }
  for (const expr of expressions) {
    const { buffer, width, height } = await renderLatexToPng(
      expr.latexExpression
    );
    const uploadResult = await uploadFn(buffer, "image");
    const imageUrl = uploadResult.url || uploadResult.directPath;
    submessages.push({
      messageType: 3,
      imageMetadata: {
        imageUrl: {
          imagePreviewUrl: imageUrl,
          imageHighResUrl: imageUrl
        },
        imageText: expr.latexExpression,
        alignment: 2
      }
    });
  }
  if (footer) {
    submessages.push({ messageType: 2, messageText: footer });
  }
  const ctxInfo = buildRichContextInfo(quoted);
  return {
    message: buildBotForwardedMessage(submessages, ctxInfo),
    messageId: (0, import_generics.generateMessageIDV2)()
  };
};
const captureUnifiedResponse = (msg) => {
  const botFwd = msg?.botForwardedMessage?.message;
  if (!botFwd) return null;
  const rich = botFwd.richResponseMessage;
  if (!rich?.unifiedResponse?.data) return null;
  return {
    unifiedResponse: { data: rich.unifiedResponse.data },
    submessages: rich.submessages || [],
    contextInfo: rich.contextInfo || {}
  };
};
const generateUnifiedResponseContent = (quoted, captured) => {
  const ctxInfo = buildRichContextInfo(quoted);
  return {
    message: buildBotForwardedMessage(
      captured.submessages,
      ctxInfo,
      captured.unifiedResponse
    ),
    messageId: (0, import_generics.generateMessageIDV2)()
  };
};
const generateRichMessageContent = (submessages, quoted) => {
  const ctxInfo = buildRichContextInfo(quoted);
  return {
    message: buildBotForwardedMessage(submessages, ctxInfo),
    messageId: (0, import_generics.generateMessageIDV2)()
  };
};
const HIGHLIGHT_TYPE_MAP = {
  0: "DEFAULT",
  1: "KEYWORD",
  2: "METHOD",
  3: "STR",
  4: "NUMBER",
  5: "COMMENT"
};
const tokenizeCodeV2 = (code, language = "javascript") => {
  const keywords = LANGUAGE_KEYWORDS[language] || JS_KEYWORDS;
  const tokens = [];
  let i = 0;
  const n = code.length;
  const push = (codeContent, highlightType) => {
    if (!codeContent) return;
    const last = tokens[tokens.length - 1];
    if (last && last.highlightType === highlightType) {
      last.codeContent += codeContent;
    } else {
      tokens.push({ codeContent, highlightType });
    }
  };
  const isWordStart = (c) => /[a-zA-Z_$]/.test(c);
  const isWord = (c) => /[a-zA-Z0-9_$]/.test(c);
  const isNum = (c) => /[0-9]/.test(c);
  while (i < n) {
    const c = code[i];
    if (c === "\n" || c === "	" || c === " " || /\s/.test(c)) {
      let s = i;
      while (i < n && /\s/.test(code[i])) i++;
      push(code.slice(s, i), 0);
      continue;
    }
    if (c === "/" && code[i + 1] === "/") {
      let s = i;
      i += 2;
      while (i < n && code[i] !== "\n") i++;
      push(code.slice(s, i), 5);
      continue;
    }
    if (c === "/" && code[i + 1] === "*") {
      let s = i;
      i += 2;
      while (i < n - 1 && !(code[i] === "*" && code[i + 1] === "/")) i++;
      i += 2;
      push(code.slice(s, i), 5);
      continue;
    }
    if (c === "#" && (language === "python" || language === "py" || language === "bash" || language === "sh" || language === "shell" || language === "lua")) {
      let s = i;
      i++;
      while (i < n && code[i] !== "\n") i++;
      push(code.slice(s, i), 5);
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      let s = i;
      const q = c;
      i++;
      while (i < n) {
        if (code[i] === "\\" && i + 1 < n) {
          i += 2;
        } else if (code[i] === q) {
          i++;
          break;
        } else i++;
      }
      push(code.slice(s, i), 3);
      continue;
    }
    if (isNum(c)) {
      let s = i;
      while (i < n && /[0-9.xXa-fA-FeEbBoO_]/.test(code[i])) i++;
      push(code.slice(s, i), 4);
      continue;
    }
    if (isWordStart(c)) {
      let s = i;
      while (i < n && isWord(code[i])) i++;
      const word = code.slice(s, i);
      let type = 0;
      if (keywords.has(word)) {
        type = 1;
      } else {
        let j = i;
        while (j < n && /\s/.test(code[j])) j++;
        if (code[j] === "(") type = 2;
      }
      push(word, type);
      continue;
    }
    push(c, 0);
    i++;
  }
  return {
    codeBlock: tokens,
    unified_codeBlock: tokens.map((t) => ({
      content: t.codeContent,
      type: HIGHLIGHT_TYPE_MAP[t.highlightType] || "DEFAULT"
    }))
  };
};
const toTableMetadataV2 = (arr) => {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error("Input must be a non-empty array");
  }
  const [title, headerStr, ...rest] = arr;
  const splitCols = (str) => {
    if (typeof str !== "string") return [];
    return str.includes("|") ? str.split("|").map((s) => s.trim()) : str.split(",").map((s) => s.trim());
  };
  const splitRows = (str) => {
    if (typeof str !== "string") return [];
    return str.split(";;").map((row) => splitCols(row));
  };
  const header = splitCols(headerStr);
  const parsedRows = rest.flatMap(splitRows);
  const maxLen = Math.max(header.length, ...parsedRows.map((r) => r.length));
  const unified_rows = [
    {
      is_header: true,
      cells: [...header, ...Array(maxLen - header.length).fill("")]
    },
    ...parsedRows.map((cells) => ({
      is_header: false,
      cells: [...cells, ...Array(maxLen - cells.length).fill("")]
    }))
  ];
  const rows = unified_rows.map((r) => ({
    items: r.cells,
    ...r.is_header ? { isHeading: true } : {}
  }));
  return { title, rows, unified_rows };
};
const generateTableContentV2 = (table, quoted, options = {}) => {
  const { title, footer, headerText, text } = options;
  const { unified_rows } = toTableMetadataV2(table);
  const sections = [];
  if (headerText || title) {
    const headingText = headerText || title;
    sections.push({
      view_model: {
        primitive: {
          text: headingText,
          __typename: "GenAIMarkdownTextUXPrimitive"
        },
        __typename: "GenAISingleLayoutViewModel"
      }
    });
  }
  if (text) {
    sections.push({
      view_model: {
        primitive: {
          text,
          __typename: "GenAIMarkdownTextUXPrimitive"
        },
        __typename: "GenAISingleLayoutViewModel"
      }
    });
  }
  sections.push({
    view_model: {
      primitive: {
        rows: unified_rows,
        __typename: "GenATableUXPrimitive"
      },
      __typename: "GenAISingleLayoutViewModel"
    }
  });
  if (footer) {
    sections.push({
      view_model: {
        primitive: {
          text: footer,
          __typename: "GenAIMarkdownTextUXPrimitive"
        },
        __typename: "GenAISingleLayoutViewModel"
      }
    });
  }
  const responseId = (0, import_crypto.randomUUID)();
  const unifiedData = {
    response_id: responseId,
    sections
  };
  const base64Data = Buffer.from(JSON.stringify(unifiedData)).toString(
    "base64"
  );
  const ctxInfo = {
    forwardingScore: 2,
    isForwarded: true,
    forwardedAiBotMessageInfo: { botJid: "259786046210223@bot" },
    forwardOrigin: 4,
    botMessageSharingInfo: {
      botEntryPointOrigin: 1,
      forwardScore: 2
    }
  };
  if (quoted?.key) {
    ctxInfo.stanzaId = quoted.key.id;
    ctxInfo.participant = quoted.key.participant || quoted.sender || quoted.key.remoteJid;
    ctxInfo.quotedMessage = quoted.message;
  }
  const content = {
    messageContextInfo: {
      threadId: [],
      deviceListMetadata: {
        senderKeyIndexes: [],
        recipientKeyIndexes: [],
        recipientKeyHash: "",
        recipientTimestamp: Math.floor(Date.now() / 1e3)
      },
      deviceListMetadataVersion: 2,
      messageSecret: (0, import_crypto.randomBytes)(32)
    },
    botForwardedMessage: {
      message: {
        richResponseMessage: {
          submessages: [],
          messageType: 1,
          unifiedResponse: { data: base64Data },
          contextInfo: ctxInfo
        }
      }
    }
  };
  return {
    message: content,
    messageId: (0, import_generics.generateMessageIDV2)()
  };
};
const generateCodeBlockContentV2 = (code, quoted, options = {}) => {
  const { title, footer, language = "javascript", text } = options;
  const { unified_codeBlock } = tokenizeCodeV2(code, language);
  const sections = [];
  if (text) {
    sections.push({
      view_model: {
        primitive: {
          text,
          __typename: "GenAIMarkdownTextUXPrimitive"
        },
        __typename: "GenAISingleLayoutViewModel"
      }
    });
  }
  sections.push({
    view_model: {
      primitive: {
        language,
        code_blocks: unified_codeBlock,
        __typename: "GenAICodeUXPrimitive"
      },
      __typename: "GenAISingleLayoutViewModel"
    }
  });
  if (footer) {
    sections.push({
      view_model: {
        primitive: {
          text: footer,
          __typename: "GenAIMarkdownTextUXPrimitive"
        },
        __typename: "GenAISingleLayoutViewModel"
      }
    });
  }
  const responseId = (0, import_crypto.randomUUID)();
  const unifiedData = {
    response_id: responseId,
    sections
  };
  const base64Data = Buffer.from(JSON.stringify(unifiedData)).toString(
    "base64"
  );
  const ctxInfo = {
    mentionedJid: [],
    groupMentions: [],
    statusAttributions: [],
    forwardingScore: 2,
    isForwarded: true,
    forwardedAiBotMessageInfo: { botJid: "259786046210223@bot" },
    forwardOrigin: 4,
    botMessageSharingInfo: {
      botEntryPointOrigin: 1,
      forwardScore: 2
    }
  };
  if (quoted?.key) {
    ctxInfo.stanzaId = quoted.key.id;
    ctxInfo.participant = quoted.key.participant || quoted.sender || quoted.key.remoteJid;
    ctxInfo.quotedMessage = quoted.message;
  }
  const content = {
    messageContextInfo: {
      threadId: [],
      deviceListMetadata: {
        senderKeyIndexes: [],
        recipientKeyIndexes: [],
        recipientKeyHash: "",
        recipientTimestamp: Math.floor(Date.now() / 1e3)
      },
      deviceListMetadataVersion: 2,
      messageSecret: (0, import_crypto.randomBytes)(32)
    },
    botForwardedMessage: {
      message: {
        richResponseMessage: {
          submessages: [],
          messageType: 1,
          unifiedResponse: { data: base64Data },
          contextInfo: ctxInfo
        }
      }
    }
  };
  return {
    message: content,
    messageId: (0, import_generics.generateMessageIDV2)()
  };
};
const generateLinkContent = (text, links, quoted, options = {}) => {
  const {
    footer,
    botJid = "867051314767696@bot",
    forwardingScore = 3,
    citations = [],
    proofs = []
  } = options;
  const submessages = [];
  const fullText = footer ? `${text}${footer}` : text;
  submessages.push({ messageType: 2, messageText: fullText });
  const sections = [];
  const inlineEntities = links.map((link, i) => {
    const url = typeof link === "string" ? link : link.url;
    const displayName = typeof link === "object" && link.displayName ? link.displayName : citations[i]?.sourceTitle || `Link ${i + 1}`;
    return {
      key: `IE_${i}`,
      metadata: {
        display_name: displayName,
        is_trusted: false,
        url,
        __typename: "GenAIInlineLinkItem"
      }
    };
  });
  sections.push({
    view_model: {
      primitive: {
        text,
        inline_entities: inlineEntities,
        __typename: "GenAIMarkdownTextUXPrimitive"
      },
      __typename: "GenAISingleLayoutViewModel"
    }
  });
  if (footer) {
    sections.push({
      view_model: {
        primitive: {
          text: footer,
          __typename: "GenAIMarkdownTextUXPrimitive"
        },
        __typename: "GenAISingleLayoutViewModel"
      }
    });
  }
  const responseId = (0, import_crypto.randomUUID)();
  const unifiedData = {
    response_id: responseId,
    sections
  };
  const base64Data = Buffer.from(JSON.stringify(unifiedData)).toString(
    "base64"
  );
  const ctxInfo = {
    forwardingScore,
    isForwarded: true,
    forwardedAiBotMessageInfo: { botJid },
    forwardOrigin: 4,
    botMessageSharingInfo: {
      forwardScore: forwardingScore
    }
  };
  if (quoted?.key) {
    ctxInfo.stanzaId = quoted.key.id;
    ctxInfo.participant = quoted.key.participant || quoted.sender || quoted.key.remoteJid;
    ctxInfo.quotedMessage = quoted.message;
  }
  const messageContextInfo = {
    messageSecret: (0, import_crypto.randomBytes)(32)
  };
  if (citations.length > 0 || proofs.length > 0) {
    const botMetadata = {};
    if (citations.length > 0) {
      botMetadata.richResponseSourcesMetadata = {
        sources: citations.map((c, i) => ({
          provider: 1,
          thumbnailCdnUrl: "",
          sourceProviderUrl: typeof links[i] === "string" ? links[i] : links[i]?.url || "",
          sourceQuery: c.sourceQuery || "",
          faviconCdnUrl: c.faviconCdnUrl || "",
          citationNumber: c.citationNumber ?? i + 1,
          sourceTitle: c.sourceTitle || ""
        }))
      };
    }
    if (proofs.length > 0) {
      botMetadata.verificationMetadata = {
        proofs: proofs.map((p) => ({
          version: p.version || 1,
          useCase: p.useCase || 1,
          signature: p.signature || "",
          certificateChain: p.certificateChain || []
        }))
      };
    }
    messageContextInfo.botMetadata = botMetadata;
  }
  const content = {
    messageContextInfo,
    botForwardedMessage: {
      message: {
        richResponseMessage: {
          messageType: 1,
          submessages,
          unifiedResponse: { data: base64Data },
          contextInfo: ctxInfo
        }
      }
    }
  };
  return {
    message: content,
    messageId: (0, import_generics.generateMessageIDV2)()
  };
};
const generateLinkContentV2 = (text, links, quoted, options = {}) => {
  const { footer, searchEngine = "MAME" } = options;
  const submessages = [];
  const fullText = footer ? `${text}${footer}` : text;
  submessages.push({ messageType: 2, messageText: fullText });
  const sections = [];
  const inlineEntities = links.map((link, i) => {
    const url = typeof link === "string" ? link : link.url;
    const displayName = typeof link === "object" && link.displayName ? link.displayName : `Link ${i + 1}`;
    const sourceDisplayName = typeof link === "object" && link.sourceDisplayName ? link.sourceDisplayName : `Source ${i + 1}`;
    const sourceSubtitle = typeof link === "object" && link.sourceSubtitle ? link.sourceSubtitle : "";
    return {
      key: `IE_${i}`,
      metadata: {
        reference_id: i + 1,
        reference_url: url,
        reference_title: displayName,
        reference_display_name: displayName,
        sources: [
          {
            source_type: "THIRD_PARTY",
            source_display_name: sourceDisplayName,
            source_subtitle: sourceSubtitle,
            source_url: url
          }
        ],
        __typename: "GenAISearchCitationItem"
      }
    };
  });
  sections.push({
    view_model: {
      primitive: {
        text,
        inline_entities: inlineEntities,
        __typename: "GenAIMarkdownTextUXPrimitive"
      },
      __typename: "GenAISingleLayoutViewModel"
    }
  });
  const searchSources = links.map((link, i) => {
    const url = typeof link === "string" ? link : link.url;
    const sourceDisplayName = typeof link === "object" && link.sourceDisplayName ? link.sourceDisplayName : `Source ${i + 1}`;
    const sourceSubtitle = typeof link === "object" && link.sourceSubtitle ? link.sourceSubtitle : "";
    return {
      source_type: "THIRD_PARTY",
      source_display_name: sourceDisplayName,
      source_subtitle: sourceSubtitle,
      source_url: url
    };
  });
  sections.push({
    view_model: {
      primitive: {
        sources: searchSources,
        search_engine: searchEngine,
        __typename: "GenAISearchResultPrimitive"
      },
      __typename: "GenAISingleLayoutViewModel"
    }
  });
  if (footer) {
    sections.push({
      view_model: {
        primitive: {
          text: footer,
          __typename: "GenAIMarkdownTextUXPrimitive"
        },
        __typename: "GenAISingleLayoutViewModel"
      }
    });
  }
  const responseId = (0, import_crypto.randomUUID)();
  const unifiedData = {
    response_id: responseId,
    sections
  };
  const base64Data = Buffer.from(JSON.stringify(unifiedData)).toString(
    "base64"
  );
  const ctxInfo = {
    isForwarded: true,
    forwardOrigin: 4
  };
  if (quoted?.key) {
    ctxInfo.participant = quoted.key.participant || quoted.sender || quoted.key.remoteJid;
    ctxInfo.quotedMessage = quoted.message;
  }
  const content = {
    messageContextInfo: {
      threadId: [],
      messageSecret: (0, import_crypto.randomBytes)(32)
    },
    botForwardedMessage: {
      message: {
        richResponseMessage: {
          messageType: 1,
          submessages,
          unifiedResponse: { data: base64Data },
          contextInfo: ctxInfo
        }
      }
    }
  };
  return {
    message: content,
    messageId: (0, import_generics.generateMessageIDV2)()
  };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BASH_KEYWORDS,
  CodeHighlightType,
  GO_KEYWORDS,
  JS_KEYWORDS,
  LANGUAGE_KEYWORDS,
  LUA_KEYWORDS,
  PYTHON_KEYWORDS,
  RichSubMessageType,
  buildBotForwardedMessage,
  buildRichContextInfo,
  captureUnifiedResponse,
  generateCodeBlockContent,
  generateCodeBlockContentV2,
  generateLatexContent,
  generateLatexImageContent,
  generateLatexInlineImageContent,
  generateLinkContent,
  generateLinkContentV2,
  generateListContent,
  generateRichMessageContent,
  generateTableContent,
  generateTableContentV2,
  generateUnifiedResponseContent,
  toTableMetadataV2,
  tokenizeCode,
  tokenizeCodeV2
});
