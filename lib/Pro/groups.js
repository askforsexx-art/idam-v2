"use strict";



Object.defineProperty(exports, "__esModule", { value: true });
exports.groupGetInviteInfo = groupGetInviteInfo;
exports.groupJoinViaInvite = groupJoinViaInvite;
exports.groupSetAnnouncement = groupSetAnnouncement;
exports.groupSetLocked = groupSetLocked;
exports.groupRequestParticipantsList = groupRequestParticipantsList;
exports.groupApproveParticipants = groupApproveParticipants;
exports.groupRejectParticipants = groupRejectParticipants;





async function groupGetInviteInfo(sock, inviteCode) {
    const code = inviteCode.replace(/.*chat\.whatsapp\.com\//, '').trim();
    return await sock.groupGetInviteInfo(code);
}





async function groupJoinViaInvite(sock, inviteCode) {
    const code = inviteCode.replace(/.*chat\.whatsapp\.com\//, '').trim();
    return await sock.groupAcceptInvite(code);
}






async function groupSetAnnouncement(sock, jid, onlyAdminsCanSend = true) {
    return await sock.groupSettingUpdate(jid, onlyAdminsCanSend ? 'announcement' : 'not_announcement');
}






async function groupSetLocked(sock, jid, onlyAdminsCanEdit = true) {
    return await sock.groupSettingUpdate(jid, onlyAdminsCanEdit ? 'locked' : 'unlocked');
}





async function groupRequestParticipantsList(sock, jid) {
    return await sock.groupRequestParticipantsList(jid);
}






async function groupApproveParticipants(sock, jid, participants) {
    return await sock.groupRequestParticipantsUpdate(jid, participants, 'approve');
}






async function groupRejectParticipants(sock, jid, participants) {
    return await sock.groupRequestParticipantsUpdate(jid, participants, 'reject');
}
