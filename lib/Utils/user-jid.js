'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeUserJid = exports.normalizeStatusPoster = void 0;
const WABinary_1 = require('../WABinary');
const normalizeUserJid = (jid) => typeof jid === 'string' && /^[1-9]\d*(?::\d+)?@(?:s\.whatsapp\.net|c\.us|lid)$/.test(jid)
    ? (0, WABinary_1.jidNormalizedUser)(jid)
    : undefined;
exports.normalizeUserJid = normalizeUserJid;
const normalizeStatusPoster = (jid) => normalizeUserJid(jid) ?? (typeof jid === 'string' && (0, WABinary_1.isJidGroup)(jid) ? jid : undefined);
exports.normalizeStatusPoster = normalizeStatusPoster;
