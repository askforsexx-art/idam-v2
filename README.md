# IDAM-Baileys

<p align="center">
  <img src="assets/banner.png" width="640" alt="IDAM-Baileys banner"/>
</p>

<p align="center">
  <b>WhatsApp Bot Library</b><br>
  High-performance Baileys wrapper for WhatsApp bot automation
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-v20+-green?style=flat-square">
  <img src="https://img.shields.io/badge/Modified-Baileys-blue?style=flat-square">
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square">
</p>

---

## Overview

IDAM-Baileys is an open-source library based on Baileys, heavily extended for WhatsApp automation and large-scale integrations.

It is designed to be lightweight, fast, and easy to use, with support for the newest WhatsApp bot features — including **LID** (PN ↔ LID) resolution, username mapping, chat themes, voice/video calls, payments, communities, channels, and the full anti-ban / anti-spam suite described below. Ships against WhatsApp Web `2.3000.1060740457`.

---

## Install

From npm:

```bash
npm install @ask123/idam-baileys
```

Fast install without the optional native addons (better-sqlite3, rosedb, zapo):

```bash
npm install @ask123/idam-baileys --omit=optional
```

Or straight from GitHub (all platforms including Termux):

```bash
npm install github:askforsexx-art/idam-v2
```

All three install the same code under the package name
`@ask123/idam-baileys`, so the imports below stay the same.

## Quick start

CommonJS:

```js
const { default: makeWASocket, useMultiFileAuthState } = require('@ask123/idam-baileys')

const { state, saveCreds } = await useMultiFileAuthState('./session')
const sock = makeWASocket({ auth: state })
sock.ev.on('creds.update', saveCreds)
```

ESM:

```js
import makeWASocket, { useMultiFileAuthState, proto } from '@ask123/idam-baileys'
```

Deep imports work through the package `exports` map, e.g. `@ask123/idam-baileys/lib/Utils/crypto` and `@ask123/idam-baileys/WAProto`.

---

## Account Guardian (anti-ban)

Opt-in layer that humanizes outbound traffic to protect the number. Zero behavior change when off.

```js
const sock = makeWASocket({
  auth: state,
  guardian: 'conservative', // true | 'moderate' | 'aggressive' | 'high-volume' | { ...options }
  humanEntropy: true,       // background presence / typing / delayed-read activity
  bugPayloadShield: true,   // detect hostile crash-payload messages
})
```

- Preset rate budgets (per-minute / hour / day, group-weighted) with Gaussian-jitter delays and burst allowance
- Typing-time simulation (`composing` presence scaled to content length)
- Multi-day warm-up ramps per account (randomized growth, inactivity re-warm), persisted in the auth store
- Risk scoring (403/401/463/disconnect/failure signals) with tiered decay and auto-pause; events: `account.health`, `guardian.paused`, `guardian.resumed`
- Reply-ratio cooldowns lifted on inbound replies, group-operation windows, identical-message suppression
- Reachout-timelock (463) guard with optional MEX timelock refresh, post-reconnect throttle, deaf-session detector
- Access via `sock.guardian` / `sock.antiban`: `getStats()`, `getHealth()`, `pause()`, `resume()`, `setPreset()`

Companion utilities: `Utils/proxy-rotator` (SOCKS5/HTTP pool rotation), `Utils/content-variator`, `Utils/device-fingerprint`, `Utils/message-queue` (priority/paced/retry), `Utils/jid-circuit-breaker`, `Utils/legitimacy-injector`, `Utils/contact-graph`, `Utils/ban-recovery`, `Utils/guardian-webhooks`, `Utils/guardian-metrics` (Prometheus), `Utils/delivery-tracker`, `Utils/read-receipt-variance`.

## Spam shield, reporting & ban checker

- `spamShield` config: per-message scoring (URL/money/OTP/keyword signals) with `spam.detected` events, optional auto-report + auto-block, sender **reputation strikes** (persisted), velocity and repeat-content signals, strike-escalation reporting
- Full report suite: `sock.reportSpam`, `sock.reportSmart` (65-flow spam report matrix)
- `sock.checkBanStatus(jid)` and paced parallel `sock.checkBanStatusBatch(numbers)` with per-number reasons and summary counts (concurrency capped, jittered pacing)

## Features

- QR + pairing-code auth, promoted Android client profiles (`Browsers.android()`), custom pairing codes
- LID support: persistent PN ↔ LID mapping, canonical LID Signal sessions, username resolution + mapping store
- Rich & interactive messages: buttons, lists, native-flow, carousels, albums (`sock.sendAlbumMessage` or `{ album }` content), polls, events, products, payment requests/orders, AI rich responses, Meta AI / bot planning replay
- HTML app & multiplayer payloads (`Utils/html-app`, `Utils/html-multiplayer`), HTML page sending helpers
- View-once recovery (`sock.readViewOnce`, sender-copy cache, placeholder resend), anti-delete store, chat themes & wallpapers
- Groups & **communities**: create/link/unlink groups, invite codes (incl. v4), linked-group discovery, participant requests, approval/member-add modes, settings; group history export/import (signed bundles), membership history mode
- Newsletters/channels: create/update/admin, follow/unfollow/mute, fetch updates, reactions, channel status posting, auto-follow configured channels
- Status: text/image/video status, status mentions, group status stories
- Voice & video calls: 1:1 and group calls, screen share, playlist controls (play/pause/resume/enqueue/skip)
- Payments & business: payment requests/invites, catalog/product messages, order messages, business GraphQL, generic GraphQL executor (WWW/Facebook/WAMO)
- Scheduled messages: send scheduler + conditional-reveal scheduled-message protocol (parse/decrypt/build)
- History: chunked history queue, offline resume processor/queue, sync-key auto-resolution, welcome flows
- Labels, contacts, quick replies, profile management, privacy settings, disappearing messages, event messages
- ConsumerApplication message decoding (`Utils/consumer-application`, proto types included)
- MCP server (`lib/Mcp`) exposing socket tools over stdio/HTTP
- On-demand recent conversations: `sock.fetchRecentConversations(conversationCount, messagesPerConversation)` requests full history for your most recent chats (answers via `messaging.history_set`)
- Live WA Web version sync: the socket fetches the client version WhatsApp is currently serving (sw.js, check-update fallback) and announces it at login, falling back to the bundled [`2, 3000, 1060740457`] when unreachable or older — toggle with `syncWaWebVersion: false`
- Clean console: libsignal session noise is filtered automatically (set `IDAM_BAILEYS_VERBOSE=1` to see everything); a one-time startup banner prints unless `IDAM_BAILEYS_NO_BANNER=1`

## Auth state stores

- `useMultiFileAuthState` (with pre-key pruning)
- `useSqliteAuthState` — single-file SQLite session (AES-256-GCM encryption at rest, auto pre-key pruning, compaction)
- `useMongoFileAuthState`, multi-session manager, session pool, `Store/make-lite-store` (memory/SQLite/Redis backends with TTL + size limits), `Store/keyed-db`

## Stores & utilities

Chat/contact/group stores (in-memory, cache-manager), LRU/TTL caches (`Utils/ttl-cache`, `Utils/lru-map`), bounded-collection helpers, consumer crypto worker pool (`Utils/worker-pool`), zip (`Utils/zip`), command loader for prefix bots (`Utils/command-loader`), optional native bridge loader (`Utils/native-bridge`), bug-payload detector (`Utils/bug-payload-shield`, emits `bugPayload.detected`).

## Live session test

Verify a real WhatsApp session end-to-end (pairing, connection, live version sync, on-demand recent conversations):

```bash
node scripts/live-session-test.js                      # QR pairing, then observe-only checks
node scripts/live-session-test.js --pair 2348012345678 # pairing-code flow (country code + number)
node scripts/live-session-test.js --recent             # also request recent conversations history
TEST_JID=234...@s.whatsapp.net node scripts/live-session-test.js --send   # send one test message
```

The session is stored in `./idam-auth` (override with `AUTH_DIR`). Nothing is sent unless `--send` and `TEST_JID` are both given.

## Contact

- WhatsApp: [+2348131210749](https://wa.me/2348131210749)
- Maintainer: [askforsexx-art](https://github.com/askforsexx-art)

## Credits

See [CREDITS.md](CREDITS.md).

## License

MIT © askforsexx-art. Based on [Baileys](https://github.com/WhiskeySockets/Baileys) by WhiskeySockets (MIT). Some components ported from MIT-licensed community forks; Baileys-Neo components are vendored separately under GPL-3.0 in `vendor/neo/` with their license preserved.
