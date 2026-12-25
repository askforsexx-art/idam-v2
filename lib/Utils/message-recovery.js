// Clean-room implementation (semantics from baileys-antiban messageRecovery,
// MIT) for IDAM-Baileys Batch J-13. Tracks last-seen inbound messages per
// chat; on reconnect, messages appended during the disconnect gap are
// replayed through onGapFilled (or reported via onGapTooLarge when the gap
// exceeds what can be reliably backfilled).
'use strict';

const fs = require('fs');
const path = require('path');

function messageRecovery(sock, config = {}) {
  if (!sock?.ev || typeof sock.ev.on !== 'function')
    throw new Error('messageRecovery: a socket with ev.on is required');
  const maxTrackedChats = config.maxTrackedChats ?? 1000;
  const maxGapMs = config.maxGapMs ?? 30 * 60 * 1000;
  const persistPath = config.persistPath;
  const persistDebounceMs = config.persistDebounceMs ?? 2000;
  const onGapFilled = config.onGapFilled || (() => {});
  const onGapTooLarge = config.onGapTooLarge;
  const onRecoveryComplete = config.onRecoveryComplete;
  const logger = config.logger || {};
  const now = config.now || (() => Date.now());

  const lastSeen = new Map();
  let totalRecovered = 0;
  let lastReconnectAt = null;
  let lastGapMs = null;
  let disconnectedAt = null;
  let awaitingGap = false;
  let persistTimer = null;
  let stopped = false;

  function loadPersisted() {
    if (!persistPath)
      return;
    try {
      const raw = JSON.parse(fs.readFileSync(persistPath, 'utf8'));
      for (const [chat, entry] of Object.entries(raw || {}))
        lastSeen.set(chat, entry);
    } catch {}
  }

  function schedulePersist() {
    if (!persistPath)
      return;
    if (persistTimer)
      clearTimeout(persistTimer);
    persistTimer = setTimeout(() => { persistTimer = null; flush().catch(() => {}); }, persistDebounceMs);
    if (typeof persistTimer.unref === 'function')
      persistTimer.unref();
  }

  async function flush() {
    if (persistTimer) {
      clearTimeout(persistTimer);
      persistTimer = null;
    }
    if (!persistPath)
      return;
    const dir = path.dirname(persistPath);
    await fs.promises.mkdir(dir, { recursive: true });
    const tmp = `${persistPath}.tmp-${process.pid}`;
    const obj = {};
    for (const [k, v] of lastSeen)
      obj[k] = v;
    await fs.promises.writeFile(tmp, JSON.stringify(obj));
    await fs.promises.rename(tmp, persistPath);
  }

  function markSeen(chatJid, messageId, timestamp) {
    if (!chatJid)
      return;
    lastSeen.set(chatJid, { messageId, timestamp, lastTouchedAt: now() });
    if (lastSeen.size > maxTrackedChats) {
      let oldestKey = null;
      let oldestAt = Infinity;
      for (const [k, v] of lastSeen) {
        if (k !== chatJid && (v.lastTouchedAt || 0) < oldestAt) {
          oldestAt = v.lastTouchedAt || 0;
          oldestKey = k;
        }
      }
      if (oldestKey)
        lastSeen.delete(oldestKey);
    }
    schedulePersist();
  }

  const toMs = (msg) => {
    const ts = msg?.messageTimestamp;
    if (!ts)
      return now();
    const n = typeof ts === 'object' && ts.toNumber ? ts.toNumber() : Number(ts);
    return n > 1e12 ? n : n * 1000;
  };

  async function onUpsert({ messages, type }) {
    if (!messages?.length)
      return;
    let recoveredHere = 0;
    for (const msg of messages) {
      const chatJid = msg.key?.remoteJid;
      if (!chatJid)
        continue;
      const ts = toMs(msg);
      const prev = lastSeen.get(chatJid);
      const isGapMessage = awaitingGap && !msg.key?.fromMe && (!prev || ts > prev.timestamp) && (type === 'append' || ts < now() - 1000);
      if (isGapMessage) {
        recoveredHere++;
        totalRecovered++;
        await onGapFilled(msg, chatJid);
      }
      markSeen(chatJid, msg.key?.id, ts);
    }
    if (awaitingGap && type !== 'append') {
      awaitingGap = false;
      onRecoveryComplete?.({ chats: new Set(messages.map((m) => m.key?.remoteJid).filter(Boolean)).size, recovered: recoveredHere, durationMs: lastGapMs || 0 });
    }
  }

  function onConnectionUpdate(update) {
    if (update?.connection === 'close' && !disconnectedAt) {
      disconnectedAt = now();
    } else if (update?.connection === 'open' && disconnectedAt) {
      const gapMs = now() - disconnectedAt;
      lastGapMs = gapMs;
      lastReconnectAt = new Date(now());
      disconnectedAt = null;
      if (gapMs > maxGapMs) {
        awaitingGap = false;
        onGapTooLarge?.({ gapMs, reconnectedAt: lastReconnectAt });
        onRecoveryComplete?.({ chats: 0, recovered: 0, durationMs: gapMs });
      } else {
        awaitingGap = true;
      }
    }
  }

  loadPersisted();
  sock.ev.on('messages.upsert', onUpsert);
  sock.ev.on('connection.update', onConnectionUpdate);

  return {
    async stop() {
      stopped = true;
      try {
        sock.ev.off?.('messages.upsert', onUpsert);
        sock.ev.off?.('connection.update', onConnectionUpdate);
      } catch {}
      await flush();
      logger.info?.('[message-recovery] stopped');
    },
    markSeen,
    getStats() {
      return {
        trackedChats: lastSeen.size,
        totalRecovered,
        lastReconnectAt,
        lastGapMs,
      };
    },
  };
}

module.exports = { messageRecovery };
