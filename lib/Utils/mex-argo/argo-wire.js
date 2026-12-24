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
var argo_wire_exports = {};
__export(argo_wire_exports, {
  isLabeledArgoWire: () => isLabeledArgoWire,
  listMexArgoWireTypeNames: () => listMexArgoWireTypeNames,
  registerMexArgoWireType: () => registerMexArgoWireType,
  resolveMexArgoWireType: () => resolveMexArgoWireType
});
module.exports = __toCommonJS(argo_wire_exports);
var import_argo_wire_types = require("./argo-wire-types.js");
function isLabeledArgoWire(wire) {
  switch (wire.type) {
    case "STRING":
    case "BYTES":
    case "BOOLEAN":
    case "ARRAY":
    case "NULLABLE":
      return true;
    case "BLOCK":
      return isLabeledArgoWire(wire.of);
    default:
      return false;
  }
}
const SCALAR_TOKENS = Object.freeze({
  S: { type: "STRING" },
  B: { type: "BOOLEAN" },
  I: { type: "VARINT" },
  F: { type: "FLOAT64" },
  Y: { type: "BYTES" },
  D: { type: "DESC" },
  E: { type: "ERROR" },
  P: { type: "PATH" },
  X: { type: "EXTENSIONS" }
});
let pool = null;
function poolEntry(index) {
  pool ??= import_argo_wire_types.WA_MEX_ARGO_WIRE_POOL.split("|");
  const value = pool[index];
  if (value === void 0)
    throw new Error(`mex argo: wire pool index ${index} is out of range`);
  return value;
}
function readPoolRef(cursor) {
  const start = cursor.pos;
  while (cursor.pos < cursor.stream.length) {
    const char = cursor.stream[cursor.pos];
    if (char === ";" || char === "?")
      break;
    cursor.pos++;
  }
  return poolEntry(Number.parseInt(cursor.stream.slice(start, cursor.pos), 36));
}
function readCount(cursor) {
  const start = cursor.pos;
  while (cursor.stream[cursor.pos] !== ";") {
    if (cursor.pos >= cursor.stream.length)
      throw new Error("mex argo: unterminated wire count");
    cursor.pos++;
  }
  const value = Number.parseInt(cursor.stream.slice(start, cursor.pos), 10);
  cursor.pos++;
  return value;
}
function expandArgoWire(cursor) {
  const token = cursor.stream[cursor.pos++];
  const scalar = SCALAR_TOKENS[token];
  if (scalar)
    return scalar;
  switch (token) {
    case "?":
      return { type: "NULLABLE", of: expandArgoWire(cursor) };
    case "*":
      return { type: "ARRAY", of: expandArgoWire(cursor) };
    case "f":
      return { type: "FIXED", length: readCount(cursor) };
    case "b":
    case "n": {
      const key = readPoolRef(cursor);
      cursor.pos++;
      return { type: "BLOCK", of: expandArgoWire(cursor), key, dedupe: token === "b" };
    }
    case "r": {
      const count = readCount(cursor);
      const fields = new Array(count);
      for (let i = 0; i < count; i++) {
        const name = readPoolRef(cursor);
        const omittable = cursor.stream[cursor.pos++] === "?";
        fields[i] = { name, of: expandArgoWire(cursor), omittable };
      }
      return { type: "RECORD", fields };
    }
    default:
      throw new Error(`mex argo: unknown wire type token '${token}'`);
  }
}
const registered =   new Map();
const nullableStringWire = (key) => ({ type: "NULLABLE", of: { type: "BLOCK", of: { type: "STRING" }, key, dedupe: true } });
const nullableRecordWire = (fields) => ({
  type: "NULLABLE",
  of: { type: "RECORD", fields: fields.map(([name, of, omittable = true]) => ({ name, of, omittable })) }
});
const textObjectWire = () => nullableRecordWire([
  ["id", nullableStringWire("ID"), false],
  ["text", nullableStringWire("String"), false],
  ["update_time", nullableStringWire("String"), false]
]);
const mediaObjectWire = () => nullableRecordWire([
  ["id", nullableStringWire("ID"), false],
  ["type", nullableStringWire("XWA2PictureType"), false],
  ["direct_path", nullableStringWire("String"), false]
]);
const newsletterWireSchema = (withSubscribersCount) => {
  const thread = [
    ["creation_time", nullableStringWire("String"), true],
    ["name", textObjectWire(), true],
    ["picture", mediaObjectWire(), true],
    ["preview", mediaObjectWire(), true],
    ["description", textObjectWire(), true],
    ["invite", nullableStringWire("String"), true],
    ["handle", nullableStringWire("String"), true]
  ];
  if (withSubscribersCount) thread.push(["subscribers_count", nullableStringWire("String"), true]);
  thread.push(
    ["verification", nullableStringWire("XWA2NewsletterVerifyState"), true],
    ["settings", nullableRecordWire([
      ["reaction_codes", nullableRecordWire([["value", nullableStringWire("XWA2NewsletterReactionCodesSettingValue"), false]]), false]
    ]), true]
  );
  return nullableRecordWire([
    ["id", nullableStringWire("ID"), false],
    ["state", nullableRecordWire([["type", nullableStringWire("XWA2NewsletterStateType"), false]]), true],
    ["thread_metadata", nullableRecordWire(thread), false],
    ["viewer_metadata", nullableRecordWire([
      ["mute", nullableStringWire("XWA2NewsletterMuteSetting"), false],
      ["role", nullableStringWire("XWA2NewsletterRole"), false]
    ]), true]
  ]);
};
const mexEnvelopeWire = (dataWire) => ({
  type: "RECORD",
  fields: [
    { name: "data", of: dataWire, omittable: false },
    { name: "errors", of: { type: "ARRAY", of: { type: "ERROR" } }, omittable: true },
    { name: "extensions", of: { type: "EXTENSIONS" }, omittable: true }
  ]
});
const DEFAULT_MEX_WIRE_SCHEMAS = Object.freeze({
  "6563316087068696": mexEnvelopeWire(nullableRecordWire([["xwa2_newsletter", newsletterWireSchema(true), false]])),
  "6388546374527196": mexEnvelopeWire(nullableRecordWire([["xwa2_newsletter_subscribed", { type: "NULLABLE", of: { type: "ARRAY", of: newsletterWireSchema(false) } }, false]])),
  "9783111038412085": mexEnvelopeWire(nullableRecordWire([["xwa2_newsletter_subscribers", { type: "NULLABLE", of: { type: "DESC" } }, false]])),
  "23983697327930364": mexEnvelopeWire(nullableRecordWire([["xwa2_fetch_account_reachout_timelock", {
    type: "RECORD",
    fields: [
      { name: "is_active", of: { type: "BOOLEAN" }, omittable: false },
      { name: "time_enforcement_ends", of: nullableStringWire("String"), omittable: true },
      { name: "enforcement_type", of: nullableStringWire("XWA2ReachoutTimelockType"), omittable: true }
    ]
  }, false]]))
});
for (const [schemaKey, schemaWire] of Object.entries(DEFAULT_MEX_WIRE_SCHEMAS)) {
  registered.set(schemaKey, schemaWire);
}
registered.set("xwa2_newsletter", DEFAULT_MEX_WIRE_SCHEMAS["6563316087068696"]);
registered.set("xwa2_newsletter_subscribed", DEFAULT_MEX_WIRE_SCHEMAS["6388546374527196"]);
registered.set("xwa2_newsletter_subscribers", DEFAULT_MEX_WIRE_SCHEMAS["9783111038412085"]);
registered.set("xwa2_fetch_account_reachout_timelock", DEFAULT_MEX_WIRE_SCHEMAS["23983697327930364"]);
const expanded =   new Map();
function loadBundled(opName) {
  const cached = expanded.get(opName);
  if (cached)
    return cached;
  const stream = import_argo_wire_types.WA_MEX_ARGO_WIRE_TYPES[opName];
  if (stream === void 0)
    return null;
  const cursor = { stream, pos: 0 };
  const wire = expandArgoWire(cursor);
  if (cursor.pos !== stream.length) {
    throw new Error(`mex argo: wire stream for ${opName} has trailing tokens`);
  }
  expanded.set(opName, wire);
  return wire;
}
function registerMexArgoWireType(opName, wire) {
  registered.set(opName, wire);
}
function resolveMexArgoWireType(opName) {
  return registered.get(opName) ?? loadBundled(opName);
}
function listMexArgoWireTypeNames() {
  return [...  new Set([...Object.keys(import_argo_wire_types.WA_MEX_ARGO_WIRE_TYPES), ...registered.keys()])].sort();
}


0 && (module.exports = {
  isLabeledArgoWire,
  listMexArgoWireTypeNames,
  registerMexArgoWireType,
  resolveMexArgoWireType
});
