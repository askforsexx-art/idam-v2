# Changelog

Semua perubahan penting pada **IDAM-Baileys** dicatat di sini.

## [2.0.0] - IDAM massive upgrade + full rebrand

- **Upgrade 16 sistem (lanjutan):** (1) interactive authoring shorthand + `sendInteractiveMessage`; (2) album item normalization `{type,data}`, relay paralel, `sendAlbumRich`; (3) builder `IDAMRich`/`RichResponseBuilder` chainable + `createIDAMRich`; (4) shorthand pesan link `{text, links}`; (5) util `getNewsletterId` + `sock.getNewsletterId`; (6) deteksi tombol publik `getButtonType()`/`getButtonTypeDetails()`/`getButtonArgs()` + normalisasi/validasi tombol + node biz modern (`quality_control`, native_flow v2/v9); (7) kirim split payment + payment reminder (`sendSplitPayment`/`sendPaymentReminder`/`sendPaymentRequest`); (8) LID store: cache terbatas, `close()`/`clearCache()`, batch `getPNsForLIDs`; (9) event `identity.changed`; (10) retry manager: config `messageRetryPhoneDelayMs`, `getStatistics()`, `resetRetryCount()`; (11-12) auth state in-memory `useInMemoryAuthState` + tetap semua store DB/file yang ada; (13) multi-session: `sendBroadcast`, alias `listSessions`/`getSocket`/`hasSession`; (14-15) `createSecurityGuards()` terpadu (connection/message/quota) + opsi socket `securityGuards`, event `security.blocked`/`quota.exceeded`; (16) MCP: tool `whatsapp_resolve_id`/`whatsapp_react`/`whatsapp_send_image`, serverInfo memakai versi paket.

- **Rebrand total menjadi IDAM.** Nama paket npm: `@kazehayadev1/idam-baileys`. Semua teks, banner, nama server MCP, dan direktori temp VoIP memakai brand IDAM. Env banner: `IDAM_SHOW_BANNER=1`.
- **Baru (port community fork):** anti rate-limit send queue opt-in `makeWASocket({ rateLimit: { messagesPerSecond, concurrency, jitterMs, maxQueue } })` (`RateLimitQueue`, dependency-free); `relayMessage(..., { onTarget: true })` untuk chat pribadi; carousel shorthand pada `sendMessage` (`content.carousel`).
- **Baru (port community fork):** SQLite auth state dengan `encryptionKey` AES-256-GCM, `maxPreKeys` pruning otomatis, `compactThresholdBytes` VACUUM compaction, helper `compact()`/`prunePreKeys()`; `useMultiFileAuthState(folder, { maxPreKeys })` memangkas file pre-key lama.
- **Baru (port community fork):** `NEWSLETTER_MEDIA_PATH_MAP` eksplisit + `useSqliteAuthState` tidak berubah; upload media newsletter memakai path per tipe media yang benar dengan `server_thumb_gen=1` dan `server_transcode=1` untuk video/gif/ptv.
- **Baru (port community forks):** chat themes — `sock.sendChatTheme()`/`setThemeGroup()`/`setChatThemeGroup()`, preset `CHAT_THEME_PRESETS`, `CHAT_THEME_COLOR_PRESETS`, stock/animated wallpaper, reset; username validation (`validateUsername`, `isUsernamePin`, `normalizeUsername`) dan `UsernameMappingStore` persisten username <-> LID dengan LRU.
- **Baru (pola multi-session pattern):** `createMultiSessionManager` mendapat safe send queue per sesi (`sendMessage(sessionId, ...)` dengan `sendIntervalMs`/`sendJitterMs`/`maxQueuedMessagesPerUser`) dan opsi `maxConcurrentPairings`.
- **Baru:** VoIP playlist `pause()`/`resume()`/`isPaused()` pada audio feeder dan call.
- Sumber upgrade adalah fork komunitas modded + pola multi-session — **bukan** penggantian dengan paket resmi. Kredit port ada di `CREDITS.md`.
- Perubahan breaking: nama paket npm, nama brand di semua permukaan publik, path file newsletter internal hanya `*.idam.*` (shim alias lama dihapus), versi MCP serverInfo `idam-baileys@2.0.0`.
- **Baru (port community fork-lineage + community fork): view-once recovery.** Helper `readViewOnce(conn, quoted, options?)` (juga `sock.readViewOnce(quoted, options?)`) + `getViewOnceMedia`/`extractViewOnceMedia`, `downloadViewOnceMessage`, `viewOnceInfo`, `isViewOnceContent`, dan handler event `handleViewOnce(sock, { onViewOnce, onError, ... })` dengan sender-copy cache (port community fork). `readViewOnce` berbasis event (korelasi `messages.upsert`/`messages.update` + PDO request id, timeout default 30s) — bukan sleep-polling versi community fork asli. Opsi socket `makeWASocket({ viewOnce: { placeholderResend: true, spoofAndroid: true } })` (keduanya default `false` = perilaku stock): `placeholderResend` mengangkat exclusion `view_once unavailable fanout` pada jalur PDO placeholder resend; `spoofAndroid` mempresentasikan payload sebagai Android phone (profil perangkat, default Pixel 9 / Android 16) agar media view-once dikirim ke sesi ini. Juga `Browsers.android()` untuk pairing sebagai klien Android Chrome asli.
- **Upgrade paket view-once/spoof/auto-follow:** helper lengkap `getViewOnceInfo`, `isViewOnceMessage`, `getViewOnceWrapper`, `unwrapMessageContent`, `wrapViewOnceMessage`, `stripQuotedViewOnceMedia`, `getViewOnceType`, `shouldSkipPlaceholderResend`, `buildViewOnceUnavailableMessage`, `PdoAliasMap` (alias PDO dua arah, cap FIFO) + `sock.handleViewOnce()`; pengiriman mendukung `viewOnceVersion: 'inline'|'auto'|'v1'|'v2'|'v2Extension'`; fanout `view_once_unavailable` kini memancarkan stub event `VIEW_ONCE_UNAVAILABLE` (`key.isViewOnce = true`) alih-alih hilang diam-diam saat `placeholderResend` nonaktif; guard mediaKey kosong + fallback URL download. `spoofAndroid` kini berupa profil perangkat (`pixel9` default / `pixel6` / custom) dengan scope `login` (hanya payload login) atau `full` (login+registrasi+pairing); sesi `Browsers.android()` juga melaporkan user-agent Android yang konsisten (Pixel 9 / Android 16). Auto-follow: delay awal + retry + jeda antar-channel yang bisa dikonfigurasi, normalisasi/dedupe JID channel, skip channel yang sudah diikuti.
- **Baru (port community fork-lineage): newsletter auto-follow.** `makeWASocket({ autoFollowChannels: ['...@newsletter'], autoFollowMute })` mengikuti channel yang ANDA daftarkan sendiri satu kali saat koneksi pertama terbuka, plus method per-call `sock.autoFollowNewsletter(jid)`. Daftar channel hanya berasal dari config Anda — tidak ada channel hardcoded/author di library.
- Belum diuji pada koneksi WhatsApp nyata. `spoofAndroid` mengubah identitas platform sesi (perlu re-pair, dan akun bisa ditandai server) — uji pada nomor yang siap.

## [1.2.0] - Phase-1 upstream sync (branch `upgrade/upstream-v7.3-sync`)

- WA client version disyncronkan ke `2.3000.1060042243` (sama dengan upstream Baileys 7.3.0): `lib/Defaults/baileys-version.json`, fallback di `lib/Defaults/index.js`, dan `lib/Utils/generics.js`.
- Dependensi dimodernisasi (major sama): `pino ^7 -> ^9.6.0` (sama dengan upstream 7.3), `ws ^8.13 -> ^8.21.0`, `axios ^1.3.3 -> ^1.7.9`, `protobufjs ^7.2.4 -> ^7.5.5`; dev: `typescript ^4.6 -> ^5.8.2`, `@types/node ^16 -> ^20.9.0`. Peer: `sharp *`, `link-preview-js ^3 || ^4.0.4`.
- **Perbaikan kritis:** dependensi `libsignal` diganti dari fork privat `RahmadTenpoles/libsignal-node` (tidak bisa diakses publik, membuat `npm install` gagal untuk pengguna lain) ke `upstream/libsignal-node` (publik, sama dengan yang dipakai Baileys 6.7.18). IDAM hanya memakai API klasik libsignal (`SessionCipher`/`SessionBuilder`/`SessionRecord`/`ProtocolAddress`/`curve`).
- Sengaja dipertahankan di fase ini (ESM-only / breaking, ditargetkan 2.0.0): `chalk@4`, `node-fetch@2`, `cache-manager@4`. Detail: `UPGRADE_AUDIT.md`.
- Banner impor sekarang opt-in: set `IDAM_SHOW_BANNER=1` untuk menampilkan logo; `require()` tidak lagi membersihkan konsol aplikasi host.
- Metadata npm diperbaiki: URL repository/bugs/homepage ke repo `idam-baileys`, nama install di README diperbaiki ke `@kazehayadev1/idam-baileys`.
- Baru: `npm run lint` (`scripts/check-lib.js`, syntax-check seluruh `lib/` + WAProto; script lama menunjuk ke `src/` yang tidak ada) dan `npm test` (`scripts/smoke-test.js`).
- Port penuh ke monorepo upstream 7.3 (ESM + baileys-core WASM + libsignal baru + protococktail) direncanakan sebagai 2.0.0 - lihat `UPGRADE_AUDIT.md`.
- Belum diuji pada koneksi WhatsApp nyata.

## [1.1.0]

- Semua fitur IDAM-Baileys (1.0.10) digabung ke IDAM secara aditif. Inti protokol IDAM (handshake, libsignal, WABinary, LID, messages-recv) tidak diganti.
- Baru: VoIP (`sock.voip`), CallManager WASM (`sock.calls`), BaileysCaller, call-spec, MCP server, multi-session, auth state RoseDB/Mongo/MySQL/Postgres/Redis/NekoDB/SQLite/sql.js, security guard, StealthGuard.
- Baru: pesan rich (table, list, code, link, latex, unified, AIRich, Meta AI, html-app, rich-reader, bot-signature), sticker pack, scheduled message, payment, ekstra newsletter/channel (admin invite, pin, poll/quiz, direktori, statistik, moderasi), mex-argo, proto-stream, event response, tc-token (store/revoke/prune), `digestKeyBundle`, `rotateSignedPreKey`, `checkAccountHealth`, update profil/cover bisnis.
- Nama method yang sama di kedua paket memakai versi IDAM; versi IDAM hanya ditambahkan bila nama belum ada.
- WAProto diganti ke WhatsApp Web `2.3000.1057193885` (sumber: IDAM). Ditambah 119 entitas dan 26 enum baru. `GroupRootKeyShareEntry.expiryTimestampMs` hilang dari proto baru (tidak dipakai kode). `LIDMigrationMapping` dan `LIDMigrationMappingSyncPayload` dipertahankan. `WAProto.proto` ikut disertakan.
- Versi WhatsApp Web bawaan (fallback) disamakan ke `1057193885`.
- Dependensi baru: `rosedb`, `lru-cache`, `long`. Driver DB, `node-datachannel`, `@roamhq/wrtc` bersifat opsional (peer/optional).
- Tidak dipindah: sender-key-memory, cache metadata grup di `relayMessage`, noise-session, native-backend, whatsapp-rust-bridge.
- Belum diuji pada koneksi WhatsApp nyata.

## [1.0.0]

- Rilis pertama.
- WAProto diperbarui ke WhatsApp Web `2.3000.1056643362` (sumber: wppconnect-team/wa-proto): `index.js` dan `index.d.ts` dibangkitkan ulang. Entitas lama yang sudah tidak ada di proto terbaru (misalnya kelompok `Mandrake*` dan `Minos*`) ikut hilang; tidak ada yang dipakai kode paket ini.
- `LIDMigrationMapping` dan `LIDMigrationMappingSyncPayload` dipertahankan (dipakai `process-message`).
- Versi WhatsApp Web bawaan (fallback) disamakan ke build `1056643362`.
