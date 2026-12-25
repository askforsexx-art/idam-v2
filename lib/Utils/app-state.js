// Adapted from scrlxrd-baileys (MIT) for IDAM-Baileys Batch J-13.
// applyAppStatePage applies one app-state page (snapshot + patches) to an
// LT-Hash state, collecting sync keys up-front, verifying MACs through the
// native decoders, and returning the new state plus decoded mutations and
// (for the 'regular' collection) ordered deviceAgent/agentChatAssignment
// assignments. The original used baileys-core WASM processors; this version
// runs on the same pure-JS decoders as lib/Socket/chats.js
// (decodeSyncdSnapshot / decodePatches), so operation tags default to SET
// where the WASM batch carried per-record operations.
'use strict';

const { Boom } = require('@hapi/boom');
const { proto } = require('../../WAProto');
const {
  decodeSyncdSnapshot,
  decodePatches,
  downloadExternalPatch,
} = require('./chat-utils');
const { toNumber } = require('./generics');

class LTHashMismatchError extends Error {
  constructor(collection, version) {
    super(`LTHash mismatch applying app-state collection "${collection}" at version ${version}`);
    this.name = 'LTHashMismatchError';
    this.collection = collection;
    this.version = version;
  }
}

const SET_OPERATION = proto.SyncdMutation?.SyncdOperation?.SET ?? 1;

async function applyAppStatePage(name, page, initial, getKeys, options = {}, host, verification = {}, minimumVersion = initial.version) {
  const keyIds = new Set();
  const addKey = (keyId) => {
    if (keyId?.id?.length)
      keyIds.add(Buffer.from(keyId.id).toString('base64'));
  };

  const rawPatches = page.patches ?? [];
  const patches = await Promise.all(rawPatches.map(async (patch) => {
    const mutations = patch.externalMutations
      ? [
          ...(patch.mutations ?? []),
          ...((await downloadExternalPatch(patch.externalMutations, options)).mutations ?? []),
        ]
      : (patch.mutations ?? []);
    for (const mutation of mutations)
      addKey(mutation.record?.keyId);
    if (verification.patch)
      addKey(patch.keyId);
    return { ...patch, mutations };
  }));

  if (page.snapshot) {
    if (verification.snapshot)
      addKey(page.snapshot.keyId);
    for (const record of page.snapshot.records ?? [])
      addKey(record.keyId);
  }

  const ids = [...keyIds];
  const storedKeys = ids.length ? await getKeys(ids) : {};
  const keys = new Map();
  for (const id of ids) {
    const entry = storedKeys[id];
    const bytes = entry?.keyData ?? entry;
    if (bytes?.length)
      keys.set(id, bytes);
  }
  const getAppStateSyncKey = async (base64Id) => {
    const keyData = keys.get(base64Id);
    return keyData ? { keyData } : undefined;
  };

  const mutations = {};
  const assignments = [];
  let historicalAssignments = 0;
  let state = { ...initial, indexValueMap: { ...initial.indexValueMap } };

  const ingest = (mutationMap, fresh) => {
    for (const [indexStr, mutation] of Object.entries(mutationMap || {})) {
      const parts = mutation.index ?? (() => { try { return JSON.parse(indexStr); } catch { return null; } })();
      if (!parts)
        continue;
      if (name === 'regular' && (parts[0] === 'deviceAgent' || parts[0] === 'agentChatAssignment')) {
        const operation = mutation.operation ?? SET_OPERATION;
        assignments.push({ syncAction: mutation.syncAction, index: parts, operation });
        if (!fresh)
          historicalAssignments++;
      } else if (fresh) {
        mutations[indexStr] = { syncAction: mutation.syncAction, index: parts };
      }
    }
  };

  const logger = options.logger || { trace() {}, debug() {}, info() {}, warn() {}, error() {} };

  try {
    if (page.snapshot) {
      const snapshot = page.snapshot;
      const { state: newState, mutationMap } = await decodeSyncdSnapshot(
        name,
        snapshot,
        getAppStateSyncKey,
        minimumVersion,
        verification.snapshot,
      );
      ingest(mutationMap, newState.version > minimumVersion);
      state = newState;
    }
    if (patches.length) {
      const { state: newState, mutationMap } = await decodePatches(
        name,
        patches,
        state,
        getAppStateSyncKey,
        options,
        minimumVersion,
        logger,
        verification.patch,
      );
      ingest(mutationMap, newState.version > minimumVersion);
      state = newState;
    }
  } catch (error) {
    if (error instanceof Error && /failed to find key/.test(error.message || '')) {
      throw new Boom('app-state sync key is missing', { data: { isMissingKey: true } });
    }
    if (error instanceof Error && /LTHash|HMAC|Invalid patch mac|failed to verify/i.test(error.message || '')) {
      throw new LTHashMismatchError(name, state.version);
    }
    throw error;
  }

  return { state, mutations, assignments, historicalAssignments };
}

module.exports = {
  applyAppStatePage,
  LTHashMismatchError,
};
