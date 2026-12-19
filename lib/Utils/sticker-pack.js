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
var sticker_pack_exports = {};
__export(sticker_pack_exports, {
  makeStickerPack: () => makeStickerPack
});
module.exports = __toCommonJS(sticker_pack_exports);
const DEFAULT_EMOJIS = [
  "\u{1F600}",
  "\u{1F602}",
  "\u{1F60D}",
  "\u{1F525}",
  "\u{1F44D}",
  "\u{1F389}",
  "\u{1F60E}",
  "\u{1F929}",
  "\u{1F4AF}",
  "\u{1F973}"
];
const normalizeSticker = (entry, index) => {
  if (Buffer.isBuffer(entry) || entry && typeof entry === "object" && "url" in entry && !("sticker" in entry)) {
    return {
      sticker: entry,
      emojis: [DEFAULT_EMOJIS[index % DEFAULT_EMOJIS.length]],
      accessibilityLabel: ""
    };
  }
  return {
    sticker: entry.sticker || entry.data,
    emojis: entry.emojis || [DEFAULT_EMOJIS[index % DEFAULT_EMOJIS.length]],
    accessibilityLabel: entry.accessibilityLabel || ""
  };
};
const makeStickerPack = ({
  name,
  publisher = "Cloud AI",
  description = "",
  packId,
  stickers = [],
  cover,
  contextInfo
} = {}) => {
  if (!name) throw new Error("makeStickerPack: name is required");
  if (!stickers.length)
    throw new Error("makeStickerPack: at least one sticker is required");
  const normalizedStickers = stickers.map(normalizeSticker);
  const resolvedCover = cover ?? normalizedStickers[0].sticker;
  return {
    stickerPack: {
      name,
      publisher,
      description,
      ...packId ? { packId } : {},
      stickers: normalizedStickers,
      cover: resolvedCover
    },
    ...contextInfo ? { contextInfo } : {}
  };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  makeStickerPack
});
