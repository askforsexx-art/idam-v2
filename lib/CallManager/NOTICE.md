# CallManager

Port dari `baileys-voip` 0.1.1 (WhiskeySockets, MIT) lewat baileys-main / elaina-baileys
(RexxHayanasi, MIT). Mesin panggilan: `whatsapp-rust` yang dikompilasi ke WebAssembly,
`pkg/baileys_voip_bg.wasm` disertakan tanpa diubah. Lisensi MIT asli ada di `LICENSE`,
desain di `DESIGN.md`. Codec MLow (clean-room) dan opus1 punya catatan provenance di DESIGN.md.

Perubahan khusus kurosaki: `dist/baileys-shim.js`, `dist/tc-token.js` + `dist/tc-utils.js`
(helper tc-token rc14 dibuat lokal), `compat.js`, `index.js`.
