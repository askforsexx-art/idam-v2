"use strict";
 ;
const crypto = require("crypto");
 
function generateCallId() {
  return crypto.randomBytes(16).toString("hex").toUpperCase();
}
module.exports = { generateCallId };
