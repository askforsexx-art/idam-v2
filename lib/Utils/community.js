'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
exports.isCommunityGroupJid = exports.communityOwnerUpdate = void 0;
const WABinary_1 = require('../WABinary');
const user_jid_1 = require('./user-jid');
const isCommunityGroupJid = (id) => typeof id === 'string' && !!(0, WABinary_1.isJidGroup)(id) && /^\d+(?:-\d+)?@g\.us$/.test(id);
exports.isCommunityGroupJid = isCommunityGroupJid;
const communityOwnerUpdate = (data) => {
    const payload = data?.xwa2_notify_group_on_participants_roles_change;
    if (!isCommunityGroupJid(payload?.id))
        return;
    const time = Number(payload.update_time);
    if (!Number.isSafeInteger(time) || time <= 0)
        return;
    const role = Array.isArray(payload.role_updates) ? payload.role_updates[0] : undefined;
    if (role?.new_role !== 'SUPERADMIN_MEMBER')
        return;
    const owner = (0, user_jid_1.normalizeUserJid)(role.user?.jid || role.user_jid);
    if (!owner)
        return;
    const author = (0, user_jid_1.normalizeUserJid)(payload.updated_by?.id);
    const authorPn = (0, user_jid_1.normalizeUserJid)(payload.updated_by?.pn);
    return {
        timestamp: Math.floor(time / 1000),
        id: payload.id,
        owner,
        ...(author ? { author } : {}),
        ...(authorPn ? { authorPn } : {})
    };
};
exports.communityOwnerUpdate = communityOwnerUpdate;
