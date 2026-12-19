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
var use_mongo_auth_state_exports = {};
__export(use_mongo_auth_state_exports, {
  useMongoAuthState: () => useMongoAuthState
});
module.exports = __toCommonJS(use_mongo_auth_state_exports);
var import_auth_store = require("./auth-store.js");
async function useMongoAuthState(opts = {}) {
  const session = opts.session ?? "default";
  let collection = opts.collection;
  let client;
  if (!collection) {
    let db = opts.db;
    if (!db) {
      if (!opts.uri) {
        throw new Error("useMongoAuthState needs a collection, a db, or a uri");
      }
      const mongodb = await (0, import_auth_store.loadOptionalModule)("mongodb", "useMongoAuthState");
      client = new mongodb.MongoClient(opts.uri, opts.clientOptions);
      await client.connect();
      db = client.db(opts.dbName);
    }
    collection = db.collection(opts.collectionName ?? "baileys_auth");
  }
  await collection.createIndex({ session: 1, type: 1, id: 1 }, { unique: true });
  const store = {
    read: async (type, id) => {
      const doc = await collection.findOne({ session, type, id });
      return doc?.value ?? null;
    },
    readMany: async (type, ids) => {
      if (!ids.length) {
        return {};
      }
      const docs = await collection.find({ session, type, id: { $in: ids } }).toArray();
      const rows = {};
      for (const doc of docs) {
        rows[doc.id] = doc.value;
      }
      return rows;
    },
    write: async (type, id, value) => {
      await collection.updateOne({ session, type, id }, { $set: { value } }, { upsert: true });
    },
    apply: async (writes, removals) => {
      const operations = [];
      for (const entry of writes) {
        operations.push({
          updateOne: {
            filter: { session, type: entry.type, id: entry.id },
            update: { $set: { value: entry.value } },
            upsert: true
          }
        });
      }
      for (const entry of removals) {
        operations.push({
          deleteOne: {
            filter: { session, type: entry.type, id: entry.id }
          }
        });
      }
      await collection.bulkWrite(operations, { ordered: false });
    },
    clear: async () => {
      await collection.deleteMany({ session });
    },
    close: async () => {
      await client?.close();
    }
  };
  return (0, import_auth_store.makeAuthStateFromStore)(store);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  useMongoAuthState
});
