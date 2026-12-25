"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractAIGroupMetadata = exports.attachAIGroupsMethods = exports.makeAIGroupsSocket = void 0;
const Types_1 = require("../Types");
const generics_1 = require("../Utils/generics");
const WABinary_1 = require("../WABinary");
const communities_1 = require("./communities");

/* WhatsApp AI-powered groups. Ported from toxic-baileys Socket/aigroups.js (MIT). */

const extractAIGroupMetadata = (result) => {
    const createNode = (0, WABinary_1.getBinaryNodeChild)(result, 'create');
    const group = (0, WABinary_1.getBinaryNodeChild)(createNode || result, 'group') || (0, WABinary_1.getBinaryNodeChild)(result, 'group');
    const descChild = group ? (0, WABinary_1.getBinaryNodeChild)(group, 'description') : undefined;
    let desc;
    let descId;
    let descOwner;
    let descOwnerPn;
    let descTime;
    if (descChild) {
        desc = (0, WABinary_1.getBinaryNodeChildString)(descChild, 'body');
        descOwner = descChild.attrs.participant ? (0, WABinary_1.jidNormalizedUser)(descChild.attrs.participant) : undefined;
        descOwnerPn = descChild.attrs.participant_pn ? (0, WABinary_1.jidNormalizedUser)(descChild.attrs.participant_pn) : undefined;
        descTime = +(descChild.attrs.t ?? 0);
        descId = descChild.attrs.id;
    }
    const rawId = group?.attrs.id ?? '';
    const groupId = rawId.includes('@') ? rawId : (0, WABinary_1.jidEncode)(rawId, 'g.us');
    const eph = group ? (0, WABinary_1.getBinaryNodeChild)(group, 'ephemeral')?.attrs.expiration : undefined;
    return {
        id: groupId,
        subject: group?.attrs.subject ?? '',
        subjectTime: +(group?.attrs.s_t ?? 0),
        creation: +(group?.attrs.creation ?? 0),
        owner: group?.attrs.creator ? (0, WABinary_1.jidNormalizedUser)(group.attrs.creator) : undefined,
        size: group?.attrs.size ? +group.attrs.size : (group ? (0, WABinary_1.getBinaryNodeChildren)(group, 'participant').length : 0),
        desc,
        descId,
        descOwner,
        descOwnerPn,
        descTime: descTime ?? 0,
        addressingMode: group?.attrs.addressing_mode === 'lid' ? Types_1.WAMessageAddressingMode?.LID : Types_1.WAMessageAddressingMode?.PN,
        participants: group ? (0, WABinary_1.getBinaryNodeChildren)(group, 'participant').map(({ attrs }) => ({
            id: attrs.jid ?? '',
            phoneNumber: WABinary_1.isLidUser?.(attrs.jid ?? '') && WABinary_1.isPnUser?.(attrs.phone_number ?? '') ? attrs.phone_number : undefined,
            lid: WABinary_1.isPnUser?.(attrs.jid ?? '') && WABinary_1.isLidUser?.(attrs.lid ?? '') ? attrs.lid : undefined,
            admin: attrs.type || null
        })) : [],
        ephemeralDuration: eph ? +eph : undefined
    };
};
exports.extractAIGroupMetadata = extractAIGroupMetadata;

const attachAIGroupsMethods = ({ query, ws, ev }) => {
    const aiGroupQuery = async (jid, type, content) => query({ tag: 'iq', attrs: { type, xmlns: 'w:g2', to: jid }, content });
    const aiGroupMetadata = async (jid) => {
        const result = await aiGroupQuery(jid, 'get', [{ tag: 'query', attrs: { request: 'interactive' } }]);
        return extractAIGroupMetadata(result);
    };
    if (ws?.on && ev?.emit) {
        ws.on('CB:notification,w:gp2', async (node) => {
            const { attrs, content } = node;
            if (!Array.isArray(content) || content.length === 0) return;
            const inner = content[0];
            const tag = inner.tag;
            const groupId = typeof attrs.from === 'string'
                ? attrs.from
                : attrs.from?.$1?.user
                    ? (0, WABinary_1.jidEncode)(attrs.from.$1.user, 'g.us')
                    : undefined;
            if (!groupId) return;
            if (tag === 'create') {
                try {
                    const meta = await aiGroupMetadata(groupId);
                    ev.emit('groups.upsert', [meta]);
                } catch {
                    ev.emit('groups.upsert', [{ id: groupId }]);
                }
            } else if (tag === 'promote' || tag === 'demote' || tag === 'remove' || tag === 'add') {
                const participants = (0, WABinary_1.getBinaryNodeChildren)(inner, 'participant')
                    .map((p) => {
                        const jid = p.attrs.jid;
                        if (typeof jid === 'string') return jid;
                        if (jid?.$1) return (0, WABinary_1.jidEncode)(jid.$1.user, jid.$1.server || 's.whatsapp.net');
                        return undefined;
                    })
                    .filter((j) => typeof j === 'string');
                ev.emit('group-participants.update', { id: groupId, author: '', participants, action: tag });
            } else if (tag === 'subject') {
                ev.emit('groups.update', [{ id: groupId, subject: inner.attrs?.subject }]);
            }
        });
    }
    return {
        aiGroupMetadata,
        aiGroupCreate: async (subject, participants = [], options = {}) => {
            if (!Array.isArray(participants)) participants = [];
            const key = (0, generics_1.generateMessageIDV2)();
            const { ephemeralExpiration = 86400, memberAddMode = 'all_member_add', memberShareGroupHistoryMode = 'all_member_share', memberLinkMode = 'all_member_link' } = options;
            const result = await aiGroupQuery('@g.us', 'set', [
                {
                    tag: 'create',
                    attrs: { subject, key },
                    content: participants.map(jid => ({ tag: 'participant', attrs: { jid } }))
                },
                {
                    tag: 'linked_parent',
                    attrs: {},
                    content: [
                        { tag: 'ephemeral', attrs: { expiration: ephemeralExpiration.toString() } },
                        { tag: 'member_add_mode', attrs: {}, content: Buffer.from(memberAddMode, 'utf-8') },
                        { tag: 'member_share_group_history_mode', attrs: {}, content: Buffer.from(memberShareGroupHistoryMode, 'utf-8') },
                        { tag: 'member_link_mode', attrs: {}, content: Buffer.from(memberLinkMode, 'utf-8') }
                    ]
                }
            ]);
            return extractAIGroupMetadata(result);
        },
        aiGroupAddBot: async (jid, botUser = '867051314767696') => {
            const result = await aiGroupQuery(jid, 'set', [
                { tag: 'add', attrs: {}, content: [{ tag: 'participant', attrs: { jid: `${botUser}@bot` } }] }
            ]);
            const node = (0, WABinary_1.getBinaryNodeChild)(result, 'add');
            return (0, WABinary_1.getBinaryNodeChildren)(node, 'participant').map(p => ({ status: p.attrs.error || '200', jid: p.attrs.jid }));
        },
        aiGroupLeave: async (id) => {
            await aiGroupQuery('@g.us', 'set', [{ tag: 'leave', attrs: {}, content: [{ tag: 'group', attrs: { id } }] }]);
        },
        aiGroupParticipantsUpdate: async (jid, participants, action) => {
            const result = await aiGroupQuery(jid, 'set', [
                { tag: action, attrs: {}, content: participants.map(jid => ({ tag: 'participant', attrs: { jid } })) }
            ]);
            const node = (0, WABinary_1.getBinaryNodeChild)(result, action);
            return (0, WABinary_1.getBinaryNodeChildren)(node, 'participant').map(p => ({ status: p.attrs.error || '200', jid: p.attrs.jid, content: p }));
        },
        aiGroupUpdateSubject: async (jid, subject) => {
            await aiGroupQuery(jid, 'set', [{ tag: 'subject', attrs: {}, content: Buffer.from(subject, 'utf-8') }]);
        },
        aiGroupInviteCode: async (jid) => {
            const result = await aiGroupQuery(jid, 'get', [{ tag: 'invite', attrs: {} }]);
            return (0, WABinary_1.getBinaryNodeChild)(result, 'invite')?.attrs.code;
        },
        aiGroupRevokeInvite: async (jid) => {
            const result = await aiGroupQuery(jid, 'set', [{ tag: 'invite', attrs: {} }]);
            return (0, WABinary_1.getBinaryNodeChild)(result, 'invite')?.attrs.code;
        },
        aiGroupAcceptInvite: async (code) => {
            const results = await aiGroupQuery('@g.us', 'set', [{ tag: 'invite', attrs: { code } }]);
            return (0, WABinary_1.getBinaryNodeChild)(results, 'group')?.attrs.jid;
        },
        aiGroupSettingUpdate: async (jid, setting) => {
            await aiGroupQuery(jid, 'set', [{ tag: setting, attrs: {} }]);
        },
        aiGroupToggleEphemeral: async (jid, ephemeralExpiration) => {
            const content = ephemeralExpiration
                ? { tag: 'ephemeral', attrs: { expiration: ephemeralExpiration.toString() } }
                : { tag: 'not_ephemeral', attrs: {} };
            await aiGroupQuery(jid, 'set', [content]);
        }
    };
};
exports.attachAIGroupsMethods = attachAIGroupsMethods;

const makeAIGroupsSocket = (config) => {
    const sock = (0, communities_1.makeCommunitiesSocket)(config);
    return { ...sock, ...attachAIGroupsMethods({ query: sock.query, ws: sock.ws, ev: sock.ev }) };
};
exports.makeAIGroupsSocket = makeAIGroupsSocket;
