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
var sender_key_memory_exports = {};
__export(sender_key_memory_exports, {
  commitSenderKeyDelivery: () => commitSenderKeyDelivery,
  deliveredSenderKeyJids: () => deliveredSenderKeyJids,
  pickSenderKeyRecipients: () => pickSenderKeyRecipients,
  senderKeyResetSummary: () => senderKeyResetSummary
});
module.exports = __toCommonJS(sender_key_memory_exports);
const pickSenderKeyRecipients = (devices, senderKeyMap, { force = false, skip } = {}) => {
  const recipients = [];
  for (const device of devices) {
    const deviceJid = device?.jid;
    if (!deviceJid) {
      continue;
    }
    if (!force && senderKeyMap[deviceJid]) {
      continue;
    }
    if (skip && skip(device)) {
      continue;
    }
    recipients.push(deviceJid);
  }
  return recipients;
};
const deliveredSenderKeyJids = (nodes) => {
  const delivered = /* @__PURE__ */ new Set();
  for (const node of nodes || []) {
    const jid = node?.attrs?.jid;
    if (jid) {
      delivered.add(jid);
    }
  }
  return delivered;
};
const senderKeyResetSummary = (stored, jid) => {
  const devices = Object.keys(stored?.[jid] || {});
  return { jid, cleared: devices.length, devices };
};
const commitSenderKeyDelivery = (senderKeyMap, recipients, nodes) => {
  const delivered = deliveredSenderKeyJids(nodes);
  const marked = [];
  const skipped = [];
  for (const jid of recipients) {
    if (delivered.has(jid)) {
      senderKeyMap[jid] = true;
      marked.push(jid);
    } else {
      delete senderKeyMap[jid];
      skipped.push(jid);
    }
  }
  return { marked, skipped };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  commitSenderKeyDelivery,
  deliveredSenderKeyJids,
  pickSenderKeyRecipients,
  senderKeyResetSummary
});
