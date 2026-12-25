"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachProMethods = attachProMethods;
const PollsPro = __importStar(require("./polls.js"));
const NewsletterPro = __importStar(require("./newsletter.js"));
const StatusPro = __importStar(require("./status.js"));
const ChatsPro = __importStar(require("./chats.js"));
const GroupsPro = __importStar(require("./groups.js"));
const ProfilePro = __importStar(require("./profile.js"));
__exportStar(require("./polls.js"), exports);
__exportStar(require("./newsletter.js"), exports);
__exportStar(require("./status.js"), exports);
__exportStar(require("./chats.js"), exports);
__exportStar(require("./groups.js"), exports);
__exportStar(require("./profile.js"), exports);




function attachProMethods(sock) {
    if (!sock)
        return sock;
    
    sock.sendPoll = (jid, pollData) => PollsPro.sendPoll(sock, jid, pollData);
    sock.sendPollVote = (jid, pollKeyOrMsg, selectedOptions) => PollsPro.sendPollVote(sock, jid, pollKeyOrMsg, selectedOptions);
    sock.getAggregatePollVotes = (pollMsg) => PollsPro.getAggregatePollVotes(sock, pollMsg);
    
    sock.channelVote = (target, option, serverId) => NewsletterPro.channelVote(sock, target, option, serverId);
    sock.newsletterVoteMessage = (jid, serverId, option) => NewsletterPro.newsletterVoteMessage(sock, jid, serverId, option);
    sock.newsletterReact = (jid, serverId, reaction) => NewsletterPro.newsletterReact(sock, jid, serverId, reaction);
    sock.newsletterGetMessages = (jid, count, since, after) => NewsletterPro.newsletterGetMessages(sock, jid, count, since, after);
    sock.newsletterSearch = (query) => NewsletterPro.newsletterSearch(sock, query);
    sock.newsletterList = () => NewsletterPro.newsletterList(sock);
    
    sock.sendStatusText = (text, options) => StatusPro.sendStatusText(sock, text, options);
    sock.sendStatusMedia = (media, options) => StatusPro.sendStatusMedia(sock, media, options);
    sock.readStatus = (key) => StatusPro.readStatus(sock, key);
    sock.reactStatus = (key, emoji) => StatusPro.reactStatus(sock, key, emoji);
    
    sock.editMessage = (jid, key, newText) => ChatsPro.editMessage(sock, jid, key, newText);
    sock.deleteMessage = (jid, key) => ChatsPro.deleteMessage(sock, jid, key);
    sock.pinMessage = (jid, key, durationInSeconds) => ChatsPro.pinMessage(sock, jid, key, durationInSeconds);
    sock.unpinMessage = (jid, key) => ChatsPro.unpinMessage(sock, jid, key);
    sock.starMessage = (jid, key, star) => ChatsPro.starMessage(sock, jid, key, star);
    sock.reactMessage = (jid, key, emoji) => ChatsPro.reactMessage(sock, jid, key, emoji);
    sock.sendPresence = (jid, presence) => ChatsPro.sendPresence(sock, jid, presence);
    sock.reply = (jid, text, quotedMessage) => ChatsPro.reply(sock, jid, text, quotedMessage);
    
    sock.groupGetInviteInfo = (code) => GroupsPro.groupGetInviteInfo(sock, code);
    sock.groupJoinViaInvite = (code) => GroupsPro.groupJoinViaInvite(sock, code);
    sock.groupSetAnnouncement = (jid, onlyAdminsCanSend) => GroupsPro.groupSetAnnouncement(sock, jid, onlyAdminsCanSend);
    sock.groupSetLocked = (jid, onlyAdminsCanEdit) => GroupsPro.groupSetLocked(sock, jid, onlyAdminsCanEdit);
    sock.groupRequestParticipantsList = (jid) => GroupsPro.groupRequestParticipantsList(sock, jid);
    sock.groupApproveParticipants = (jid, participants) => GroupsPro.groupApproveParticipants(sock, jid, participants);
    sock.groupRejectParticipants = (jid, participants) => GroupsPro.groupRejectParticipants(sock, jid, participants);
    
    sock.checkNumber = (phoneNumber) => ProfilePro.checkNumber(sock, phoneNumber);
    sock.setBio = (text) => ProfilePro.setBio(sock, text);
    sock.updateProfileName = (name) => ProfilePro.updateProfileName(sock, name);
    sock.setProfilePicture = (jid, content) => ProfilePro.setProfilePicture(sock, jid, content);
    sock.removeProfilePicture = (jid) => ProfilePro.removeProfilePicture(sock, jid);
    sock.rejectCall = (callId, callFrom) => ProfilePro.rejectCall(sock, callId, callFrom);
    return sock;
}
