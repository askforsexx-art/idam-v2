"use strict";
/* Ported from Rafz Baileys lib/Utils/safe-json.js (MIT). */;
function safeJsonParse(str, fallback = null) {
  try { return JSON.parse(str); } catch (_) { return fallback; }
}
function safeJsonStringify(obj, space) {
  try { return JSON.stringify(obj, null, space); } catch (_) { return "null"; }
}
module.exports = { safeJsonParse, safeJsonStringify };
