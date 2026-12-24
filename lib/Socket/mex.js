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
var stdin_exports = {};
__export(stdin_exports, {
  executeWMexQuery: () => executeWMexQuery
});
module.exports = __toCommonJS(stdin_exports);
var import_boom = require("@hapi/boom");
var import_fs = require("fs");
var import_path = require("path");
var import_WABinary = require("../WABinary/index.js");
var import_mex_argo = require("../Utils/mex-argo/index.js");
const dumpedArgoOps =   new Set();
const wMexQuery = (variables, queryId, query, generateMessageTag) => {
  return query({
    tag: "iq",
    attrs: {
      id: generateMessageTag(),
      type: "get",
      to: import_WABinary.S_WHATSAPP_NET,
      xmlns: "w:mex"
    },
    content: [
      {
        tag: "query",
        attrs: { query_id: queryId },
        content: Buffer.from(JSON.stringify({ variables }), "utf-8")
      }
    ]
  });
};
const decodeArgoResult = (content, ...opNames) => {
  const bytes = typeof content === "string" ? Buffer.from(content, "binary") : content;
  let wire;
  for (const opName of opNames) {
    if (!opName) continue;
    wire = (0, import_mex_argo.resolveMexArgoWireType)(String(opName));
    if (wire) break;
  }
  if (!wire) {
    try {
      return (0, import_mex_argo.decodeMexArgoResponse)(bytes, null);
    } catch {
    }
    const opName = opNames.find(Boolean) || "unknown";
    let dumpFile = "";
    try {
      if (!dumpedArgoOps.has(opName)) {
        dumpedArgoOps.add(opName);
        const dir = (0, import_path.join)(process.cwd(), "mex-argo-dump");
        (0, import_fs.mkdirSync)(dir, { recursive: true });
        dumpFile = (0, import_path.join)(dir, `${String(opName).replace(/[^\w.-]/g, "_")}-${Date.now()}.b64`);
        (0, import_fs.writeFileSync)(dumpFile, Buffer.from(bytes).toString("base64"));
      }
    } catch {
    }
    throw new import_boom.Boom(`mex/${opName} argo response has no known wire type; register one with registerMexArgoWireType('${opName}', ...)`, { statusCode: 400, data: { opName, argoDump: dumpFile || void 0 } });
  }
  return (0, import_mex_argo.decodeMexArgoResponse)(bytes, wire);
};
const executeWMexQuery = async (variables, queryId, dataPath, query, generateMessageTag, opName) => {
  const result = await wMexQuery(variables, queryId, query, generateMessageTag);
  const child = (0, import_WABinary.getBinaryNodeChild)(result, "result");
  if (child?.content) {
    const data = child.attrs?.format === "argo" || (0, import_mex_argo.isBinaryArgoPayload)(child.content) ? decodeArgoResult(child.content, opName, dataPath, queryId) : JSON.parse(child.content.toString());
    if (data.errors && data.errors.length > 0) {
      const errorMessages = data.errors.map((err) => err.message || "Unknown error").join(", ");
      const firstError = data.errors[0];
      const errorCode = firstError.extensions?.error_code || 400;
      throw new import_boom.Boom(`GraphQL server error: ${errorMessages}`, { statusCode: errorCode, data: firstError });
    }
    let response = dataPath ? data?.data?.[dataPath] : data?.data;
    if (typeof response === "undefined" && dataPath && data?.data) {
      const keys = Object.keys(data.data);
      if (keys.length === 1) {
        response = data.data[keys[0]];
      }
    }
    if (typeof response !== "undefined") {
      return response;
    }
  }
  const action = (dataPath || "").startsWith("xwa2_") ? dataPath.substring(5).replace(/_/g, " ") : dataPath?.replace(/_/g, " ");
  throw new import_boom.Boom(`Failed to ${action}, unexpected response structure: ${JSON.stringify(result, null, 2)}`, { statusCode: 400, data: result });
};


0 && (module.exports = {
  executeWMexQuery
});
