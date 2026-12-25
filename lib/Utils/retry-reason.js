// Clean-room implementation (semantics from baileys-antiban retryReason,
// MIT) for IDAM-Baileys Batch J-13. WhatsApp retry-request reason codes,
// including the Bad-MAC family that usually means a Signal session needs
// re-creation rather than another blind retry.
'use strict';

const MessageRetryReason = Object.freeze({
  UnknownError: 0,
  GenericError: 1,
  SignalErrorInvalidKeyId: 3,
  SignalErrorInvalidMessage: 4,
  SignalErrorNoSession: 5,
  SignalErrorBadMac: 7,
  MessageExpired: 8,
  DecryptionError: 9,
});

const MAC_ERROR_CODES = new Set([
  MessageRetryReason.SignalErrorBadMac,
  MessageRetryReason.SignalErrorInvalidMessage,
  MessageRetryReason.SignalErrorNoSession,
  MessageRetryReason.SignalErrorInvalidKeyId,
]);

const REASON_NAMES = Object.freeze(Object.fromEntries(
  Object.entries(MessageRetryReason).map(([name, code]) => [code, name]),
));

const REASON_DESCRIPTIONS = {
  [MessageRetryReason.UnknownError]: 'Unknown retry reason',
  [MessageRetryReason.GenericError]: 'Generic retry requested by the peer device',
  [MessageRetryReason.SignalErrorInvalidKeyId]: 'Invalid key id (stale or replaced pre-key)',
  [MessageRetryReason.SignalErrorInvalidMessage]: 'Invalid Signal message (corrupt or version mismatch)',
  [MessageRetryReason.SignalErrorNoSession]: 'No Signal session for this device',
  [MessageRetryReason.SignalErrorBadMac]: 'Bad MAC: decryption failed authentication (session divergence, often LID/PN related)',
  [MessageRetryReason.MessageExpired]: 'Original message expired before it could be resent',
  [MessageRetryReason.DecryptionError]: 'Decryption error on the peer device',
};

function parseRetryReason(code) {
  if (code === undefined || code === null)
    return MessageRetryReason.UnknownError;
  // Accept {reason} / {code} style objects as well as raw codes.
  if (typeof code === 'object')
    code = code.reason ?? code.code ?? code.retryReason;
  const n = typeof code === 'string' ? parseInt(code, 10) : code;
  if (typeof n !== 'number' || Number.isNaN(n))
    return MessageRetryReason.UnknownError;
  return Object.values(MessageRetryReason).includes(n) ? n : MessageRetryReason.UnknownError;
}

function isMacError(reason) {
  const parsed = typeof reason === 'object' && reason !== null ? parseRetryReason(reason) : reason;
  return MAC_ERROR_CODES.has(parsed);
}

function getRetryReasonDescription(reason) {
  return REASON_DESCRIPTIONS[parseRetryReason(reason)] || REASON_DESCRIPTIONS[MessageRetryReason.UnknownError];
}

function getRetryReasonName(reason) {
  return REASON_NAMES[parseRetryReason(reason)] || 'UnknownError';
}

module.exports = {
  MessageRetryReason,
  MAC_ERROR_CODES,
  REASON_NAMES,
  parseRetryReason,
  isMacError,
  getRetryReasonDescription,
  getRetryReasonName,
};
