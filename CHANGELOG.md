# Changelog

Semua perubahan penting pada **Raiden-Baileys** dicatat di sini.

## [1.1.0]

- Semua fitur Kurosaki-Baileys (1.0.10) digabung ke RaidenX secara aditif. Inti protokol RaidenX (handshake, libsignal, WABinary, LID, messages-recv) tidak diganti.
- Baru: VoIP (`sock.voip`), CallManager WASM (`sock.calls`), BaileysCaller, call-spec, MCP server, multi-session, auth state RoseDB/Mongo/MySQL/Postgres/Redis/NekoDB/SQLite/sql.js, security guard, StealthGuard.
- Baru: pesan rich (table, list, code, link, latex, unified, AIRich, Meta AI, html-app, rich-reader, bot-signature), sticker pack, scheduled message, payment, ekstra newsletter/channel (admin invite, pin, poll/quiz, direktori, statistik, moderasi), mex-argo, proto-stream, event response, tc-token (store/revoke/prune), `digestKeyBundle`, `rotateSignedPreKey`, `checkAccountHealth`, update profil/cover bisnis.
- Nama method yang sama di kedua paket memakai versi RaidenX; versi Kurosaki hanya ditambahkan bila nama belum ada.
- WAProto diganti ke WhatsApp Web `2.3000.1057193885` (sumber: Kurosaki). Ditambah 119 entitas dan 26 enum baru. `GroupRootKeyShareEntry.expiryTimestampMs` hilang dari proto baru (tidak dipakai kode). `LIDMigrationMapping` dan `LIDMigrationMappingSyncPayload` dipertahankan. `WAProto.proto` ikut disertakan.
- Versi WhatsApp Web bawaan (fallback) disamakan ke `1057193885`.
- Dependensi baru: `rosedb`, `lru-cache`, `long`. Driver DB, `node-datachannel`, `@roamhq/wrtc` bersifat opsional (peer/optional).
- Tidak dipindah: sender-key-memory, cache metadata grup di `relayMessage`, noise-session, native-backend, whatsapp-rust-bridge.
- Belum diuji pada koneksi WhatsApp nyata.

## [1.0.0]

- Rilis pertama.
- WAProto diperbarui ke WhatsApp Web `2.3000.1056643362` (sumber: wppconnect-team/wa-proto): `index.js` dan `index.d.ts` dibangkitkan ulang. Entitas lama yang sudah tidak ada di proto terbaru (misalnya kelompok `Mandrake*` dan `Minos*`) ikut hilang; tidak ada yang dipakai kode paket ini.
- `LIDMigrationMapping` dan `LIDMigrationMappingSyncPayload` dipertahankan (dipakai `process-message`).
- Versi WhatsApp Web bawaan (fallback) disamakan ke build `1056643362`.
