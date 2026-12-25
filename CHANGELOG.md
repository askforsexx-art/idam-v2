# Changelog

## 2.2.0

- `fetchRecentConversations` (peer-data-operation on-demand recent conversations, upstream parity) with Boom-400 count validation; answers arrive through `messaging.history_set`.
- Live WA Web version sync (`syncWaWebVersion`, on by default): fetches the version WhatsApp currently serves (sw.js scrape with check-update fallback, 1h cache, minimum-version guard) and announces it in the login handshake instead of a stale bundled pin.
- Startup banner + version notice (`Utils/banner`, suppressed by `IDAM_BAILEYS_NO_BANNER=1`) and a libsignal console-noise filter (`Utils/console-filter`, disable with `IDAM_BAILEYS_VERBOSE=1`).
- `scripts/live-session-test.js`: real-session harness (QR or pairing-code) exercising connection, live version sync, `fetchRecentConversations`, and an optional gated test send.
- Carries the 2.1.0 line: WA Web 2.3000.1060740457, status-audience resolution + mute, communities bulk methods, group-distribution mismatch detection, receipt parity, bounded LRU/TTL caches.

## 2.0.0

Single-brand release under **IDAM**. Package: `@askforsexx-art/idam-baileys`.

### Account Guardian anti-ban layer

- Opt-in `guardian` config (presets `conservative` / `moderate` / `aggressive` / `high-volume` or custom options): Gaussian-jitter rate budgets, warm-up ramps persisted per account, typing simulation, risk scoring with auto-pause, reply-ratio cooldowns, group-op windows, reachout-timelock guard, reconnect throttle, deaf-session detection. Exposed as `sock.guardian` / `sock.antiban`.
- Companion suite: proxy rotator, content variator, device fingerprinting, priority message queue, per-JID circuit breaker, legitimacy signal injector, contact-graph warmer, ban-recovery orchestrator, delivery tracker, read-receipt variance, guardian webhooks (generic/Telegram/Discord), Prometheus metrics exporter, human-entropy background activity (presence cycles, typing bursts, circadian + business-hours scheduling).

### Spam, reporting & ban checking

- Spam shield with sender reputation strikes, velocity/repeat-content signals, strike-escalation reporting/blocking.
- Report suite (65-flow spam matrix) and ban checker with paced batch probing (`checkBanStatusBatch`), per-number reasons and summaries.
- Bug-payload shield: detects hostile crash-payload messages and emits `bugPayload.detected`.

### Messaging & groups

- Communities API: create/link/unlink groups, invite codes (incl. v4), linked-group discovery, participant requests, approval/member-add modes, settings.
- Rich messages: interactive buttons/lists/native-flow, carousels, albums, AI rich responses, bot planning replay, HTML app/multiplayer payloads.
- VoIP 1:1 and group calls with playlist controls; payments, catalog/product/order messages; business + generic GraphQL executors.
- Group history export/import with signed bundles, chunked history queue, offline resume, scheduled conditional-reveal messages, view-once recovery, ConsumerApplication decoding.

### Stores & tooling

- Auth states: multi-file (pre-key pruning), encrypted SQLite, MongoDB; multi-session manager and session pool.
- Lite store (memory/SQLite/Redis, TTL + size caps), keyed DB, TTL/LRU caches, crypto worker pool, command loader, zip utilities, MCP server.

### Vendored components

- Baileys-Neo standalone modules vendored under GPL-3.0 in `vendor/neo/` (license preserved); corresponding mechanisms implemented natively in the MIT core.
