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
var useNekoDBAuth_exports = {};
__export(useNekoDBAuth_exports, {
  useNekoDBAuth: () => useNekoDBAuth
});
module.exports = __toCommonJS(useNekoDBAuth_exports);
var import_auth_utils = require("./auth-utils.js");
var import_generics = require("./generics.js");
async function useNekoDBAuth(db, collectionName = "baileys_kurosaki_auth") {
  if (!db || typeof db.collection !== "function") {
    throw new Error(
      "useNekoDBAuth: argumen pertama harus instance NekoDB yang terkoneksi"
    );
  }
  const col = db.collection(collectionName).helper();
  const writeData = async (data, key) => {
    const value = JSON.stringify(data, import_generics.BufferJSON.replacer);
    await col.upsert(
      { k: key },
      {
        k: key,
        v: value
      }
    );
  };
  const readData = async (key) => {
    const doc = await col.findOne({ k: key });
    if (!doc || doc.v == null) {
      return null;
    }
    try {
      return JSON.parse(doc.v, import_generics.BufferJSON.reviver);
    } catch (error) {
      throw new Error(`useNekoDBAuth: data auth '${key}' rusak: ${error.message}`, { cause: error });
    }
  };
  const removeData = async (key) => {
    await col.deleteWhere({ k: key });
  };
  const creds = await readData("creds") || (0, import_auth_utils.initAuthCreds)();
  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          const data = {};
          await Promise.all(
            ids.map(async (id) => {
              let value = await readData(`${type}-${id}`);
              if (type === "app-state-sync-key" && value) {
                value = proto.Message.AppStateSyncKeyData.fromObject(
                  value
                );
              }
              data[id] = value;
            })
          );
          return data;
        },
        set: async (data) => {
          const tasks = [];
          for (const category in data) {
            const entries = data[category];
            for (const id in entries) {
              const value = entries[id];
              const key = `${category}-${id}`;
              tasks.push(
                value !== null && value !== void 0 ? writeData(value, key) : removeData(key)
              );
            }
          }
          await Promise.all(tasks);
        }
      }
    },
    saveCreds: async () => {
      await writeData(creds, "creds");
    },
    clearAuth: async () => {
      await db.deleteCollection(collectionName);
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  useNekoDBAuth
});
