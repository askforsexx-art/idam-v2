"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.matchesDeviceRoster = exports.deviceCacheKey = exports.refusedCompanionRosters = void 0;
const WABinary_1 = require("../WABinary");

const deviceCacheKey = ({ user, server }) => WABinary_1.jidEncode(user, server === 'hosted.lid' ? 'lid' : server === 'hosted' || server === 'c.us' ? 's.whatsapp.net' : server);
exports.deviceCacheKey = deviceCacheKey;

const matchesDeviceRoster = (key, devices) => Array.isArray(devices) && devices.every(device => device && deviceCacheKey(device) === key);
exports.matchesDeviceRoster = matchesDeviceRoster;
function refusedCompanionRosters(wireJids, mapped, response) {
    const refused = new Set();
    if (response) {
        for (const user of (0, WABinary_1.getBinaryNodeChildren)((0, WABinary_1.getBinaryNodeChild)(response, 'list'), 'user')) {
            if (user.attrs.jid && (0, WABinary_1.getBinaryNodeChild)(user, 'error')?.attrs.code === '406')
                refused.add(user.attrs.jid);
        }
    }
    const keys = new Set();
    for (const jid of wireJids) {
        if (response && !refused.has(jid))
            continue;
        const device = (0, WABinary_1.jidDecode)(jid);
        if (!device?.device || device.device < 0) {
            if (!response)
                return [];
            continue;
        }
        keys.add(deviceCacheKey(device));
        if (!response)
            refused.add(jid);
    }
    for (const { pn, lid } of mapped) {
        const device = (0, WABinary_1.jidDecode)(pn);
        if (device?.device && refused.has(lid))
            keys.add(deviceCacheKey(device));
    }
    return [...keys];
}
exports.refusedCompanionRosters = refusedCompanionRosters;
