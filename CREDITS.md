# Credits

**IDAM-Baileys** — maintained by [askforsexx-art](https://github.com/askforsexx-art).
Contact: WhatsApp [+2348131210749](https://wa.me/2348131210749).

IDAM-Baileys is built on top of [Baileys](https://github.com/WhiskeySockets/Baileys)
by WhiskeySockets (MIT License), and extends it with the IDAM feature set:
account-guardian anti-ban layer, spam shield and reporting suite, ban checker,
community API, rich/interactive message builders, VoIP calls, payments,
encrypted SQLite auth state, group-history sync, and more.

Some components were ported from MIT-licensed community forks (see the
per-file headers in `lib/` for the source of each port).

Baileys-Neo components are vendored, unmodified, under GPL-3.0 in
`vendor/neo/` (license preserved there). Their corresponding mechanisms —
encrypted auth state, unified code tokenization, LID/PN mapping, the
`<biz>` node for interactive messages, keyed mutexes — are implemented
natively in the MIT core under `lib/`.
