# Credits

IDAM-Baileys dibuat di atas kerja banyak orang:

- **Baileys** (WhiskeySockets/Baileys, awalnya oleh Adhiraj Singh): basis library.
- **levvleys** dan **@rennzsync/baileys**: sebagian fitur diporting dari proyek mereka.
- **@levvsync/baileys** (LevviSync, https://github.com/lepzsync/baileys, MIT): metadata relay otomatis, `photoPoll`, `buttonLocation`, `rawMessage`, `resetSenderKey`.
- **Nixel** (NIXCODE): `sendPrivateRelay`. Watermark di kode wajib dipertahankan; fitur ini tidak boleh diklaim sebagai karya asli atau didistribusikan sebagai produk terpisah.
- **Kaze**, **Kelvin**, **Tayro**: modifikasi dan pemeliharaan IDAM-Baileys.

Lisensi: MIT (lihat `LICENSE`).

## IDAM-Baileys (formerly Kurosaki-Baileys / RaidenX-Baileys)

IDAM-Baileys adalah nama baru untuk lini fork modded ini (sebelumnya Kurosaki-Baileys, lalu RaidenX-Baileys). Fitur VoIP, CallManager, rich message, auth state multi-DB, newsletter extra, MCP, dan WAProto 2.3000.1057193885 pada rilis 1.1.0 berasal dari lini Kurosaki-Baileys oleh Kaze.

Port pada rilis 2.0.0 (semua MIT, kredit dipertahankan di komentar kode):
- **Khyz-Baileys** (Khyz-Tzyy): pola anti rate-limit send queue, `onTarget` pada relayMessage, carousel shorthand pada sendMessage.
- **toxic-baileys** (xhclintohn/Baileys): enkripsi AES-256-GCM + pruning pre-key + compaction pada SQLite auth state, pruning pre-key multi-file.
- **@itsliaaa/baileys**: newsletter media path map eksplisit + server thumb/transcode untuk upload media newsletter.
- **Elaina-Baileys** (rexxzyid, via xvnsync/xbaileys): chat theme/wallpaper protocol messages, validasi username WhatsApp, pola UsernameMappingStore.
- **wa-multi-socket** (nightx-rebel): pola multi-session send queue (interval+jitter, queue per sesi) dan batas pairing konkuren.

- **Elaina-Baileys lineage / xbaileys (`view-once.js`, `auto-follow.js`, spoofAndroid di `validate-connection.js`, `Browsers.android`):** `readViewOnce` PDO placeholder-resend + `viewOnce` socket options dan newsletter `autoFollow` diport dari desain Elaina-Baileys (oleh RexxHayanasi, MIT) sebagaimana disalurkan fork xbaileys/BrunoSobrino rabbitxmd; implementasi di sini berbasis event (bukan polling) dan daftar auto-follow hanya dari config pengguna.
- **toxic-baileys (`xhclintohn/Baileys`):** `getViewOnceMedia` / `downloadViewOnceMessage` / `handleViewOnce` sender-copy handler diport ke `lib/Utils/view-once.js`.
