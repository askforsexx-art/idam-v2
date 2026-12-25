"use strict";
/* Ported from Rafz Baileys lib/Utils/call-id.js (MIT). */;
const crypto = require("crypto");
/** Generate uppercase hex call id (16 bytes). */
function generateCallId() {
  return crypto.randomBytes(16).toString("hex").toUpperCase();
}
module.exports = { generateCallId };
