// Clean-room implementation (semantics from baileys-antiban fleetEventStore,
// MIT) for IDAM-Baileys Batch J-13. Cross-instance fleet events (ban / warn /
// rate_limit / timelock / recovery) over a pluggable backend, so one
// instance's ban signal can throttle the whole fleet.
'use strict';

const FLEET_EVENT_TYPES = Object.freeze(['ban', 'warn', 'rate_limit', 'timelock', 'recovery']);

function createInMemoryEventStoreBackend() {
  const events = [];
  let seq = 0;
  return {
    async emit(connectionId, eventType, epoch, payload) {
      const event = { epoch: ++seq, connectionId, eventType, payload: payload || {}, at: Date.now() };
      events.push(event);
      return event.epoch;
    },
    async poll(connectionId, sinceEpoch) {
      return events
        .filter((e) => e.epoch > (sinceEpoch || 0) && e.connectionId !== connectionId)
        .sort((a, b) => a.epoch - b.epoch);
    },
  };
}

function createMySQLEventStoreBackend(pool) {
  if (!pool || typeof pool.query !== 'function')
    throw new Error('createMySQLEventStoreBackend: a pool with query() is required');
  let ensured = null;
  const ensure = () => (ensured ||= pool.query(
    'CREATE TABLE IF NOT EXISTS antiban_fleet_events (epoch BIGINT AUTO_INCREMENT PRIMARY KEY, connection_id VARCHAR(128) NOT NULL, event_type VARCHAR(32) NOT NULL, payload JSON NULL, created_at BIGINT NOT NULL)',
  ));
  return {
    async emit(connectionId, eventType, epoch, payload) {
      await ensure();
      const [result] = await pool.query(
        'INSERT INTO antiban_fleet_events (connection_id, event_type, payload, created_at) VALUES (?, ?, ?, ?)',
        [connectionId, eventType, payload ? JSON.stringify(payload) : null, Date.now()],
      );
      return result?.insertId ?? epoch;
    },
    async poll(connectionId, sinceEpoch) {
      await ensure();
      const [rows] = await pool.query(
        'SELECT epoch, connection_id, event_type, payload, created_at FROM antiban_fleet_events WHERE epoch > ? AND connection_id <> ? ORDER BY epoch ASC LIMIT 1000',
        [sinceEpoch || 0, connectionId],
      );
      return (rows || []).map((r) => ({
        epoch: Number(r.epoch),
        connectionId: r.connection_id,
        eventType: r.event_type,
        payload: typeof r.payload === 'string' ? safeParse(r.payload) : (r.payload || {}),
        at: Number(r.created_at),
      }));
    },
  };
}

function safeParse(s) {
  try { return JSON.parse(s); } catch { return {}; }
}

function createFleetEventStore(config = {}) {
  const connectionId = config.connectionId || 'default';
  const backend = config.backend || createInMemoryEventStoreBackend();
  const pollIntervalMs = config.pollIntervalMs ?? 10000;
  const logger = config.logger || {};
  let lastEpoch = 0;
  let timer = null;
  let stopped = false;

  async function emit(eventType, payload) {
    try {
      const epoch = await backend.emit(connectionId, eventType, lastEpoch, payload || {});
      if (typeof epoch === 'number' && epoch > lastEpoch)
        lastEpoch = epoch;
      return epoch;
    } catch (err) {
      logger.warn?.(`[fleet-event-store] emit failed: ${err?.message || err}`);
      return null;
    }
  }

  function startPolling(onNewEvents) {
    stop();
    stopped = false;
    const tick = async () => {
      if (stopped)
        return;
      try {
        const events = await backend.poll(connectionId, lastEpoch);
        if (events?.length) {
          lastEpoch = Math.max(lastEpoch, ...events.map((e) => e.epoch));
          await onNewEvents(events);
        }
      } catch (err) {
        logger.warn?.(`[fleet-event-store] poll failed: ${err?.message || err}`);
      }
    };
    timer = setInterval(tick, pollIntervalMs);
    if (typeof timer.unref === 'function')
      timer.unref();
    tick();
    return timer;
  }

  function stop() {
    stopped = true;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  return { emit, startPolling, stop, getLastEpoch: () => lastEpoch };
}

module.exports = {
  FLEET_EVENT_TYPES,
  createFleetEventStore,
  createInMemoryEventStoreBackend,
  createMySQLEventStoreBackend,
};
