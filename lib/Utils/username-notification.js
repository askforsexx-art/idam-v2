// Ported from xbaileys (Elaina) (MIT) for IDAM-Baileys. Batch J-13 leftover integration.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseUsernameNotification = exports.normalizeUsernameJid = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const index_js_1 = require("./username");
const readString = (value) => (typeof value === 'string' && value.trim().length > 0 ? value.trim() : null);
const normalizeUsernameJid = (jid) => {
    const value = readString(jid);
    if (!value) {
        return null;
    }
    return value.includes('@') ? value : `${value}@lid`;
};
exports.normalizeUsernameJid = normalizeUsernameJid;
const baseNotification = (operation) => ({
    operation,
    id: null,
    username: null,
    displayName: null,
    state: null,
    pin: null,
    context: null,
    hash: null,
    self: false,
    hasInfo: false
});
const parseUsernameNotification = (operation, data) => {
    if (!data || typeof data !== 'object') {
        return null;
    }
    if (operation === 'UsernameSetNotification') {
        const payload = data.xwa2_notify_username_on_change;
        const id = (0, exports.normalizeUsernameJid)(payload?.lid);
        if (!id) {
            return null;
        }
        return {
            ...baseNotification(operation),
            id,
            username: readString(payload?.username),
            hasInfo: true
        };
    }
    if (operation === 'UsernameDeleteNotification') {
        const payload = data.xwa2_notify_username_delete;
        const id = (0, exports.normalizeUsernameJid)(payload?.lid);
        if (!id) {
            return null;
        }
        return {
            ...baseNotification(operation),
            id,
            displayName: readString(payload?.display_name),
            hasInfo: true
        };
    }
    if (operation === 'UsernameUpdateNotification') {
        const payload = data.xwa2_notify_username_on_update_side_sub;
        const hash = readString(payload?.hash);
        if (!hash) {
            return null;
        }
        return {
            ...baseNotification(operation),
            hash
        };
    }
    if (operation === 'AccountSyncUsernameNotification') {
        const payload = data.xwa2_notify_wa_user;
        const id = (0, exports.normalizeUsernameJid)(payload?.lid_jid);
        if (!id) {
            return null;
        }
        const info = payload?.username_info ?? null;
        const pin = readString(info?.pin);
        return {
            ...baseNotification(operation),
            id,
            username: readString(info?.username),
            state: readString(info?.state),
            pin: pin && (0, index_js_1.isUsernamePin)(pin) ? pin : null,
            context: readString(info?.context),
            self: true,
            hasInfo: !!info
        };
    }
    return null;
};
exports.parseUsernameNotification = parseUsernameNotification;
