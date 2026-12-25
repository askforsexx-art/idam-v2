// Simple logger for the WaMulti manager (wa-multi port, Batch J-13).
// wa-multi's logger was a styled console/pino hybrid; this keeps the same
// surface (default logger with .pino, .child, .success) on top of pino.
const pino = require('pino');

function makeLogger(base) {
  const wrap = (level) => (msg, ...args) => {
    try {
      if (args.length && args[args.length - 1] && typeof args[args.length - 1] === 'object' && !Array.isArray(args[args.length - 1])) {
        base[level](args.pop(), msg);
      } else {
        base[level](msg, ...args);
      }
    } catch {}
  };
  return {
    pino: base,
    trace: wrap('trace'),
    debug: wrap('debug'),
    info: wrap('info'),
    warn: wrap('warn'),
    error: wrap('error'),
    fatal: wrap('fatal'),
    success: wrap('info'),
    child: (bindings) => makeLogger(base.child(bindings || {})),
  };
}

const logger = makeLogger(pino({ level: process.env.WA_MULTI_LOG_LEVEL || 'silent' }));
module.exports = logger;
module.exports.default = logger;
