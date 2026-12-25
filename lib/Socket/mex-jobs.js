'use strict';
// Ported from xbaileys Socket/mex-jobs (MIT) — ESM->CJS transpile for IDAM's CommonJS build (batch J-11).
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildMembershipFormVariables = exports.parseOrgMemberPnLidChange = exports.buildGroupEmailInviteRemindInput = exports.buildGroupEmailInvitesQueryInput = exports.buildGroupEmailInvitesCreateInput = exports.buildMembershipApprovalRequestsVariables = exports.buildContactsDeltaSyncInput = exports.buildContactDiscoveryInput = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const boom_1 = require("@hapi/boom");
const Mex_js_1 = require("../Types/Mex");
const index_js_1 = require("../WABinary/index");
const asArray = value => (Array.isArray(value) ? value : []);
const withPhonePrefix = value => {
    const phone = String(value ?? '').trim();
    if (!phone) {
        throw new boom_1.Boom('contact entry requires a phone number', { statusCode: 400, data: { value } });
    }
    return phone.startsWith('+') ? phone : `+${phone}`;
};
const withUsernamePrefix = value => String(value ?? '').trim().replace(/^@/, '');
const buildContactDiscoveryInput = (contacts, context = 'SEARCH') => {
    const entries = asArray(contacts).map(contact => {
        const clientCachedLid = contact?.cachedLid ?? contact?.clientCachedLid ?? null;
        if (contact?.phone !== undefined && contact?.phone !== null) {
            return { phone: { raw_pn: withPhonePrefix(contact.phone) }, client_cached_lid: clientCachedLid };
        }
        if (contact?.username) {
            return {
                username: { raw_un: withUsernamePrefix(contact.username), pin: contact.pin ?? null },
                client_cached_lid: clientCachedLid
            };
        }
        throw new boom_1.Boom('contact discovery entry requires phone or username', { statusCode: 400, data: { contact } });
    });
    if (!entries.length) {
        throw new boom_1.Boom('contact discovery requires at least one contact', { statusCode: 400 });
    }
    return { contacts: entries, context };
};
exports.buildContactDiscoveryInput = buildContactDiscoveryInput;
const buildContactsDeltaSyncInput = ({ phoneAdds, usernameAdds, removes, context = 'INTERACTIVE' } = {}) => {
    const add = [
        ...asArray(phoneAdds).map(phone => ({ phone: { raw_pn: withPhonePrefix(phone) } })),
        ...asArray(usernameAdds).map(lid => ({ username: { client_cached_lid: String(lid) } }))
    ];
    const remove = asArray(removes).map(entry => ({
        lid: entry?.lid ?? null,
        normalized_phone: entry?.normalizedPhone ?? entry?.normalized_phone ?? null
    }));
    return {
        primary_contacts_add: add.length ? add : null,
        primary_contacts_remove: remove.length ? remove : null,
        context
    };
};
exports.buildContactsDeltaSyncInput = buildContactsDeltaSyncInput;
const buildMembershipApprovalRequestsVariables = (groupId, options = {}) => {
    const groupIdValue = String(groupId ?? '').trim();
    if (!groupIdValue) {
        throw new boom_1.Boom('membership approval request needs a group id', { statusCode: 400 });
    }
    return {
        id: groupIdValue,
        query_context: options.queryContext ?? 'INTERACTIVE',
        include_username: options.includeUsername ?? true,
        include_membership_form: options.includeMembershipForm ?? false
    };
};
exports.buildMembershipApprovalRequestsVariables = buildMembershipApprovalRequestsVariables;
const requireGroupId = value => {
    const groupId = String(value ?? '').trim();
    if (!groupId) {
        throw new boom_1.Boom('group email invites require a group id', { statusCode: 400, data: { value } });
    }
    return groupId;
};
const buildGroupEmailInvitesCreateInput = (groupId, emails) => {
    const entries = asArray(emails).map(email => String(email ?? '').trim()).filter(Boolean);
    if (!entries.length) {
        throw new boom_1.Boom('group email invites require at least one email', { statusCode: 400 });
    }
    return {
        group_jid: requireGroupId(groupId),
        emails: entries
    };
};
exports.buildGroupEmailInvitesCreateInput = buildGroupEmailInvitesCreateInput;
const buildGroupEmailInvitesQueryInput = groupId => ({
    group_jid: requireGroupId(groupId)
});
exports.buildGroupEmailInvitesQueryInput = buildGroupEmailInvitesQueryInput;
const buildGroupEmailInviteRemindInput = (groupId, inviteId) => {
    const id = String(inviteId ?? '').trim();
    if (!id) {
        throw new boom_1.Boom('group email invite reminder requires an invite id', { statusCode: 400, data: { inviteId } });
    }
    return {
        group_jid: requireGroupId(groupId),
        invite_id: id
    };
};
exports.buildGroupEmailInviteRemindInput = buildGroupEmailInviteRemindInput;
const lidUserOf = value => {
    const decoded = (0, index_js_1.jidDecode)(value);
    if (decoded?.server !== 'lid' || !/^\d+$/.test(decoded.user)) {
        return null;
    }
    return decoded.user;
};
const parseOrgMemberPnLidChange = notification => {
    const payload = notification?.xwa2_notify_org_on_member_pn_lid_change ?? notification;
    const orgId = typeof payload?.org_id === 'string' ? payload.org_id.trim() : '';
    const phash = typeof payload?.phash === 'string' ? payload.phash.trim() : '';
    const updatedAt = payload?.org_member_updated_ts_usec;
    if (!orgId || !phash || !/^\d+$/.test(String(updatedAt ?? ''))) {
        return null;
    }
    const oldLid = lidUserOf(payload?.member_lid);
    const newLid = lidUserOf(payload?.new_member_lid);
    if (oldLid === null || newLid === null || oldLid === newLid) {
        return null;
    }
    return {
        orgId,
        oldLid,
        newLid,
        phash,
        memberUpdatedTsUsec: String(updatedAt)
    };
};
exports.parseOrgMemberPnLidChange = parseOrgMemberPnLidChange;
const buildMembershipFormVariables = surface => {
    const type = surface?.type;
    if (type === 'inviteCode' && surface.inviteCode) {
        return {
            queryId: Mex_js_1.QueryIds.GROUP_MEMBERSHIP_FORM_INVITE,
            variables: { invite_code: surface.inviteCode }
        };
    }
    if (type === 'privateInvite' && surface.groupId && surface.code) {
        return {
            queryId: Mex_js_1.QueryIds.GROUP_MEMBERSHIP_FORM_ADD_REQUEST,
            variables: {
                group_jid: surface.groupId,
                add_request: {
                    admin: surface.adminId ?? null,
                    code: surface.code,
                    expiration: surface.expiration ?? null
                }
            }
        };
    }
    if (type === 'subgroup' && surface.subgroupId) {
        return {
            queryId: Mex_js_1.QueryIds.GROUP_MEMBERSHIP_FORM_LINKED,
            variables: { group_jid: surface.subgroupId, sub_group_jid_hint: surface.subGroupJidHint ?? null }
        };
    }
    throw new boom_1.Boom('unsupported group membership form surface', { statusCode: 400, data: { surface } });
};
exports.buildMembershipFormVariables = buildMembershipFormVariables;
