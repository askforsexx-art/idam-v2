'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupDistributionHash = groupDistributionHash;
const crypto_1 = require('../Utils/crypto');
const WABinary_1 = require('../WABinary');
function groupDistributionHash(devices, meLid) {
    const full = (jid) => {
        const { user, device = 0, server } = (0, WABinary_1.jidDecode)(jid);
        return `${user}.0:${device}@${server === 'c.us' ? 's.whatsapp.net' : server}`;
    };
    const addresses = devices.map(device => full(device.jid));
    addresses.push(full(meLid));
    return '2:' + (0, crypto_1.sha256)(Buffer.from(addresses.sort().join(''))).subarray(0, 6).toString('base64');
}
