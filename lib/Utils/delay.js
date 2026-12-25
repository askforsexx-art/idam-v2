"use strict";
// Ported from rafz Utils/delay (MIT) — batch J-11 leftover harvest.

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
module.exports = { delay };
