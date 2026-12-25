"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeStatusAudienceSetting = exports.getStatusAudienceMetadata = exports.resolveStatusAudience = void 0;
const boom_1 = require("@hapi/boom");
const WAProto_1 = require("../../WAProto");
const WABinary_1 = require("../WABinary");
const user_jid_1 = require('./user-jid');

const { AudienceType } = WAProto_1.proto.ContextInfo.StatusAudienceMetadata;
const { StatusDistributionMode } = WAProto_1.proto.SyncActionValue.StatusPrivacyAction;

const getStatusAudienceMetadata = ({ name, emoji }) => ({
    audienceType: AudienceType.CUSTOM_LIST,
    listName: name || undefined,
    listEmoji: emoji || undefined
});
exports.getStatusAudienceMetadata = getStatusAudienceMetadata;

const normalizeStatusAudienceSetting = (setting) => {
    const cleanJids = (jids) => [
        ...new Set((jids ?? []).map(jid => (0, WABinary_1.jidNormalizedUser)(jid)).filter(Boolean))
    ];
    const action = WAProto_1.proto.SyncActionValue.StatusPrivacyAction.fromObject({ ...(setting || {}) });
    const { mode } = action;
    const numericMode = typeof mode === 'number' ? mode : StatusDistributionMode[mode];
    if (typeof numericMode !== 'number' || !(numericMode in StatusDistributionMode)) {
        throw new boom_1.Boom('A status audience needs a valid mode', { statusCode: 400 });
    }
    action.customLists = action.customLists ?? [];
    if (!Array.isArray(action.customLists)) {
        action.customLists = [action.customLists];
    }
    if (action.customLists.some(list => !list.listId)) {
        throw new boom_1.Boom('Every custom list needs a listId', { statusCode: 400 });
    }
    const usesList = numericMode === StatusDistributionMode.CUSTOM_LIST || numericMode === StatusDistributionMode.CLOSE_FRIENDS;
    if (usesList && !action.customLists.some(list => list.isSelected)) {
        throw new boom_1.Boom('Select a custom list with isSelected to use this mode', { statusCode: 400 });
    }
    action.userJid = cleanJids(action.userJid);
    action.customLists = action.customLists.map(list => WAProto_1.proto.SyncActionValue.StatusPrivacyAction.CustomList.fromObject({ ...list, userJid: cleanJids(list.userJid) }));
    return action;
};
exports.normalizeStatusAudienceSetting = normalizeStatusAudienceSetting;
const resolveStatusAudience = (setting, options) => {
    if ((options === null || options === void 0 ? void 0 : options.isCurrent) !== true)
        throw new boom_1.Boom('Refresh the status audience before resolving it', { statusCode: 409 });
    const invalid = () => new boom_1.Boom('Incomplete or ambiguous status audience', { statusCode: 400 });
    const normalize = (jid) => {
        const id = (0, user_jid_1.normalizeUserJid)(jid);
        if (!id)
            throw invalid();
        return id;
    };
    const aliases = new Map();
    for (const pair of options.mappings ?? []) {
        const pn = normalize(pair.pn);
        const lid = normalize(pair.lid);
        if (!(0, WABinary_1.isPnUser)(pn) ||
            !(0, WABinary_1.isLidUser)(lid) ||
            (aliases.has(pn) && aliases.get(pn) !== lid) ||
            (aliases.has(lid) && aliases.get(lid) !== pn))
            throw invalid();
        aliases.set(pn, lid);
        aliases.set(lid, pn);
    }
    const resolve = (jids) => {
        if (!Array.isArray(jids))
            throw invalid();
        const result = new Set();
        for (const jid of jids) {
            const id = normalize(jid);
            const lid = (0, WABinary_1.isLidUser)(id) ? id : aliases.get(id);
            if (!lid)
                throw invalid();
            result.add(lid);
        }
        return result;
    };
    const contacts = () => {
        if (options.contactsComplete !== true)
            throw invalid();
        return resolve(options.contacts);
    };
    const mode = typeof (setting === null || setting === void 0 ? void 0 : setting.mode) === 'string' ? StatusDistributionMode[setting.mode] : (setting === null || setting === void 0 ? void 0 : setting.mode);
    let audience;
    switch (mode) {
        case StatusDistributionMode.ALLOW_LIST:
            audience = resolve(setting.userJid);
            break;
        case StatusDistributionMode.CONTACTS:
            audience = contacts();
            break;
        case StatusDistributionMode.DENY_LIST:
            audience = contacts();
            for (const lid of resolve(setting.userJid))
                audience.delete(lid);
            break;
        case StatusDistributionMode.CLOSE_FRIENDS:
        case StatusDistributionMode.CUSTOM_LIST: {
            const selected = setting.customLists?.filter(list => list.isSelected === true);
            const list = selected?.[0];
            if (!(list === null || list === void 0 ? void 0 : list.listId) ||
                (selected === null || selected === void 0 ? void 0 : selected.length) !== 1 ||
                (mode === StatusDistributionMode.CLOSE_FRIENDS && list.listId !== 'close_friends'))
                throw invalid();
            const eligible = contacts();
            audience = resolve(list.userJid);
            for (const lid of audience)
                if (!eligible.has(lid))
                    audience.delete(lid);
            break;
        }
        default:
            throw invalid();
    }
    if (options.recipients !== undefined) {
        const requested = resolve(options.recipients);
        return [...audience].filter(lid => requested.has(lid));
    }
    return [...audience];
};
exports.resolveStatusAudience = resolveStatusAudience;
