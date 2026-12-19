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
var annexb_exports = {};
__export(annexb_exports, {
  AnnexBSplitter: () => AnnexBSplitter,
  NalUnitType: () => NalUnitType,
  joinNalUnits: () => joinNalUnits,
  nalType: () => nalType,
  splitAccessUnits: () => splitAccessUnits,
  splitNalUnits: () => splitNalUnits,
  spsCodec: () => spsCodec
});
module.exports = __toCommonJS(annexb_exports);
var NalUnitType;
(function(NalUnitType2) {
  NalUnitType2[NalUnitType2["Slice"] = 1] = "Slice";
  NalUnitType2[NalUnitType2["SliceDataA"] = 2] = "SliceDataA";
  NalUnitType2[NalUnitType2["SliceDataB"] = 3] = "SliceDataB";
  NalUnitType2[NalUnitType2["SliceDataC"] = 4] = "SliceDataC";
  NalUnitType2[NalUnitType2["Idr"] = 5] = "Idr";
  NalUnitType2[NalUnitType2["Sei"] = 6] = "Sei";
  NalUnitType2[NalUnitType2["Sps"] = 7] = "Sps";
  NalUnitType2[NalUnitType2["Pps"] = 8] = "Pps";
  NalUnitType2[NalUnitType2["AccessUnitDelimiter"] = 9] = "AccessUnitDelimiter";
  NalUnitType2[NalUnitType2["EndOfSequence"] = 10] = "EndOfSequence";
  NalUnitType2[NalUnitType2["EndOfStream"] = 11] = "EndOfStream";
  NalUnitType2[NalUnitType2["Filler"] = 12] = "Filler";
})(NalUnitType || (NalUnitType = {}));
const START_CODE = Buffer.from([0, 0, 1]);
const LONG_START_CODE = Buffer.from([0, 0, 0, 1]);
function nalType(nal) {
  return (nal[0] ?? 0) & 31;
}
function isVcl(type) {
  return type >= NalUnitType.Slice && type <= NalUnitType.Idr;
}
function isFirstSlice(nal) {
  return nal.length > 1 && (nal[1] & 128) !== 0;
}
function trimTrailingZeros(data) {
  let end = data.length;
  while (end > 0 && data[end - 1] === 0)
    end--;
  return end === data.length ? data : data.subarray(0, end);
}
function splitNalUnits(data) {
  const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data.buffer, data.byteOffset, data.byteLength);
  const nals = [];
  let start = buffer.indexOf(START_CODE);
  while (start !== -1) {
    const payload = start + 3;
    const next = buffer.indexOf(START_CODE, payload);
    const nal = trimTrailingZeros(buffer.subarray(payload, next === -1 ? buffer.length : next));
    if (nal.length)
      nals.push(nal);
    start = next;
  }
  return nals;
}
function joinNalUnits(nals) {
  const parts = [];
  for (const nal of nals)
    parts.push(LONG_START_CODE, nal);
  return Buffer.concat(parts);
}
class AnnexBSplitter {
  pending = Buffer.alloc(0);
  /** Offset of the current NAL's payload in `pending`, or -1 before the first start code. */
  nalStart = -1;
  scanFrom = 0;
  current = [];
  currentHasSlice = false;
  sps;
  pps;
  repeatParameterSets;
  constructor(options = {}) {
    this.repeatParameterSets = options.repeatParameterSets ?? true;
  }
  /** Feeds bytes and returns the access units completed by them. */
  push(chunk) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength);
    this.pending = this.pending.length ? Buffer.concat([this.pending, bytes]) : bytes;
    const out = [];
    for (; ; ) {
      const code = this.pending.indexOf(START_CODE, this.scanFrom);
      if (code === -1)
        break;
      if (this.nalStart !== -1) {
        const nal = trimTrailingZeros(this.pending.subarray(this.nalStart, code));
        if (nal.length)
          this.nal(Buffer.from(nal), out);
      }
      this.nalStart = code + 3;
      this.scanFrom = this.nalStart;
    }
    if (this.nalStart !== -1 && this.startsAccessUnit(this.pending.subarray(this.nalStart, this.nalStart + 2))) {
      this.emit(out);
    }
    const keepFrom = this.nalStart === -1 ? Math.max(0, this.pending.length - 2) : this.nalStart;
    this.pending = this.pending.subarray(keepFrom);
    if (this.nalStart !== -1)
      this.nalStart = 0;
    this.scanFrom = Math.max(0, this.pending.length - 2);
    return out;
  }
  /** Ends the stream: returns the last NAL's access unit, if any, and resets the splitter. */
  flush() {
    const out = [];
    if (this.nalStart !== -1) {
      const nal = trimTrailingZeros(this.pending.subarray(this.nalStart));
      if (nal.length)
        this.nal(Buffer.from(nal), out);
    }
    this.emit(out);
    this.pending = Buffer.alloc(0);
    this.nalStart = -1;
    this.scanFrom = 0;
    this.sps = void 0;
    this.pps = void 0;
    return out;
  }
  /**
   * Whether a NAL whose first bytes are `head` begins a new access unit after the current one. A
   * slice needs two bytes to tell; with fewer it is undecided.
   */
  startsAccessUnit(head) {
    if (!this.currentHasSlice || !head.length)
      return false;
    const type = nalType(head);
    if (type === NalUnitType.Slice || type === NalUnitType.SliceDataA || type === NalUnitType.Idr) {
      return head.length > 1 ? isFirstSlice(head) : void 0;
    }
    return type === NalUnitType.AccessUnitDelimiter || type === NalUnitType.Sps || type === NalUnitType.Pps || type === NalUnitType.Sei || type >= 14 && type <= 18;
  }
  nal(nal, out) {
    const type = nalType(nal);
    if (this.startsAccessUnit(nal))
      this.emit(out);
    if (type === NalUnitType.Sps)
      this.sps = nal;
    else if (type === NalUnitType.Pps)
      this.pps = nal;
    if (isVcl(type))
      this.currentHasSlice = true;
    this.current.push(nal);
  }
  emit(out) {
    if (!this.current.length)
      return;
    let nals = this.current;
    this.current = [];
    this.currentHasSlice = false;
    const types = nals.map(nalType);
    const keyframe = types.includes(NalUnitType.Idr);
    if (keyframe && this.repeatParameterSets && this.sps && this.pps) {
      const missing = [];
      if (!types.includes(NalUnitType.Sps))
        missing.push(this.sps);
      if (!types.includes(NalUnitType.Pps))
        missing.push(this.pps);
      if (missing.length) {
        const at = types[0] === NalUnitType.AccessUnitDelimiter ? 1 : 0;
        nals = [...nals.slice(0, at), ...missing, ...nals.slice(at)];
      }
    }
    out.push({ nals, data: joinNalUnits(nals), keyframe });
  }
}
function splitAccessUnits(data, options) {
  const splitter = new AnnexBSplitter(options);
  return [...splitter.push(data), ...splitter.flush()];
}
function spsCodec(sps) {
  if (nalType(sps) !== NalUnitType.Sps || sps.length < 4)
    throw new Error("Not an SPS NAL unit");
  const [profile, constraints, level] = [sps[1], sps[2], sps[3]];
  const hex = (byte) => byte.toString(16).toUpperCase().padStart(2, "0");
  return { profile, constraints, level, codec: `avc1.${hex(profile)}${hex(constraints)}${hex(level)}` };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AnnexBSplitter,
  NalUnitType,
  joinNalUnits,
  nalType,
  splitAccessUnits,
  splitNalUnits,
  spsCodec
});
