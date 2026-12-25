// Clean-room implementation (semantics from baileys-antiban credsSnapshot,
// MIT) for IDAM-Baileys Batch J-13. Atomic creds.json snapshots with
// rotation, so a corrupted session file can be rolled back to the last
// known-good copy.
'use strict';

const fs = require('fs');
const path = require('path');

function credsSnapshot(config = {}) {
  const credsPath = config.credsPath;
  if (!credsPath)
    throw new Error('credsSnapshot: credsPath is required');
  const snapshotDir = config.snapshotDir || path.join(path.dirname(credsPath), '.snapshots');
  const keep = config.keep ?? 5;
  const logger = config.logger || {};

  const stamp = (d = new Date()) => {
    const p = (n, l = 2) => String(n).padStart(l, '0');
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${p(d.getMilliseconds(), 3)}`;
  };

  async function list() {
    try {
      const names = await fs.promises.readdir(snapshotDir);
      const out = [];
      for (const name of names) {
        if (!/^creds-.*\.json$/.test(name))
          continue;
        const full = path.join(snapshotDir, name);
        const stat = await fs.promises.stat(full).catch(() => null);
        if (stat)
          out.push({ path: full, takenAt: new Date(stat.mtimeMs), size: stat.size });
      }
      out.sort((a, b) => b.takenAt - a.takenAt);
      return out;
    } catch {
      return [];
    }
  }

  async function prune() {
    const snaps = await list();
    for (const snap of snaps.slice(Math.max(0, keep))) {
      await fs.promises.unlink(snap.path).catch(() => {});
    }
  }

  async function take() {
    try {
      const data = await fs.promises.readFile(credsPath);
      await fs.promises.mkdir(snapshotDir, { recursive: true });
      const dest = path.join(snapshotDir, `creds-${stamp()}.json`);
      const tmp = `${dest}.tmp-${process.pid}`;
      await fs.promises.writeFile(tmp, data);
      await fs.promises.rename(tmp, dest);
      await prune();
      logger.info?.(`[creds-snapshot] snapshot taken: ${dest}`);
      return dest;
    } catch (err) {
      logger.warn?.(`[creds-snapshot] snapshot failed: ${err?.message || err}`);
      return null;
    }
  }

  async function restore(snapshotPath) {
    try {
      const data = await fs.promises.readFile(snapshotPath);
      const dir = path.dirname(credsPath);
      await fs.promises.mkdir(dir, { recursive: true });
      const tmp = path.join(dir, `.creds-restore-${process.pid}.tmp`);
      await fs.promises.writeFile(tmp, data);
      await fs.promises.rename(tmp, credsPath);
      logger.info?.(`[creds-snapshot] restored from ${snapshotPath}`);
      return true;
    } catch (err) {
      logger.warn?.(`[creds-snapshot] restore failed: ${err?.message || err}`);
      return false;
    }
  }

  async function restoreLatest() {
    const snaps = await list();
    if (!snaps.length)
      return false;
    return restore(snaps[0].path);
  }

  return { take, restoreLatest, restore, list };
}

module.exports = { credsSnapshot };
