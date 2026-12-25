"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { proto } = require('../../WAProto');
const { WAMessageStubType, QueryIds, XWAPaths } = require('../Types');
const { Boom } = require('@hapi/boom');
const { generateMessageID, generateMessageIDV2, unixTimestampSeconds } = require('../Utils');
const logger_mod = require('../Utils/logger');
const logger = logger_mod && logger_mod.__esModule ? logger_mod.default : logger_mod;
const { getBinaryNodeChild, getBinaryNodeChildren, getBinaryNodeChildString, jidEncode, jidNormalizedUser } = require('../WABinary');
const { makeRegistrationSocket } = require('./registration');
const { isCommunityGroupJid } = require('../Utils/community');
const { normalizeUserJid } = require('../Utils/user-jid');
const { executeWMexQuery } = require('./mex');
const { extractGroupMetadata } = require('./groups');
const malformedCommunityReply = () => new Boom('Invalid community response', { statusCode: 502 });
const checkGroups = (...ids) => {
    if (!ids.every(isCommunityGroupJid))
        throw new Boom('Expected a group JID', { statusCode: 400 });
};
const edgeNodes = (connection) => {
    if (!Array.isArray(connection?.edges))
        throw malformedCommunityReply();
    return connection.edges.map(edge => {
        if (!isCommunityGroupJid(edge?.node?.id))
            throw malformedCommunityReply();
        return edge.node;
    });
};
const subgroupInfo = (parentGroupId, node, defaultSubgroup = false) => {
    if (!isCommunityGroupJid(node?.id) ||
        typeof node.subject?.value !== 'string' ||
        node.subject.creation_time === null ||
        !Number.isFinite(Number(node.subject.creation_time)))
        throw malformedCommunityReply();
    return {
        id: node.id,
        parentGroupId,
        subject: node.subject.value,
        subjectTime: Number(node.subject.creation_time),
        defaultSubgroup,
        generalSubgroup: node.properties?.general_chat === true,
        hiddenSubgroup: node.properties?.hidden_group === true,
        membershipApprovalMode: node.properties?.membership_approval_mode_enabled === true,
        membershipApprovalRequest: (node.membership_approval_requests?.total_count ?? 0) > 0
    };
};
const makeCommunitiesSocket = (config) => {
    const sock = makeRegistrationSocket(config);
    const { authState, ev, query, upsertMessage, requestAppStateSyncKey } = sock;
    let syncKeyResolverReady = false;
    ev.on('connection.update', ({ connection }) => {
        if (connection !== 'open') return;
        if (!syncKeyResolverReady) syncKeyResolverReady = true;
        try {
            const resolver = require('../Utils/sync-key-auto-resolve').makeSyncKeyAutoResolver({ authState, requestKey: (ids) => (requestAppStateSyncKey ? requestAppStateSyncKey(ids) : (0, Utils_1.ensureAppStateSyncKey)(authState, ids)) });
            resolver().catch(() => { });
        } catch { }
    });
    const communityQuery = async (jid, type, content) => query({
        tag: 'iq',
        attrs: {
            type,
            xmlns: 'w:g2',
            to: jid
        },
        content
    });
    const communityDirectory = (parent, hint, queryId) => {
        checkGroups(parent);
        if (hint !== undefined)
            checkGroups(hint);
        const variables = queryId === QueryIds.COMMUNITY_SUBGROUP_COUNTS
            ? { input: { group_jid: parent, query_context: 'INTERACTIVE', sub_group_jid_hint: hint } }
            : { group_id: parent, query_context: 'INTERACTIVE', sub_group_hint_id: hint };
        return executeWMexQuery(variables, queryId, XWAPaths.xwa2_group_query_by_id, query, sock.generateMessageTag);
    };
    const communityMetadata = async (jid) => {
        const result = await communityQuery(jid, 'get', [{ tag: 'query', attrs: { request: 'interactive' } }]);
        return extractCommunityMetadata(result);
    };
    const communityFetchAllParticipating = async () => {
        const result = await query({
            tag: 'iq',
            attrs: {
                to: '@g.us',
                xmlns: 'w:g2',
                type: 'get'
            },
            content: [
                {
                    tag: 'participating',
                    attrs: {},
                    content: [
                        { tag: 'participants', attrs: {} },
                        { tag: 'description', attrs: {} }
                    ]
                }
            ]
        });
        const data = {};
        const communitiesChild = getBinaryNodeChild(result, 'communities');
        if (communitiesChild) {
            const communities = getBinaryNodeChildren(communitiesChild, 'community');
            for (const communityNode of communities) {
                const meta = extractCommunityMetadata({
                    tag: 'result',
                    attrs: {},
                    content: [communityNode]
                });
                data[meta.id] = meta;
            }
        }
        sock.ev.emit('groups.update', Object.values(data));
        return data;
    };
    async function parseGroupResult(node) {
        logger.info({ node }, 'parseGroupResult');
        const groupNode = getBinaryNodeChild(node, 'group');
        if (groupNode) {
            try {
                logger.info({ groupNode }, 'groupNode');
                const metadata = await sock.groupMetadata(`${groupNode.attrs.id}@g.us`);
                return metadata ? metadata : Optional.empty();
            }
            catch (error) {
                console.error('Error parsing group metadata:', error);
                return Optional.empty();
            }
        }
        return Optional.empty();
    }
    const Optional = {
        empty: () => null,
        of: (value) => (value !== null ? { value } : null)
    };
    sock.ws.on('CB:ib,,dirty', async (node) => {
        const { attrs } = getBinaryNodeChild(node, 'dirty');
        if (attrs.type !== 'communities') {
            return;
        }
        await communityFetchAllParticipating();
        await sock.cleanDirtyBits('groups');
    });
    return {
        ...sock,
        communityMetadata,
        communityCreate: async (subject, body) => {
            const descriptionId = generateMessageID().substring(0, 12);
            const result = await communityQuery('@g.us', 'set', [
                {
                    tag: 'create',
                    attrs: { subject },
                    content: [
                        {
                            tag: 'description',
                            attrs: { id: descriptionId },
                            content: [
                                {
                                    tag: 'body',
                                    attrs: {},
                                    content: Buffer.from(body || '', 'utf-8')
                                }
                            ]
                        },
                        {
                            tag: 'parent',
                            attrs: { default_membership_approval_mode: 'request_required' }
                        },
                        {
                            tag: 'allow_non_admin_sub_group_creation',
                            attrs: {}
                        },
                        {
                            tag: 'create_general_chat',
                            attrs: {}
                        }
                    ]
                }
            ]);
            return await parseGroupResult(result);
        },
        communityCreateGroup: async (subject, participants, parentCommunityJid) => {
            const key = generateMessageIDV2();
            const result = await communityQuery('@g.us', 'set', [
                {
                    tag: 'create',
                    attrs: {
                        subject,
                        key
                    },
                    content: [
                        ...participants.map(jid => ({
                            tag: 'participant',
                            attrs: { jid }
                        })),
                        { tag: 'linked_parent', attrs: { jid: parentCommunityJid } }
                    ]
                }
            ]);
            return await parseGroupResult(result);
        },
        communityLeave: async (id) => {
            await communityQuery('@g.us', 'set', [
                {
                    tag: 'leave',
                    attrs: {},
                    content: [{ tag: 'community', attrs: { id } }]
                }
            ]);
        },
        communityUpdateSubject: async (jid, subject) => {
            await communityQuery(jid, 'set', [
                {
                    tag: 'subject',
                    attrs: {},
                    content: Buffer.from(subject, 'utf-8')
                }
            ]);
        },
        communityLinkGroup: async (groupJid, parentCommunityJid) => {
            await communityQuery(parentCommunityJid, 'set', [
                {
                    tag: 'links',
                    attrs: {},
                    content: [
                        {
                            tag: 'link',
                            attrs: { link_type: 'sub_group' },
                            content: [{ tag: 'group', attrs: { jid: groupJid } }]
                        }
                    ]
                }
            ]);
        },
        communityUnlinkGroup: async (groupJid, parentCommunityJid) => {
            await communityQuery(parentCommunityJid, 'set', [
                {
                    tag: 'unlink',
                    attrs: { unlink_type: 'sub_group' },
                    content: [{ tag: 'group', attrs: { jid: groupJid } }]
                }
            ]);
        },
        communityFetchLinkedGroups: async (jid) => {
            let communityJid = jid;
            let isCommunity = false;
            

            const metadata = await sock.groupMetadata(jid);
            if (metadata.linkedParent) {
                

                communityJid = metadata.linkedParent;
            }
            else {
                

                isCommunity = true;
            }
            

            const result = await communityQuery(communityJid, 'get', [{ tag: 'sub_groups', attrs: {} }]);
            const linkedGroupsData = [];
            const subGroupsNode = getBinaryNodeChild(result, 'sub_groups');
            if (subGroupsNode) {
                const groupNodes = getBinaryNodeChildren(subGroupsNode, 'group');
                for (const groupNode of groupNodes) {
                    linkedGroupsData.push({
                        id: groupNode.attrs.id ? jidEncode(groupNode.attrs.id, 'g.us') : undefined,
                        subject: groupNode.attrs.subject || '',
                        creation: groupNode.attrs.creation ? Number(groupNode.attrs.creation) : undefined,
                        owner: groupNode.attrs.creator ? jidNormalizedUser(groupNode.attrs.creator) : undefined,
                        size: groupNode.attrs.size ? Number(groupNode.attrs.size) : undefined
                    });
                }
            }
            return {
                communityJid,
                isCommunity,
                linkedGroups: linkedGroupsData
            };
        },
        communityRequestParticipantsList: async (jid) => {
            const result = await communityQuery(jid, 'get', [
                {
                    tag: 'membership_approval_requests',
                    attrs: {}
                }
            ]);
            const node = getBinaryNodeChild(result, 'membership_approval_requests');
            const participants = getBinaryNodeChildren(node, 'membership_approval_request');
            return participants.map(v => v.attrs);
        },
        communityRequestParticipantsUpdate: async (jid, participants, action) => {
            const result = await communityQuery(jid, 'set', [
                {
                    tag: 'membership_requests_action',
                    attrs: {},
                    content: [
                        {
                            tag: action,
                            attrs: {},
                            content: participants.map(jid => ({
                                tag: 'participant',
                                attrs: { jid }
                            }))
                        }
                    ]
                }
            ]);
            const node = getBinaryNodeChild(result, 'membership_requests_action');
            const nodeAction = getBinaryNodeChild(node, action);
            const participantsAffected = getBinaryNodeChildren(nodeAction, 'participant');
            return participantsAffected.map(p => {
                return { status: p.attrs.error || '200', jid: p.attrs.jid };
            });
        },
        communityParticipantsUpdate: async (jid, participants, action) => {
            const result = await communityQuery(jid, 'set', [
                {
                    tag: action,
                    attrs: action === 'remove' ? { linked_groups: 'true' } : {},
                    content: participants.map(jid => ({
                        tag: 'participant',
                        attrs: { jid }
                    }))
                }
            ]);
            const node = getBinaryNodeChild(result, action);
            const participantsAffected = getBinaryNodeChildren(node, 'participant');
            return participantsAffected.map(p => {
                return { status: p.attrs.error || '200', jid: p.attrs.jid, content: p };
            });
        },
        communityUpdateDescription: async (jid, description) => {
            const metadata = await communityMetadata(jid);
            const prev = metadata.descId ?? null;
            await communityQuery(jid, 'set', [
                {
                    tag: 'description',
                    attrs: {
                        ...(description ? { id: generateMessageID() } : { delete: 'true' }),
                        ...(prev ? { prev } : {})
                    },
                    content: description ? [{ tag: 'body', attrs: {}, content: Buffer.from(description, 'utf-8') }] : undefined
                }
            ]);
        },
        communityInviteCode: async (jid) => {
            const result = await communityQuery(jid, 'get', [{ tag: 'invite', attrs: {} }]);
            const inviteNode = getBinaryNodeChild(result, 'invite');
            return inviteNode?.attrs.code;
        },
        communityRevokeInvite: async (jid) => {
            const result = await communityQuery(jid, 'set', [{ tag: 'invite', attrs: {} }]);
            const inviteNode = getBinaryNodeChild(result, 'invite');
            return inviteNode?.attrs.code;
        },
        communityAcceptInvite: async (code) => {
            const results = await communityQuery('@g.us', 'set', [{ tag: 'invite', attrs: { code } }]);
            const result = getBinaryNodeChild(results, 'community');
            return result?.attrs.jid;
        },
         
        communityRevokeInviteV4: async (communityJid, invitedJid) => {
            const result = await communityQuery(communityJid, 'set', [
                { tag: 'revoke', attrs: {}, content: [{ tag: 'participant', attrs: { jid: invitedJid } }] }
            ]);
            return !!result;
        },
         
        communityAcceptInviteV4: ev.createBufferedFunction(async (key, inviteMessage) => {
            key = typeof key === 'string' ? { remoteJid: key } : key;
            const results = await communityQuery(inviteMessage.groupJid, 'set', [
                {
                    tag: 'accept',
                    attrs: {
                        code: inviteMessage.inviteCode,
                        expiration: inviteMessage.inviteExpiration.toString(),
                        admin: key.remoteJid
                    }
                }
            ]);
            

            

            if (key.id) {
                

                inviteMessage = proto.Message.GroupInviteMessage.fromObject(inviteMessage);
                inviteMessage.inviteExpiration = 0;
                inviteMessage.inviteCode = '';
                ev.emit('messages.update', [
                    {
                        key,
                        update: {
                            message: {
                                groupInviteMessage: inviteMessage
                            }
                        }
                    }
                ]);
            }
            

            await upsertMessage({
                key: {
                    remoteJid: inviteMessage.groupJid,
                    id: generateMessageIDV2(sock.user?.id),
                    fromMe: false,
                    participant: key.remoteJid 

                },
                messageStubType: WAMessageStubType.GROUP_PARTICIPANT_ADD,
                messageStubParameters: [JSON.stringify(authState.creds.me)],
                participant: key.remoteJid,
                messageTimestamp: unixTimestampSeconds()
            }, 'notify');
            return results.attrs.from;
        }),
        communityGetInviteInfo: async (code) => {
            const results = await communityQuery('@g.us', 'get', [{ tag: 'invite', attrs: { code } }]);
            return extractCommunityMetadata(results);
        },
        communityToggleEphemeral: async (jid, ephemeralExpiration) => {
            const content = ephemeralExpiration
                ? { tag: 'ephemeral', attrs: { expiration: ephemeralExpiration.toString() } }
                : { tag: 'not_ephemeral', attrs: {} };
            await communityQuery(jid, 'set', [content]);
        },
        communitySettingUpdate: async (jid, setting) => {
            await communityQuery(jid, 'set', [{ tag: setting, attrs: {} }]);
        },
        communityMemberAddMode: async (jid, mode) => {
            await communityQuery(jid, 'set', [{ tag: 'member_add_mode', attrs: {}, content: mode }]);
        },
        communityJoinApprovalMode: async (jid, mode) => {
            await communityQuery(jid, 'set', [
                { tag: 'membership_approval_mode', attrs: {}, content: [{ tag: 'community_join', attrs: { state: mode } }] }
            ]);
        },
        communitySubgroups: async (parent, hint) => {
            const data = await communityDirectory(parent, hint, QueryIds.COMMUNITY_SUBGROUPS);
            if (!(data === null || data === void 0 ? void 0 : data.default_sub_group))
                throw malformedCommunityReply();
            return [
                subgroupInfo(parent, data.default_sub_group, true),
                ...edgeNodes(data.sub_groups).map(node => subgroupInfo(parent, node))
            ];
        },
        communitySubgroupCounts: async (parent, hint) => {
            const data = await communityDirectory(parent, hint, QueryIds.COMMUNITY_SUBGROUP_COUNTS);
            return edgeNodes(data?.sub_groups).map(({ id, total_participants_count: participantCount }) => {
                if (!Number.isSafeInteger(participantCount) || participantCount < 0)
                    throw malformedCommunityReply();
                return { id, participantCount };
            });
        },
        communityGroupInfo: async (parent, child, hint) => {
            checkGroups(parent, child);
            if (hint !== undefined)
                checkGroups(hint);
            const result = await communityQuery(parent, 'get', [
                { tag: 'query_linked', attrs: { type: 'sub_group', jid: child, ...(hint ? { sub_group_jid: hint } : {}) } }
            ]);
            const linked = getBinaryNodeChild(result, 'linked_group');
            const group = getBinaryNodeChild(linked, 'group');
            if ((linked === null || linked === void 0 ? void 0 : linked.attrs.jid) !== child || !(group === null || group === void 0 ? void 0 : group.attrs.id))
                throw malformedCommunityReply();
            const metadata = extractGroupMetadata(linked);
            if (metadata.id !== child)
                throw malformedCommunityReply();
            const request = getBinaryNodeChild(group, 'membership_approval_request');
            const mode = getBinaryNodeChild(group, 'membership_approval_mode');
            return {
                ...metadata,
                linkedParent: parent,
                joinApprovalMode: getBinaryNodeChild(mode, 'group_join')?.attrs.state === 'on',
                membershipApprovalRequest: !!request && request.attrs.error !== '304',
                adminRequestRequired: !!getBinaryNodeChild(group, 'admin_request_required'),
                hiddenSubgroup: !!getBinaryNodeChild(group, 'hidden_group')
            };
        },
        communityJoinGroup: async (parent, child, kind = 'sub_group') => {
            checkGroups(parent, child);
            if (kind !== 'sub_group' && kind !== 'default_sub_group')
                throw new Boom('Invalid subgroup type', { statusCode: 400 });
            const result = await communityQuery(parent, 'set', [
                { tag: 'join_linked_group', attrs: { type: kind, jid: child } }
            ]);
            if ((result === null || result === void 0 ? void 0 : result.tag) !== 'iq' || result.attrs.type !== 'result')
                throw malformedCommunityReply();
            return { jid: child, outcome: getBinaryNodeChild(result, 'membership_approval_request') ? 'pending' : 'joined' };
        },
        communityAllowMemberGroupCreation: async (parent, allowed) => {
            checkGroups(parent);
            if (typeof allowed !== 'boolean')
                throw new Boom('Expected a group creation permission', { statusCode: 400 });
            const result = await executeWMexQuery({ group_id: parent, update: { allow_non_admin_sub_group_creation: allowed } }, QueryIds.GROUP_UPDATE_PROPERTY, XWAPaths.xwa2_group_update_property, query, sock.generateMessageTag);
            if ((result === null || result === void 0 ? void 0 : result.id) !== parent || !(result === null || result === void 0 ? void 0 : result.state))
                throw malformedCommunityReply();
            if (result.state !== 'ACTIVE')
                throw new Boom('Community is not active', { statusCode: 405 });
        },
        communitySuggestions: async (parent, hint) => {
            checkGroups(hint);
            const result = await communityDirectory(parent, hint, QueryIds.COMMUNITY_SUBGROUP_SUGGESTIONS);
            return edgeNodes(result?.sub_group_suggestions).map(node => {
                const owner = normalizeUserJid(node.creator?.id);
                if (!owner ||
                    typeof node.is_existing_group !== 'boolean' ||
                    node.creation_time === null ||
                    !Number.isFinite(Number(node.creation_time)))
                    throw malformedCommunityReply();
                return {
                    id: node.id,
                    parentGroupId: parent,
                    subject: node.subject?.value ?? '',
                    owner,
                    creation: Number(node.creation_time),
                    isExistingGroup: node.is_existing_group,
                    ...(typeof node.description?.value === 'string' ? { desc: node.description.value } : {}),
                    ...(typeof node.total_participants_count === 'number'
                        ? { participantCount: node.total_participants_count }
                        : {}),
                    ...(typeof node.hidden_group === 'boolean' ? { hiddenSubgroup: node.hidden_group } : {})
                };
            });
        },
        communitySuggestGroup: async (parent, proposal) => {
            checkGroups(parent);
            if (!(proposal === null || proposal === void 0 ? void 0 : proposal.subject?.trim()))
                throw new Boom('A subgroup name is required', { statusCode: 400 });
            const { subject, description, restrict, announce, joinApprovalMode = true, memberAddMode = 'all_member_add', memberShareGroupHistoryMode = 'admin_share' } = proposal;
            const content = [{ tag: 'subject', attrs: {}, content: Buffer.from(subject) }];
            if (description !== undefined)
                content.push({
                    tag: 'description',
                    attrs: {},
                    content: [{ tag: 'body', attrs: {}, content: Buffer.from(description) }]
                });
            if (restrict)
                content.push({ tag: 'locked', attrs: {} });
            if (announce)
                content.push({ tag: 'announcement', attrs: {} });
            content.push({ tag: 'membership_approval_mode', attrs: {}, content: [{ tag: 'group_join', attrs: { state: joinApprovalMode ? 'on' : 'off' } }] }, { tag: 'member_add_mode', attrs: {}, content: memberAddMode }, { tag: 'member_share_group_history_mode', attrs: {}, content: memberShareGroupHistoryMode });
            const result = await communityQuery(parent, 'set', [{ tag: 'sub_group_suggestion', attrs: {}, content }]);
            const suggestion = getBinaryNodeChild(result, 'sub_group_suggestion');
            const owner = normalizeUserJid(suggestion?.attrs.creator);
            const creation = Number(suggestion?.attrs.creation);
            if (!isCommunityGroupJid(suggestion?.attrs.jid) || !owner || !Number.isSafeInteger(creation) || creation < 0)
                throw malformedCommunityReply();
            const descError = getBinaryNodeChild(suggestion, 'description')?.attrs.error;
            return {
                id: suggestion.attrs.jid,
                parentGroupId: parent,
                subject,
                owner,
                creation,
                isExistingGroup: false,
                ...(!descError && description !== undefined ? { desc: description } : {})
            };
        },
        communityReviewSuggestions: async (parent, suggestions, action) => {
            checkGroups(parent);
            if (!['approve', 'reject', 'cancel'].includes(action) || !suggestions.length || suggestions.length > 1000)
                throw new Boom('Invalid suggestion action or count', { statusCode: 400 });
            const requested = new Set();
            const content = suggestions.map(({ id, owner }) => {
                checkGroups(id);
                const creator = normalizeUserJid(owner);
                if (action !== 'cancel' && !creator)
                    throw new Boom('A suggestion owner is required', { statusCode: 400 });
                const attrs = { jid: id };
                if (action !== 'cancel' && creator)
                    attrs.creator = creator;
                const key = JSON.stringify([id, attrs.creator]);
                if (requested.has(key))
                    throw new Boom('Duplicate suggestion', { statusCode: 400 });
                requested.add(key);
                return { tag: 'sub_group_suggestion', attrs };
            });
            const result = await communityQuery(parent, 'set', [
                { tag: 'sub_group_suggestions_action', attrs: {}, content: [{ tag: action, attrs: {}, content }] }
            ]);
            const wrapper = getBinaryNodeChild(result, 'sub_group_suggestions_action');
            const nodes = getBinaryNodeChildren(getBinaryNodeChild(wrapper, action), 'sub_group_suggestion');
            if (!nodes.length)
                throw malformedCommunityReply();
            const results = nodes.flatMap(({ attrs }) => {
                if (!attrs.jid)
                    return [];
                const owner = action === 'cancel' ? undefined : normalizeUserJid(attrs.creator);
                return [{ id: attrs.jid, ...(owner ? { owner } : {}), status: attrs.error || '200' }];
            });
            const answered = new Set(results.map(({ id, owner }) => JSON.stringify([id, owner])));
            const unanswered = content.flatMap(({ attrs }) => {
                const { jid: id, creator: owner } = attrs;
                if (answered.has(JSON.stringify([id, owner])))
                    return [];
                const sameGroup = (item) => item.id === id;
                if (results.filter(sameGroup).length >= suggestions.filter(sameGroup).length)
                    return [];
                return [{ id, ...(owner ? { owner } : {}), status: 'unknown' }];
            });
            return [...results, ...unanswered];
        },
        communityTransferOwnership: async (parent, newOwner) => {
            checkGroups(parent);
            const user = normalizeUserJid(newOwner);
            if (!user)
                throw new Boom('Expected a new owner JID', { statusCode: 400 });
            const result = await executeWMexQuery({ input: { group_id: parent, role_updates: [{ new_role: 'SUPERADMIN_MEMBER', user_jid: user }] } }, QueryIds.COMMUNITY_TRANSFER_OWNERSHIP, XWAPaths.xwa2_group_update_users_role, query, sock.generateMessageTag);
            if ((result === null || result === void 0 ? void 0 : result.group_id) !== parent)
                throw malformedCommunityReply();
        },
        communityFetchAllParticipating

    };
};
const extractCommunityMetadata = (result) => {
    const community = getBinaryNodeChild(result, 'community');
    const descChild = getBinaryNodeChild(community, 'description');
    let desc;
    let descId;
    if (descChild) {
        desc = getBinaryNodeChildString(descChild, 'body');
        descId = descChild.attrs.id;
    }
    const communityId = community.attrs.id?.includes('@')
        ? community.attrs.id
        : jidEncode(community.attrs.id || '', 'g.us');
    const eph = getBinaryNodeChild(community, 'ephemeral')?.attrs.expiration;
    const memberAddMode = getBinaryNodeChildString(community, 'member_add_mode') === 'all_member_add';
    const metadata = {
        id: communityId,
        subject: community.attrs.subject || '',
        subjectOwner: community.attrs.s_o,
        subjectTime: Number(community.attrs.s_t || 0),
        size: getBinaryNodeChildren(community, 'participant').length,
        creation: Number(community.attrs.creation || 0),
        owner: community.attrs.creator ? jidNormalizedUser(community.attrs.creator) : undefined,
        desc,
        descId,
        linkedParent: getBinaryNodeChild(community, 'linked_parent')?.attrs.jid || undefined,
        restrict: !!getBinaryNodeChild(community, 'locked'),
        announce: !!getBinaryNodeChild(community, 'announcement'),
        isCommunity: !!getBinaryNodeChild(community, 'parent'),
        isCommunityAnnounce: !!getBinaryNodeChild(community, 'default_sub_community'),
        joinApprovalMode: !!getBinaryNodeChild(community, 'membership_approval_mode'),
        memberAddMode,
        participants: getBinaryNodeChildren(community, 'participant').map(({ attrs }) => {
            return {
                

                id: attrs.jid,
                admin: (attrs.type || null)
            };
        }),
        ephemeralDuration: eph ? +eph : undefined,
        addressingMode: getBinaryNodeChildString(community, 'addressing_mode')
    };
    return metadata;
};

exports.makeCommunitiesSocket = makeCommunitiesSocket;
exports.extractCommunityMetadata = extractCommunityMetadata;

