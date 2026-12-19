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
var connection_exports = {};
__export(connection_exports, {
  RELAY_CHANNEL_LABEL: () => RELAY_CHANNEL_LABEL,
  RELAY_CHANNEL_OPTIONS: () => RELAY_CHANNEL_OPTIONS,
  openRelay: () => openRelay
});
module.exports = __toCommonJS(connection_exports);
const RELAY_CHANNEL_LABEL = "pre-negotiated";
const RELAY_CHANNEL_OPTIONS = { negotiated: true, id: 0, maxRetransmits: 0 };
function openRelay(events, { timeoutMs = 1e4 }, start, cleanup) {
  return new Promise((resolve, reject) => {
    let closed = false;
    let opened = false;
    const finish = (reason) => {
      if (closed)
        return;
      closed = true;
      clearTimeout(timer);
      if (!opened)
        reject(new Error(reason ?? "Relay channel closed before opening"));
      try {
        cleanup();
      } finally {
        events.onClose(reason);
      }
    };
    const timer = setTimeout(() => finish("Timed out opening the relay channel"), timeoutMs);
    const connection = {
      get closed() {
        return closed;
      },
      open(send, bufferedAmount) {
        if (closed || opened)
          return;
        opened = true;
        clearTimeout(timer);
        resolve({
          send(packet) {
            if (!closed)
              send(packet);
          },
          close: () => finish(),
          bufferedAmount: () => closed || !bufferedAmount ? 0 : bufferedAmount()
        });
      },
      packet(packet) {
        if (!closed)
          events.onPacket(packet);
      },
      fail: finish,
      close: () => finish()
    };
    void start(connection).catch(() => finish("Could not negotiate the relay connection"));
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  RELAY_CHANNEL_LABEL,
  RELAY_CHANNEL_OPTIONS,
  openRelay
});
