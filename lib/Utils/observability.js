// Clean-room implementation (semantics from baileys-antiban observability,
// MIT) for IDAM-Baileys Batch J-13. Console logger factory plus the
// Prometheus surface, delegated to guardian-metrics (the native
// implementation in this codebase).
'use strict';

const pino = require('pino');
const guardianMetrics = require('./guardian-metrics');

function createConsoleLogger(prefix = '[idam-antiban]') {
  const base = pino({ level: process.env.IDAM_ANTIBAN_LOG_LEVEL || 'silent' });
  const wrap = (level) => (msg, ...args) => {
    try {
      const text = `${prefix} ${msg}`;
      if (args.length && args[args.length - 1] && typeof args[args.length - 1] === 'object' && !Array.isArray(args[args.length - 1])) {
        base[level](args.pop(), text);
      } else {
        base[level](text, ...args);
      }
    } catch {}
  };
  return {
    trace: wrap('trace'),
    debug: wrap('debug'),
    info: wrap('info'),
    warn: wrap('warn'),
    error: wrap('error'),
    fatal: wrap('fatal'),
    child: () => createConsoleLogger(prefix),
  };
}

module.exports = {
  createConsoleLogger,
  renderGuardianPrometheus: guardianMetrics.renderGuardianPrometheus,
  exportPrometheusMetrics: (...args) => guardianMetrics.exportPrometheusMetrics(...args),
  createMetricsHandler: (...args) => guardianMetrics.createMetricsHandler(...args),
  createPeriodicExporter: (...args) => guardianMetrics.createPeriodicExporter(...args),
};
