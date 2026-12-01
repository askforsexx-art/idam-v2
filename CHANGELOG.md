# Changelog

Semua perubahan penting pada **Raiden-Baileys** dicatat di sini.

## [1.0.0]

- Rilis pertama.
- WAProto diperbarui ke WhatsApp Web `2.3000.1056643362` (sumber: wppconnect-team/wa-proto): `index.js` dan `index.d.ts` dibangkitkan ulang. Entitas lama yang sudah tidak ada di proto terbaru (misalnya kelompok `Mandrake*` dan `Minos*`) ikut hilang; tidak ada yang dipakai kode paket ini.
- `LIDMigrationMapping` dan `LIDMigrationMappingSyncPayload` dipertahankan (dipakai `process-message`).
- Versi WhatsApp Web bawaan (fallback) disamakan ke build `1056643362`.
