// wa-multi (MIT) ported for IDAM-Baileys Batch J-13: multi-socket manager
// with per-user auth stores (SQLite/Postgres), pairing flow, reconnect
// policy, and per-account send scheduling.
'use strict';

module.exports = {
  ...require('./socket-manager'),
  ...require('./errors'),
  ...require('./send-scheduler'),
  ...require('./session-store'),
  ...require('./auth-store'),
  ...require('./auth-state'),
};
