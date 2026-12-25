"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseParticipantResults = exports.parseGroupParticipant = exports.assertInviteMessage = exports.normalizeInviteCode = exports.assertExpiration = exports.assertText = exports.assertOneOf = exports.assertOptionalParticipants = exports.assertParticipants = exports.assertGroupJid = exports.JOIN_APPROVAL_MODES = exports.MEMBER_ADD_MODES = exports.GROUP_SETTINGS = exports.REQUEST_ACTIONS = exports.PARTICIPANT_ACTIONS = void 0;
const boom_1 = require("@hapi/boom");
const WABinary_1 = require("../WABinary");
/* Group/community argument validation - clean-room implementation for IDAM Baileys.
   Each check throws a Boom 400 naming the method and argument, so a wrong call fails
   before a stanza is sent instead of returning an unexplained server error. */
const PARTICIPANT_ACTIONS = Object.freeze(['add', 'remove', 'promote', 'demote']);
exports.PARTICIPANT_ACTIONS = PARTICIPANT_ACTIONS;
const REQUEST_ACTIONS = Object.freeze(['approve', 'reject']);
exports.REQUEST_ACTIONS = REQUEST_ACTIONS;
const GROUP_SETTINGS = Object.freeze(['announcement', 'not_announcement', 'locked', 'unlocked']);
exports.GROUP_SETTINGS = GROUP_SETTINGS;
const MEMBER_ADD_MODES = Object.freeze(['admin_add', 'all_member_add']);
exports.MEMBER_ADD_MODES = MEMBER_ADD_MODES;
const JOIN_APPROVAL_MODES = Object.freeze(['on', 'off']);
exports.JOIN_APPROVAL_MODES = JOIN_APPROVAL_MODES;

const fail = (method, message) => { throw new boom_1.Boom(`${method}: ${message}`, { statusCode: 400, data: { operation: method } }); };
const failJid = (method, message, field) => { throw new boom_1.Boom(`${method}: ${message}`, { statusCode: 400, data: { operation: method, field } }); };
const isUserJid = (jid) => typeof jid === 'string' && !!(WABinary_1.isPnUser?.(jid) || WABinary_1.isLidUser?.(jid) || jid.endsWith('@s.whatsapp.net') || jid.endsWith('@lid'));

const assertGroupJid = (method, jid, name = 'jid') => {
    if (typeof jid !== 'string' || !WABinary_1.isJidGroup(jid) || !WABinary_1.jidDecode(jid)?.user) {
        failJid(method, `${name} must be a group jid (...@g.us), got ${String(jid)}`, name);
    }
};
exports.assertGroupJid = assertGroupJid;

const assertParticipants = (method, participants) => {
    if (!Array.isArray(participants) || participants.length === 0) fail(method, 'participants must be a non-empty array of user jids');
    const invalid = participants.filter(jid => !isUserJid(jid));
    if (invalid.length) failJid(method, `not a user jid: ${invalid.map(String).join(', ')}`, 'participants');
};
exports.assertParticipants = assertParticipants;

const assertOptionalParticipants = (method, participants) => {
    if (participants === undefined || (Array.isArray(participants) && participants.length === 0)) return;
    assertParticipants(method, participants);
};
exports.assertOptionalParticipants = assertOptionalParticipants;

const assertOneOf = (method, name, value, allowed) => {
    if (!allowed.includes(value)) fail(method, `${name} must be one of ${allowed.map(v => `'${v}'`).join(', ')}, got ${String(value)}`);
};
exports.assertOneOf = assertOneOf;

const assertText = (method, name, value) => {
    if (typeof value !== 'string' || !value.trim()) fail(method, `${name} must be a non-empty string`);
};
exports.assertText = assertText;

const assertExpiration = (method, value) => {
    if (!Number.isInteger(value) || value < 0) fail(method, `expiration must be a whole number of seconds (0 turns it off), got ${String(value)}`);
};
exports.assertExpiration = assertExpiration;

const normalizeInviteCode = (method, code) => {
    if (typeof code !== 'string') fail(method, 'code must be an invite code or link');
    const trimmed = code.trim();
    const fromLink = trimmed.match(/^(?:https?:\/\/)?chat\.whatsapp\.com\/(?:invite\/)?([A-Za-z0-9]+)\/?(?:[?#].*)?$/);
    const result = fromLink ? fromLink[1] : trimmed;
    if (!/^[A-Za-z0-9]+$/.test(result)) fail(method, `not an invite code or link: ${code}`);
    return result;
};
exports.normalizeInviteCode = normalizeInviteCode;

const assertInviteMessage = (method, inviteMessage) => {
    if (!inviteMessage || typeof inviteMessage !== 'object') fail(method, 'inviteMessage must be the received groupInviteMessage');
    assertGroupJid(method, inviteMessage.groupJid, 'inviteMessage.groupJid');
    if (!inviteMessage.inviteCode) fail(method, 'inviteMessage has no invite code; it may have expired');
};
exports.assertInviteMessage = assertInviteMessage;

const isLidPnPair = (lid, pn) => (WABinary_1.isLidUser?.(lid) && WABinary_1.isPnUser?.(pn)) || (String(lid).endsWith('@hosted.lid') && String(pn).endsWith('@hosted'));
const parseGroupParticipant = ({ attrs }) => ({
    id: attrs.jid,
    phoneNumber: isLidPnPair(attrs.jid, attrs.phone_number) ? attrs.phone_number : undefined,
    lid: isLidPnPair(attrs.lid, attrs.jid) ? attrs.lid : undefined,
    username: attrs.participant_username || attrs.username || undefined,
    admin: attrs.type || null
});
exports.parseGroupParticipant = parseGroupParticipant;

const parseParticipantResults = (result, parentTag, actionTag) => {
    const parent = parentTag ? (0, WABinary_1.getBinaryNodeChild)(result, parentTag) : result;
    const node = parent ? (0, WABinary_1.getBinaryNodeChild)(parent, actionTag) : undefined;
    return (0, WABinary_1.getBinaryNodeChildren)(node, 'participant');
};
exports.parseParticipantResults = parseParticipantResults;
