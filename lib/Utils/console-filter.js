"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.installConsoleFilter = void 0;
const SIGNAL_NOISE = [
    'Closing session:',
    'Opening session:',
    'Closing open session',
    'Closing stale open session',
    'Removing old closed session',
    'Session already closed',
    'Session already open',
    'Migrating session to:',
    'Duplicate PreKeyWhisperMessage',
    'SessionEntry {'
];
const isNoise = (args) => args.some(arg => {
    if (typeof arg === 'string') {
        return SIGNAL_NOISE.some(pattern => arg.includes(pattern));
    }
    return typeof arg === 'object' && arg !== null && arg.constructor?.name === 'SessionEntry';
});
const INSTALLED = Symbol.for('idam-baileys.console-filter');
const installConsoleFilter = () => {
    const globalAny = globalThis;
    if (globalAny[INSTALLED] || process.env.IDAM_BAILEYS_VERBOSE) {
        return;
    }
    globalAny[INSTALLED] = true;
    for (const level of ['log', 'info', 'warn', 'error', 'debug']) {
        const original = console[level].bind(console);
        console[level] = (...args) => {
            if (isNoise(args)) {
                return;
            }
            original(...args);
        };
    }
};
exports.installConsoleFilter = installConsoleFilter;
