// Clean-room implementation (semantics from baileys-antiban
// messageTypeRegistry, MIT) for IDAM-Baileys Batch J-13. Registry of
// outbound message types with per-type delivery/read/reply/block accounting
// and unknown-type warnings.
'use strict';

const KNOWN_MESSAGE_KEYS = [
  'conversation', 'extendedTextMessage', 'imageMessage', 'videoMessage', 'audioMessage',
  'documentMessage', 'stickerMessage', 'pollCreationMessage', 'pollCreationMessageV2',
  'eventMessage', 'interactiveMessage', 'interactiveButtonsMessage', 'buttonsMessage',
  'listMessage', 'templateMessage', 'productMessage', 'orderMessage', 'paymentRequestMessage',
  'albumMessage', 'carouselMessage', 'richResponseMessage', 'viewOnceMessage',
  'viewOnceMessageV2', 'ephemeralMessage', 'protocolMessage', 'reactionMessage',
  'locationMessage', 'liveLocationMessage', 'contactMessage', 'contactsArrayMessage',
  'groupStatusMessageV2', 'newsletterMessage', 'channelMessage',
];

function classifyMessageType(content) {
  if (!content || typeof content !== 'object')
    return 'unknown';
  for (const key of KNOWN_MESSAGE_KEYS) {
    if (key in content)
      return key;
  }
  const keys = Object.keys(content);
  return keys.length ? keys[0] : 'unknown';
}

class MessageTypeRegistry {
  constructor(config = {}) {
    this.now = config.now || (() => Date.now());
    this.retentionMs = config.retentionMs ?? 24 * 60 * 60 * 1000;
    this.maxWarnings = config.maxWarnings ?? 100;
    this.types = new Map();
    this.provenance = new Map();
    this.warnings = [];
  }

  registerMessageType(name, definition = {}) {
    const existing = this.types.get(name);
    this.types.set(name, {
      name,
      definition,
      registeredAt: existing?.registeredAt ?? this.now(),
      stats: existing?.stats || { sent: 0, delivered: 0, read: 0, replied: 0, blocked: 0, lastSentAt: null },
    });
    return this.types.get(name);
  }

  isRegistered(name) {
    return this.types.has(name);
  }

  listTypes() {
    return [...this.types.keys()];
  }

  warn(type, detail) {
    this.warnings.push({ type, detail: detail || null, at: new Date(this.now()) });
    if (this.warnings.length > this.maxWarnings)
      this.warnings.splice(0, this.warnings.length - this.maxWarnings);
  }

  async send(type, sendFn, meta = {}) {
    if (!this.types.has(type))
      this.warn(type, 'send called with unregistered message type');
    else
      this.registerMessageType(type, this.types.get(type).definition);
    const entry = this.types.get(type);
    if (entry) {
      entry.stats.sent++;
      entry.stats.lastSentAt = this.now();
    }
    const result = await sendFn();
    const messageId = result?.key?.id || result?.id || meta.messageId || null;
    if (messageId) {
      this.provenance.set(messageId, { type, sentAt: this.now(), jid: meta.jid || result?.key?.remoteJid || null });
    }
    return result;
  }

  lookupType(messageIdOrKey) {
    const id = typeof messageIdOrKey === 'string' ? messageIdOrKey : (messageIdOrKey?.key?.id || messageIdOrKey?.id || null);
    if (!id)
      return null;
    return this.provenance.get(id)?.type || null;
  }

  bump(messageIdOrKey, field) {
    const type = this.lookupType(messageIdOrKey);
    if (!type) {
      this.warn('unknown', `outcome recorded for unknown message id (${field})`);
      return false;
    }
    const entry = this.types.get(type);
    if (entry)
      entry.stats[field] = (entry.stats[field] || 0) + 1;
    return true;
  }

  recordDelivered(messageId) { return this.bump(messageId, 'delivered'); }
  recordRead(messageId) { return this.bump(messageId, 'read'); }
  recordReplied(messageId) { return this.bump(messageId, 'replied'); }

  recordBlocked(messageIdOrJid) {
    const type = this.lookupType(messageIdOrJid);
    if (type && this.types.get(type))
      this.types.get(type).stats.blocked++;
    return !!type;
  }

  getStats(type) {
    if (type) {
      const entry = this.types.get(type);
      return entry ? { type, ...entry.stats } : null;
    }
    const aggregate = { sent: 0, delivered: 0, read: 0, replied: 0, blocked: 0 };
    for (const entry of this.types.values()) {
      for (const k of Object.keys(aggregate))
        aggregate[k] += entry.stats[k] || 0;
    }
    return aggregate;
  }

  getWarnings() {
    return [...this.warnings];
  }

  exportState() {
    const types = {};
    for (const [name, entry] of this.types)
      types[name] = { definition: entry.definition, stats: entry.stats, registeredAt: entry.registeredAt };
    return {
      types,
      provenance: [...this.provenance.entries()].map(([id, p]) => ({ id, ...p })),
      warnings: this.warnings.map((w) => ({ ...w, at: w.at instanceof Date ? w.at.toISOString() : w.at })),
    };
  }

  importState(state) {
    if (!state || typeof state !== 'object')
      return false;
    this.types.clear();
    this.provenance.clear();
    this.warnings = [];
    for (const [name, entry] of Object.entries(state.types || {})) {
      this.types.set(name, {
        name,
        definition: entry.definition || {},
        registeredAt: entry.registeredAt || this.now(),
        stats: { sent: 0, delivered: 0, read: 0, replied: 0, blocked: 0, lastSentAt: null, ...(entry.stats || {}) },
      });
    }
    for (const p of state.provenance || [])
      this.provenance.set(p.id, { type: p.type, sentAt: p.sentAt, jid: p.jid });
    this.warnings = (state.warnings || []).map((w) => ({ ...w, at: new Date(w.at) }));
    return true;
  }

  cleanup() {
    const cutoff = this.now() - this.retentionMs;
    let removed = 0;
    for (const [id, p] of this.provenance) {
      if ((p.sentAt || 0) < cutoff) {
        this.provenance.delete(id);
        removed++;
      }
    }
    return removed;
  }
}

module.exports = {
  MessageTypeRegistry,
  classifyMessageType,
  KNOWN_MESSAGE_KEYS,
};
