'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
exports.receiptTimestampField = exports.aggregateReceipts = void 0;
const WAProto_1 = require('../../WAProto');
const generics_1 = require('../Utils/generics');
const WABinary_1 = require('../WABinary');
const isLidJid = (jid) => Boolean((0, WABinary_1.isLidUser)(jid) || (0, WABinary_1.isHostedLidUser)(jid));
const isPnJid = (jid) => Boolean((0, WABinary_1.isPnUser)(jid) || (0, WABinary_1.isHostedPnUser)(jid));
function receiptTimestampField(status) {
    switch (status) {
        case WAProto_1.proto.WebMessageInfo.Status.DELIVERY_ACK:
            return 'receiptTimestamp';
        case WAProto_1.proto.WebMessageInfo.Status.READ:
            return 'readTimestamp';
        case WAProto_1.proto.WebMessageInfo.Status.PLAYED:
            return 'playedTimestamp';
    }
}
exports.receiptTimestampField = receiptTimestampField;
function aggregateReceipts(remoteJid, participants, outerType) {
    const byMessage = participants.attrs.message_id !== undefined;
    const id = participants.attrs.message_id ?? participants.attrs.key;
    const updates = [];
    const usernames = [];
    if (id) {
        for (const { attrs } of (0, WABinary_1.getBinaryNodeChildren)(participants, 'user')) {
            const { jid, participant_username: username } = attrs;
            const timestamp = Number(attrs.t);
            const field = receiptTimestampField((0, generics_1.getStatusFromReceiptType)(byMessage ? attrs.type : outerType));
            if (!field || !Number.isSafeInteger(timestamp) || timestamp <= 0 || !jid || (!isLidJid(jid) && !isPnJid(jid)))
                continue;
            const device = (0, WABinary_1.jidDecode)(jid);
            if (!device?.user || (device.device !== undefined && (!Number.isSafeInteger(device.device) || device.device < 0)))
                continue;
            const userJid = (0, WABinary_1.jidNormalizedUser)(jid);
            if (username)
                usernames.push({ id: userJid, username });
            updates.push({
                key: { remoteJid, fromMe: true, id },
                receipt: { userJid, [field]: timestamp }
            });
        }
    }
    return { updates, usernames };
}
exports.aggregateReceipts = aggregateReceipts;
