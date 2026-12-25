// Clean-room implementation (semantics from baileys-antiban persist /
// stateAdapter, MIT) for IDAM-Baileys Batch J-13. Small JSON state
// persistence with debounced atomic writes, for guardian-style module state.
'use strict';

const fs = require('fs');
const path = require('path');

class MemoryStateAdapter {
  constructor(initial = null) {
    this.data = initial;
  }
  async load() {
    return this.data ? JSON.parse(JSON.stringify(this.data)) : null;
  }
  async save(data) {
    this.data = data ? JSON.parse(JSON.stringify(data)) : null;
  }
  async clear() {
    this.data = null;
  }
}

class FileStateAdapter {
  constructor(filePath, options = {}) {
    if (!filePath)
      throw new Error('FileStateAdapter: filePath is required');
    this.filePath = filePath;
    this.debounceMs = options.debounceMs ?? 250;
    this.pending = null;
    this.timer = null;
    this.waiters = [];
  }
  async load() {
    try {
      const raw = await fs.promises.readFile(this.filePath, 'utf8');
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  save(data) {
    this.pending = data;
    return new Promise((resolve) => {
      this.waiters.push(resolve);
      if (this.timer)
        clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.flush().then(() => {
          const waiters = this.waiters.splice(0);
          for (const w of waiters) w();
        });
      }, this.debounceMs);
    });
  }
  async flush() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.pending === null)
      return;
    const data = this.pending;
    this.pending = null;
    const dir = path.dirname(this.filePath);
    await fs.promises.mkdir(dir, { recursive: true });
    const tmp = `${this.filePath}.tmp-${process.pid}`;
    await fs.promises.writeFile(tmp, JSON.stringify(data));
    await fs.promises.rename(tmp, this.filePath);
  }
  async clear() {
    this.pending = null;
    await fs.promises.unlink(this.filePath).catch(() => {});
  }
}

class StateManager {
  constructor(adapter, initialState = {}) {
    this.adapter = adapter;
    this.state = { ...initialState };
    this.loaded = false;
  }
  async load() {
    const data = await this.adapter.load().catch(() => null);
    if (data && typeof data === 'object')
      this.state = { ...this.state, ...data };
    this.loaded = true;
    return this.getState();
  }
  getState() {
    return { ...this.state };
  }
  get(key) {
    return this.state[key];
  }
  set(key, value) {
    this.state[key] = value;
    return this.save();
  }
  update(patchOrFn) {
    if (typeof patchOrFn === 'function') {
      const next = patchOrFn({ ...this.state });
      if (next && typeof next === 'object')
        this.state = { ...this.state, ...next };
    } else if (patchOrFn && typeof patchOrFn === 'object') {
      this.state = { ...this.state, ...patchOrFn };
    }
    return this.save();
  }
  async save() {
    await this.adapter.save({ ...this.state }).catch(() => {});
  }
  async flush() {
    if (typeof this.adapter.flush === 'function')
      await this.adapter.flush().catch(() => {});
    else
      await this.save();
  }
  async clear() {
    this.state = {};
    await this.adapter.clear?.().catch(() => {});
  }
}

module.exports = {
  MemoryStateAdapter,
  FileStateAdapter,
  StateManager,
};
