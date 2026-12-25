"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.waitForBackoff = exports.setProtocolBackoffMs = void 0;
const protocolBackoffs = new Map();
const setProtocolBackoffMs = (protocolName, ms) => {
    protocolBackoffs.set(protocolName, new Promise(resolve => setTimeout(resolve, ms)));
};
exports.setProtocolBackoffMs = setProtocolBackoffMs;
const waitForBackoff = async (query) => {
    if (query.context === 'interactive')
        return;
    if ((query.context === 'message' || query.context === 'voip') &&
        query.protocols.some(protocol => protocol.name === 'devices'))
        return;
    await Promise.all(query.protocols.map(protocol => protocolBackoffs.get(protocol.name)));
};
exports.waitForBackoff = waitForBackoff;
//# sourceMappingURL=USyncBackoff.js.map
