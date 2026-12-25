# IDAM-Baileys — Upgrade Audit: upstream sync to Baileys v7.3

_Audited 2026-12-24 against `upstream/Baileys` `main` (cloned alongside this repo for reference)._
_Branch: `upgrade/upstream-v7.3-sync` · Current package: `@askforsexx-art/idam-baileys`_

## TL;DR recommendation

| Phase | What | Version | Status |
|---|---|---|---|
| **1 (this branch)** | Safe modernization of the current CJS `lib/` — WA version bump, dep bumps (same-major), metadata/repo-URL fixes, opt-in banner, smoke/check scripts | **1.2.0** | ✅ Done, ready to publish to npm |
| **2 (next)** | Full port onto upstream v7.3 monorepo: ESM TypeScript `packages/baileys` + `baileys-core` (Rust→WASM) + new `libsignal` 7.0.1 + `protococktail` + optional `baileys-voip`, with IDAM/IDAM mods re-applied as add-ons | **2.0.0** | 📋 Scoped below — this is a breaking rewrite, not a dep bump |

**Why not just "bump deps to 7.3"?** Upstream 7.x is no longer a single CJS package you can drop in. It is now a pnpm monorepo, ESM-only, and its Signal/crypto core moved to a prebuilt Rust/WASM package. IDAM ships *compiled CJS* (`lib/*.js`, no `src/`) plus ~40 custom files. A blind file-copy would break every custom feature. Phase 1 ships something publishable today; Phase 2 is the real sync.

---

## 1. Current (IDAM 1.1.0) vs upstream (7.3.0)

| | IDAM 1.1.0 | Upstream Baileys 7.3.0 (`upstream/Baileys@main`) |
|---|---|---|
| Package | `@askforsexx-art/idam-baileys@1.1.0` | `baileys@7.3.0` (monorepo root is private) |
| Module system | Dual CJS+ESM wrapper (`lib/index.js` + generated `lib/index.mjs`) | ESM only (`"type":"module"`, `tsc` + `tsc-esm-fix`) |
| Source layout | **No `src/`** — compiled `lib/` committed (217 `.js`, 407 files) | `packages/baileys/src/*.ts` (446 `.ts` across packages) |
| WA client version | `2.3000.1057193885` | `2.3000.1060042243` (`packages/baileys/src/Defaults/baileys-version.json`) |
| WAProto | `WAProto/index.js` 8.2 MB / 189k lines, CJS (`require("protobufjs/minimal.js")`), WA `1057193885` | `protococktail@3.1058448691.0` — ESM `index.js` 6.6 MB / 150k lines, revision `1058448691`, plus `data/{binary,abprops,wam,mex,media}` |
| Signal | `libsignal` via `github:RahmadTenpoles/libsignal-node` (old JS) | `libsignal@7.0.1` built on `baileys-core@0.6.1` (Rust→WASM, prebuilt fetched on install) |
| VoIP/calls | Custom `lib/CallManager` + `lib/VoIP` (IDAM WASM) | Separate optional package `baileys-voip@0.1.3` (WASM, peer `baileys@^7.2.0`, `node-datachannel`) |
| Package manager | `yarn@1.22.19` | `pnpm@10.28.2` (workspace, `pnpm-workspace.yaml`) |
| Node | `>=20` | `>=20` |

## 2. Dependencies — Phase-1 bumps applied (branch `upgrade/upstream-v7.3-sync`)

| Dep | Was | Now (Phase 1) | Upstream 7.3 uses | Notes |
|---|---|---|---|---|
| `pino` | `^7.0.0` | `^9.6.0` | `^9.6` | Same logger API; verify `pino-pretty` users pin their own |
| `ws` | `^8.13.0` | `^8.21.0` | `^8.21.0` | Allows latest 8.23.x |
| `axios` | `^1.3.3` | `^1.7.9` | — (upstream dropped axios) | IDAM still uses it (registration, media fetch) |
| `protobufjs` | `^7.2.4` | `^7.5.5` | `^7.6.5` via protococktail | CJS `protobufjs/minimal` still present in 7.x |
| `typescript` (dev) | `^4.6.4` | `^5.8.2` | `^5.8.2` | dev only (no `src/` build in Phase 1) |
| `@types/node` (dev) | `^16.0.0` | `^20.9.0` | `^20.9.0` | dev only |
| `chalk` | `^4.1.2` | **kept `^4`** | dropped | v5 is ESM-only → breaking for CJS; revisit in 2.0 |
| `node-fetch` | `^2.6.1` | **kept `^2.6.1`** | dropped (native fetch) | v3 is ESM-only → migrate to global `fetch` in 2.0 |
| `cache-manager` | `4.0.1` (pinned) | **kept** | dropped | v5 API is a rewrite (`createCache`); `lib/Store/make-cache-manager-store.js` must be migrated/removed in 2.0 |
| `libsignal` | `github:RahmadTenpoles/libsignal-node` | **kept (Phase 1)** | `libsignal@7.0.1` + WASM core | Replaced in Phase 2 — biggest single change |
| `sharp` (peer) | `^0.32.2` | `*` | `*` | matches upstream |
| `link-preview-js` (peer) | `^3.0.0` | `^3.0.0 \|\| ^4.0.4` | `^4.0.4` dev | 4.x has security fixes (response decoding) |

Registry check at audit time (2026-12-24): `baileys@7.3.0`, `protococktail@3.1058448691.0`, `pino@10.4.0`, `ws@8.23.4`, `axios@1.23.0` — existing `^` ranges already admit the latest patch/minor, so the bumps above mainly raise the *minimum* supported version.

## 3. IDAM/IDAM-only code that must survive the Phase-2 port

These have **no upstream equivalent** (or upstream equivalents with different APIs). Inventory from `lib/`:

- **Modded/** (integrated features, not add-ons): `bot-signature` (WA_BOT_MSG proof verify), `extras`, `html-app`, `metaai`, `rich-reader`, `message_builder`
- **CallManager/** (VoIP WASM compat layer, `createCallManager`/`CallManager`), **Mcp/** (`makeMcpServer`)
- **Socket/** extras: `clutch-handler`, `dugong`, `newsletter-idam`, `registration`, `usync`, plus IDAM modifications inside `messages-send` (`sendPrivateRelay`, `photoPoll`/`buttonLocation`/`rawMessage`, meta relay nodes), `messages-recv`, `groups`, `chats`, `business`, `mex`
- **Utils/** extras (~35 files): rich-message family (`rich-*`, `a2ui`), `html-app`, `auth-store` + multi-DB auth states (mongo/mysql/postgres/redis/rosedb/single-file/sqlite/sql.js), `multi-session`, `native-backend`, `seller-key-memory`→`sender-key-memory`, `scheduled-message`, `payment-messages`, `sticker-pack`, `stealth-guard`/`anchor-guard`/`session-security`/`restriction-utils`, `ttl-cache`, `atomic-write`, `baileys-event-stream`, `caller`, `channel-messages`, `offline-node-processor`, `media-processor`, `group-metadata-cache`, `helper`
- **Store/** (`make-in-memory-store`, cache-manager store), **Types/Newsletter.idam**
- **WAProto custom retentions**: `LIDMigrationMapping` / `LIDMigrationMappingSyncPayload` (used by `process-message`); spot-checked symbols (`BotProgressIndicatorMetadata`, `RequestPaymentMessage`, `InteractiveMessage`) also exist in upstream protococktail ✅
- **Import-time banner** in `lib/index.js` (clears console + prints logo on `require()`) → made opt-in in Phase 1 (`IDAM_SHOW_BANNER=1`). Upstream has no banner; in 2.0 it should move to an example, not the entry point.

## 4. Other issues found

| Issue | Severity | Phase-1 fix |
|---|---|---|
| `package.json` repository URL pointed to old `idam-baileys` repo; README install name `@askforsexx-art/idam-baileys` ≠ actual package `…/idam-baileys` | High (npm page/install docs wrong) | ✅ Fixed both + banner URL |
| `npm run lint` pointed at non-existent `src/` | Medium | ✅ `scripts/check-lib.js` (syntax-checks `lib/`+`WAProto`) |
| No test script | Medium | ✅ `scripts/smoke-test.js` + `npm test` |
| WA version hardcoded in 3 places (`baileys-version.json`, `Defaults/index.js` fallback, `Utils/generics.js`) | Low | ✅ All synced to `1060042243`; dedupe to single source in 2.0 |
| Importing the library cleared the host terminal & printed a logo | Medium (breaks apps/servers) | ✅ Opt-in via `IDAM_SHOW_BANNER=1` |
| Runtime `npm audit`: `uuid@9` moderate advisory (GHSA-w5hq-g745-h8pq) | Low | ✅ Bumped `uuid` to `^11.1.1` (same `v4()` API). Remaining: `music-metadata@7` → vulnerable `file-type` (high); upstream 7.3 dropped `music-metadata` entirely, so it is removed — not blindly bumped — in Phase 2 |
| `engines`/CI: none in repo (no GitHub Actions) | Low | 📋 Add CI in Phase 2 (check-lib + smoke on Node 20/22) |
| **`libsignal` dep pointed to private fork `github:RahmadTenpoles/libsignal-node` (verified 2026-12-24: GitHub returns auth-required for `ls-remote https://…/RahmadTenpoles/libsignal-node.git`, while `upstream/libsignal-node` is public) — fresh `npm install` fails for everyone without access** | **Critical** | ✅ Switched to `github:upstream/libsignal-node` (same source Baileys 6.7.18 shipped; IDAM only uses classic APIs: `SessionCipher/SessionBuilder/SessionRecord/ProtocolAddress/curve`). ⚠️ If the Rahmad fork carried custom patches, re-apply them as documented patches in Phase 2 (upstream `libsignal@7.0.1` supersedes) and re-test real pairing |

## 5. Phase 2 plan (2.0.0) — recommended execution order

1. **Scaffold from upstream**: copy `packages/baileys` (7.3.0 TS `src/`) + workspace deps (`baileys-core`, `libsignal`, `protococktail`, optional `baileys-voip`) into this repo as a pnpm workspace; keep `@askforsexx-art/idam-baileys` name. Decide CJS: upstream is ESM-only — either ship ESM-only (breaking, cleanest) or add a CJS build step like `libsignal` does (`dist/cjs` + `mark-cjs` script).
2. **WAProto**: replace with `protococktail@3.1058448691.0`; re-add `LIDMigrationMapping*` if missing; run encode/decode spot-checks for every Modded message type before switching defaults.
3. **Port mods as add-ons first, core patches second**: `Modded/`, `Mcp/`, rich-message utils, multi-DB auth states, Store → new `src/` modules with minimal edits. Then re-apply core patches (`sendPrivateRelay`, meta/biz relay nodes, `newsletter-idam`, LID session canonicalization) file-by-file against upstream `src/Socket/*`, using upstream tests (`packages/baileys/src/__tests__/`) as the regression net.
4. **Signal/VoIP decision**: adopt upstream `libsignal@7.0.1` (WASM) and evaluate `baileys-voip@0.1.3` vs keeping IDAM `CallManager` — do not ship both calling stacks.
5. **Drop/replace legacy deps**: `chalk@4`→native/`chalk@5` (ESM), `node-fetch@2`→global fetch, `cache-manager@4`→upstream `@cacheable/node-cache`/LRU, GitHub `libsignal` fork→upstream.
6. **Version bump to 2.0.0** with migration notes (ESM import, `makeWASocket` unchanged where possible, removed deep CJS paths documented). Publish with provenance (`publishConfig.provenance` like upstream).

## 6. Publishing Phase 1 (1.2.0)

```bash
git checkout upgrade/upstream-v7.3-sync
npm install          # installs bumped deps (pino 9, ws 8.21+, ...)
npm run lint         # scripts/check-lib.js
npm test             # scripts/smoke-test.js
npm pack --dry-run   # verify tarball contents (lib/, WAProto/, engine-requirements.js)
npm publish --access public   # needs your npm login/token — cannot be done from the sandbox
```

> ⚠️ Not yet tested against a real WhatsApp connection (pairing/handshake with the new WA version string). Test `example` pairing in a disposable session before announcing 1.2.0 widely. The `libsignal` GitHub dependency also means `npm install` needs network access to GitHub.

## 7. IDAM 2.0.0 massive upgrade (2026-12-24, branch upgrade/idam-massive-v2)

Direction (per project owner): upgrade **our modded fork** from other modded
forks — not a replacement with the official package. Sources cloned for diffing
(side workspace, not committed): community fork 3.1.0, community fork 1.9.9,
@vinzsockets/baileys 1.0.1, community fork 0.5.6, xvnsync/community fork,
nightx-rebel/multi-session pattern. `legacy fork repo` is private on
GitHub (clone requires auth); IDAM already contained the merged legacy fork
code, so the 1.0.6 VoIP surface (playlist/group/video/screen-share) was verified
in-tree instead of re-cloned.

Already present in IDAM 1.1 (verified, not re-ported): full JID utils
(@hosted/@hosted.lid, isJidBot/isJidMetaAI/transferDevice), richMessage card,
sendPrivateRelay, LID mapping + session migration, VoIP playlist/group/video/
screen-share, multi-session manager with backoff+jitter reconnect, SQLite auth
via node:sqlite with multi-file migration, creds.me.lid handling.

Ported in 2.0.0:
- community fork: opt-in `rateLimit` send queue (dependency-free RateLimitQueue),
  `relayMessage` `onTarget`, carousel shorthand in sendMessage.
- community fork: SQLite auth AES-256-GCM `encryptionKey`, pre-key pruning
  (`maxPreKeys`), VACUUM compaction (`compactThresholdBytes`, `compact()`,
  `prunePreKeys()`); multi-file `maxPreKeys` pruning.
- community fork: `NEWSLETTER_MEDIA_PATH_MAP` + server thumb/transcode params and
  thumbnail fields in newsletter/media upload.
- community forks: chat themes (`sendChatTheme`/`setThemeGroup`/
  `setChatThemeGroup`, presets, stock/animated/custom wallpaper, reset),
  username validation + persistent `UsernameMappingStore` (LRU + key store).
- multi-session pattern pattern: multi-session safe send queue
  (`manager.sendMessage`, interval/jitter/max-queue) + `maxConcurrentPairings`.
- VoIP: AudioFeeder/VoipClient `pause()`/`resume()`/`isPaused()`.

View-once recovery (community fork/community fork), `spoofAndroid` platform presets and
newsletter auto-follow were added in a follow-up commit on this branch
(see CHANGELOG [2.0.0] bullets): event-based `readViewOnce` + PDO
placeholder resend, Android login/registration/pairing payload presets
(default OFF), and config-driven `autoFollowChannels` (no hardcoded channel).
Still not ported: live MEX username-management calls (query IDs are
client-version-specific and need live-account testing; validation +
mapping store shipped instead).


Follow-up upgrade (same branch): view-once helper set completed
(`getViewOnceInfo`, wrappers/unwrapping, `stripQuotedViewOnceMedia`, PDO alias
map, sender-copy fingerprint scoring), `viewOnceVersion` send modes,
`VIEW_ONCE_UNAVAILABLE` stub events for withheld fanout, spoofAndroid device
profiles (`pixel9`/`pixel6`/custom, `login`/`full` scope, consistent Android
user-agent for Android-companion sessions), and auto-follow hardening
(delay/retry/interval config, JID normalization+dedupe, skip already-followed).
All comments and legacy brand names were then stripped from `lib/` and
`scripts/`; only the `idam` brand remains in code.

Rebrand ke **IDAM** everywhere user-facing and in code
identifiers/strings (37 files), package renamed to
`@askforsexx-art/idam-baileys` 2.0.0. Exceptions kept intentionally: GitHub repo
slug (`askforsexx-art/idam-v2`, remote unchanged), legacy alias files
legacy alias shims (removed),
legacy banner env names, upstream license/credit notices, and the
migration note in CHANGELOG/CREDITS.
