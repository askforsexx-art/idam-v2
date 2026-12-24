"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeStatusAudienceSetting = exports.getStatusAudienceMetadata = void 0;
const boom_1 = require("@hapi/boom");
const WAProto_1 = require("../../WAProto");
const WABinary_1 = require("../WABinary");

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
