"use strict";








Object.defineProperty(exports, "__esModule", { value: true });
exports.USERNAME_MIN_LENGTH = 3;
exports.USERNAME_MAX_LENGTH = 35;
exports.USERNAME_PIN_LENGTH = 4;
exports.UsernameValidationError = {
    INVALID_CHARACTER: 'INVALID_CHARACTER',
    INVALID_LENGTH: 'INVALID_LENGTH',
    INVALID_NO_LETTERS: 'INVALID_NO_LETTERS',
    INVALID_PERIODS: 'INVALID_PERIODS',
    INVALID_DOMAIN_SUFFIX: 'INVALID_DOMAIN_SUFFIX',
    INVALID_WWW_PREFIX: 'INVALID_WWW_PREFIX',
    INVALID_WORD: 'INVALID_WORD'
};
const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
const LETTER_SET = new Set(LETTERS.split(''));
const ALLOWED_SET = new Set([...LETTERS.split(''), ...DIGITS.split(''), '_', '.']);
const RESERVED_SUFFIXES = ['.com', '.org', '.net', '.int', '.edu', '.gov', '.mil', '.arpa', '.html', '.htm', '.txt', '.xml'];
const RESERVED_WORDS = ['whatsapp', 'instagram', 'facebook', 'oculus'];
const PIN_PATTERN = /^[0-9]{4}$/;
const stripUsernamePrefix = (username) => typeof username === 'string' && username.startsWith('@') ? username.slice(1) : username;
const displayUsername = (username) => '@' + stripUsernamePrefix(username);
const validateUsername = (username) => {
    const value = stripUsernamePrefix(username);
    const E = exports.UsernameValidationError;
    if (typeof value !== 'string') return { isValid: false, errorType: E.INVALID_CHARACTER };
    const characters = Array.from(value);
    if (!characters.every(c => ALLOWED_SET.has(c))) return { isValid: false, errorType: E.INVALID_CHARACTER };
    if (value.length < exports.USERNAME_MIN_LENGTH || value.length > exports.USERNAME_MAX_LENGTH) return { isValid: false, errorType: E.INVALID_LENGTH };
    if (!characters.some(c => LETTER_SET.has(c))) return { isValid: false, errorType: E.INVALID_NO_LETTERS };
    if (value.startsWith('.') || value.endsWith('.') || value.includes('..')) return { isValid: false, errorType: E.INVALID_PERIODS };
    const lowered = value.toLowerCase();
    if (lowered.startsWith('www.')) return { isValid: false, errorType: E.INVALID_WWW_PREFIX };
    if (RESERVED_SUFFIXES.some(s => lowered.endsWith(s))) return { isValid: false, errorType: E.INVALID_DOMAIN_SUFFIX };
    if (RESERVED_WORDS.some(w => lowered.includes(w))) return { isValid: false, errorType: E.INVALID_WORD };
    return { isValid: true };
};
const isUsernamePin = (pin) => typeof pin === 'string' && PIN_PATTERN.test(pin);
exports.stripUsernamePrefix = stripUsernamePrefix;
exports.displayUsername = displayUsername;
exports.validateUsername = validateUsername;
exports.isUsernamePin = isUsernamePin;
exports.normalizeUsername = (username) => stripUsernamePrefix(username).toLowerCase();

const USERNAME_KEY_REGEX = /^([0-9]{4}|[A-Z0-9]{6})$/;
const isUsernameKey = (key) => typeof key === 'string' && USERNAME_KEY_REGEX.test(key);
exports.isUsernameKey = isUsernameKey;
const preferLidUsername = (jid, alt) => (typeof alt === 'string' && alt.endsWith('@lid') ? alt : jid);
const getMessageKeyUsernames = (key) => [
    { id: preferLidUsername(key?.remoteJid, key?.remoteJidAlt), username: key?.remoteJidUsername },
    { id: preferLidUsername(key?.participant, key?.participantAlt), username: key?.participantUsername }
];
exports.getMessageKeyUsernames = getMessageKeyUsernames;
const getGroupMetadataUsernames = (metadata) => [
    { id: metadata.owner, username: metadata.ownerUsername },
    { id: metadata.subjectOwner, username: metadata.subjectOwnerUsername },
    { id: metadata.descOwner, username: metadata.descOwnerUsername },
    ...metadata.participants.map(({ id, lid, username }) => ({ id: preferLidUsername(id, lid), username }))
];
exports.getGroupMetadataUsernames = getGroupMetadataUsernames;
