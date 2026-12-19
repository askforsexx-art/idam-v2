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
var proto_stream_exports = {};
__export(proto_stream_exports, {
  PROTO_STREAM_EVENT_KINDS: () => PROTO_STREAM_EVENT_KINDS,
  streamProtoFields: () => streamProtoFields
});
module.exports = __toCommonJS(proto_stream_exports);
var import_bytes_shim = require("./bytes-shim.js");
var import_protoscan = require("./protoscan.js");
const PROTO_STREAM_INITIAL_BUFFER_BYTES = 64 * 1024;
const PROTO_STREAM_VARINT_MAX_BYTES = 10;
const PROTO_STREAM_DEFAULT_MAX_FIELD_BYTES = 32 * 1024 * 1024;
const PROTO_STREAM_GROUP_MAX_DEPTH = 64;
const PROTO_STREAM_MAX_DESCENT_DEPTH = 32;
const PROTO_STREAM_EVENT_KINDS = Object.freeze({
  FIELD: "field",
  ENTER: "enter",
  LEAVE: "leave"
});
class ProtoStreamReader {
  iterator;
  buffer;
  readPos = 0;
  writePos = 0;
  markPos = -1;
  consumed = 0;
  constructor(source) {
    this.iterator = source[Symbol.asyncIterator]();
    this.buffer = new Uint8Array(PROTO_STREAM_INITIAL_BUFFER_BYTES);
  }
  get buffered() {
    return this.writePos - this.readPos;
  }
  mark() {
    this.markPos = this.readPos;
  }
  takeMarked() {
    const start = this.markPos;
    this.markPos = -1;
    if (start < 0) {
      return import_bytes_shim.EMPTY_BYTES;
    }
    return this.buffer.subarray(start, this.readPos);
  }
  async ensure(byteLength) {
    while (this.buffered < byteLength) {
      const next = await this.iterator.next();
      if (next.done === true) {
        return false;
      }
      const chunk = (0, import_bytes_shim.toChunkBytes)(next.value);
      if (chunk.byteLength === 0) {
        continue;
      }
      this.reserve(chunk.byteLength);
      this.buffer.set(chunk, this.writePos);
      this.writePos += chunk.byteLength;
    }
    return true;
  }
  tryReadVarint() {
    let value = 0;
    let factor = 1;
    let cursor = this.readPos;
    const limit = Math.min(this.writePos, this.readPos + PROTO_STREAM_VARINT_MAX_BYTES);
    while (cursor < limit) {
      const byte = this.buffer[cursor];
      cursor += 1;
      value += (byte & 127) * factor;
      if ((byte & 128) === 0) {
        this.consumed += cursor - this.readPos;
        this.readPos = cursor;
        return value;
      }
      factor *= 128;
    }
    if (cursor - this.readPos >= PROTO_STREAM_VARINT_MAX_BYTES) {
      throw new Error("varint exceeds the 10 byte protobuf limit");
    }
    return null;
  }
  async readVarint() {
    let value = 0;
    let factor = 1;
    for (let index = 0; index < PROTO_STREAM_VARINT_MAX_BYTES; index += 1) {
      if (this.buffered === 0 && !await this.ensure(1)) {
        throw new Error("unexpected end of protobuf stream while reading varint");
      }
      const byte = this.buffer[this.readPos];
      this.readPos += 1;
      this.consumed += 1;
      value += (byte & 127) * factor;
      if ((byte & 128) === 0) {
        return value;
      }
      factor *= 128;
    }
    throw new Error("varint exceeds the 10 byte protobuf limit");
  }
  tryReadExact(byteLength) {
    if (this.buffered < byteLength) {
      return null;
    }
    const start = this.readPos;
    this.readPos += byteLength;
    this.consumed += byteLength;
    return this.buffer.subarray(start, start + byteLength);
  }
  async readExact(byteLength) {
    if (byteLength === 0) {
      return this.buffer.subarray(this.readPos, this.readPos);
    }
    if (!await this.ensure(byteLength)) {
      throw new Error("unexpected end of protobuf stream");
    }
    const start = this.readPos;
    this.readPos += byteLength;
    this.consumed += byteLength;
    return this.buffer.subarray(start, start + byteLength);
  }
  trySkip(byteLength) {
    if (this.buffered < byteLength) {
      return false;
    }
    this.readPos += byteLength;
    this.consumed += byteLength;
    return true;
  }
  async skip(byteLength) {
    let remaining = byteLength;
    while (remaining > 0) {
      if (this.buffered === 0 && !await this.ensure(1)) {
        throw new Error("unexpected end of protobuf stream");
      }
      const step = Math.min(remaining, this.buffered);
      this.readPos += step;
      this.consumed += step;
      remaining -= step;
    }
  }
  reserve(incomingBytes) {
    if (this.writePos + incomingBytes <= this.buffer.byteLength) {
      return;
    }
    const retainFrom = this.markPos >= 0 ? Math.min(this.markPos, this.readPos) : this.readPos;
    const live = this.writePos - retainFrom;
    if (retainFrom > 0 && live + incomingBytes <= this.buffer.byteLength) {
      this.buffer.copyWithin(0, retainFrom, this.writePos);
      this.readPos -= retainFrom;
      this.writePos -= retainFrom;
      if (this.markPos >= 0) {
        this.markPos -= retainFrom;
      }
      return;
    }
    let grown = this.buffer.byteLength;
    while (grown < live + incomingBytes) {
      grown *= 2;
    }
    const next = new Uint8Array(grown);
    next.set(this.buffer.subarray(retainFrom, this.writePos));
    this.readPos -= retainFrom;
    this.writePos -= retainFrom;
    if (this.markPos >= 0) {
      this.markPos -= retainFrom;
    }
    this.buffer = next;
  }
}
async function streamProtoFields(source, onEvent, options = {}) {
  const maxFieldBytes = options.maxFieldBytes ?? PROTO_STREAM_DEFAULT_MAX_FIELD_BYTES;
  if (!Number.isSafeInteger(maxFieldBytes) || maxFieldBytes <= 0) {
    throw new Error(`invalid max field bytes limit: ${maxFieldBytes}`);
  }
  const shouldDescend = options.shouldDescend;
  const reader = new ProtoStreamReader(source);
  const stack = [];
  let value = import_bytes_shim.EMPTY_BYTES;
  let varintValue = 0;
  while (true) {
    while (stack.length > 0 && reader.consumed >= stack[stack.length - 1].endOffset) {
      const frame = stack[stack.length - 1];
      if (reader.consumed > frame.endOffset) {
        throw new Error("protobuf field overran its declared length");
      }
      stack.length -= 1;
      const pending2 = onEvent({
        kind: PROTO_STREAM_EVENT_KINDS.LEAVE,
        fieldNumber: frame.fieldNumber,
        depth: stack.length
      });
      if (pending2) {
        await pending2;
      }
    }
    if (reader.buffered === 0 && !await reader.ensure(1)) {
      if (stack.length > 0) {
        throw new Error("unexpected end of protobuf stream inside a nested field");
      }
      return;
    }
    const depth = stack.length;
    const parentEnd = stack.length > 0 ? stack[stack.length - 1].endOffset : null;
    reader.mark();
    const tag = reader.tryReadVarint() ?? await reader.readVarint();
    assertWithinFrame(reader.consumed, parentEnd);
    const fieldNumber = Math.floor(tag / 8);
    const wireType = tag & 7;
    if (fieldNumber < 1) {
      throw new Error(`invalid protobuf field number ${fieldNumber}`);
    }
    if (wireType === import_protoscan.PROTO_WIRE_TYPES.LEN) {
      const byteLength = reader.tryReadVarint() ?? await reader.readVarint();
      assertWithinFrame(reader.consumed, parentEnd);
      if (!Number.isSafeInteger(byteLength) || byteLength < 0) {
        throw new Error(`invalid protobuf length-delimited field length ${byteLength}`);
      }
      if (parentEnd !== null && reader.consumed + byteLength > parentEnd) {
        throw new Error("protobuf field length exceeds its parent field");
      }
      if (shouldDescend?.(fieldNumber, depth, byteLength) === true) {
        if (stack.length >= PROTO_STREAM_MAX_DESCENT_DEPTH) {
          throw new Error(`protobuf descent exceeds the ${PROTO_STREAM_MAX_DESCENT_DEPTH} level limit`);
        }
        reader.takeMarked();
        stack[stack.length] = { fieldNumber, endOffset: reader.consumed + byteLength };
        const pending2 = onEvent({
          kind: PROTO_STREAM_EVENT_KINDS.ENTER,
          fieldNumber,
          depth,
          byteLength
        });
        if (pending2) {
          await pending2;
        }
        continue;
      }
      if (byteLength > maxFieldBytes) {
        throw new Error(`protobuf field ${fieldNumber} of ${byteLength} bytes exceeds the ${maxFieldBytes} byte limit`);
      }
      value = reader.tryReadExact(byteLength) ?? await reader.readExact(byteLength);
      varintValue = 0;
    } else if (wireType === import_protoscan.PROTO_WIRE_TYPES.VARINT) {
      value = import_bytes_shim.EMPTY_BYTES;
      varintValue = reader.tryReadVarint() ?? await reader.readVarint();
      assertWithinFrame(reader.consumed, parentEnd);
    } else if (wireType === import_protoscan.PROTO_WIRE_TYPES.FIXED64 || wireType === import_protoscan.PROTO_WIRE_TYPES.FIXED32) {
      const width = wireType === import_protoscan.PROTO_WIRE_TYPES.FIXED64 ? 8 : 4;
      assertWithinFrame(reader.consumed + width, parentEnd);
      if (!reader.trySkip(width)) {
        await reader.skip(width);
      }
      value = import_bytes_shim.EMPTY_BYTES;
      varintValue = 0;
    } else if (wireType === import_protoscan.PROTO_WIRE_TYPES.START_GROUP) {
      reader.takeMarked();
      await skipStreamGroup(reader);
      continue;
    } else if (wireType === import_protoscan.PROTO_WIRE_TYPES.END_GROUP) {
      throw new Error("unmatched protobuf end-group field");
    } else {
      throw new Error(`unsupported protobuf wire type ${wireType}`);
    }
    const pending = onEvent({
      kind: PROTO_STREAM_EVENT_KINDS.FIELD,
      fieldNumber,
      wireType,
      depth,
      value,
      raw: reader.takeMarked(),
      varintValue
    });
    if (pending) {
      await pending;
    }
  }
}
function assertWithinFrame(consumed, parentEnd) {
  if (parentEnd !== null && consumed > parentEnd) {
    throw new Error("protobuf field overran its parent field");
  }
}
async function skipStreamGroup(reader, depth = 0) {
  if (depth >= PROTO_STREAM_GROUP_MAX_DEPTH) {
    throw new Error("protobuf group nesting exceeds supported depth");
  }
  while (true) {
    if (reader.buffered === 0 && !await reader.ensure(1)) {
      throw new Error("unexpected end of protobuf stream while skipping group");
    }
    const tag = reader.tryReadVarint() ?? await reader.readVarint();
    const wireType = tag & 7;
    if (wireType === import_protoscan.PROTO_WIRE_TYPES.END_GROUP) {
      return;
    }
    if (wireType === import_protoscan.PROTO_WIRE_TYPES.VARINT) {
      reader.tryReadVarint() ?? await reader.readVarint();
    } else if (wireType === import_protoscan.PROTO_WIRE_TYPES.FIXED64) {
      await reader.skip(8);
    } else if (wireType === import_protoscan.PROTO_WIRE_TYPES.FIXED32) {
      await reader.skip(4);
    } else if (wireType === import_protoscan.PROTO_WIRE_TYPES.LEN) {
      await reader.skip(reader.tryReadVarint() ?? await reader.readVarint());
    } else if (wireType === import_protoscan.PROTO_WIRE_TYPES.START_GROUP) {
      await skipStreamGroup(reader, depth + 1);
    } else {
      throw new Error(`unsupported protobuf wire type ${wireType}`);
    }
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  PROTO_STREAM_EVENT_KINDS,
  streamProtoFields
});
