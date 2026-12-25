# Baileys-Neo vendored components (GPL-3.0)

This directory contains verbatim copies of the standalone utility modules
from **Baileys-Neo** (by NABIL), redistributed under the GNU General
Public License v3.0. The full license text is in `LICENSE` next to this
file, and each source file keeps its original GPL header.

Why vendored instead of merged into `lib/`:

- The rest of this repository is MIT-licensed. GPL-3.0 code cannot be
  merged into the MIT core without relicensing the whole work, so these
  components live here, isolated, under their own license.
- Several Neo modules depend on Neo's internal `Rift` runtime and
  `#vendor/*` aliases that do not exist in this codebase; only the
  dependency-free standalone modules were vendored.

The corresponding *mechanisms* are already integrated natively in the
MIT core (`lib/`), implemented for this codebase:

- Encrypted auth state (AES-256-GCM at rest, pre-key pruning/compaction):
  `useSqliteAuthState` / `useMultiFileAuthState` options
- Unified code tokenizer profiles (legacy / v2 / AI-rich):
  `Utils/rich-message-utils` + `Utils/message-composer`
- LID↔PN pair collection and persistent mapping:
  `signalRepository.lidMapping`, `lid-mapping.update` events
- `<biz>` node attachment for interactive messages:
  `lib/Socket/messages-send.js`
- Keyed mutexes: `Utils/mutex`

Vendored files: `banner.js`, `browser-utils.js`,
`companion-reg-client-utils.js`, `crypto.js`, `file-locks.js`,
`history.js`, `identity-change-handler.js`, `identity-resolver.js`,
`interactive-biz.js`, `lid-pn.js`, `lock-manager.js`, `lt-hash.js`,
`make-mutex.js` (from Baileys-Neo `src/Utils/`).
