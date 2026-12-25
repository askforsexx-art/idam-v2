"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.newsletterMemberRoles = exports.newsletterMemberRole = exports.newsletterSubscribers = exports.newsletterMetadata = exports.newsletterResolve = exports.newsletterFetchAll = void 0;
exports.newsletterVoteMessage = newsletterVoteMessage;
exports.newsletterReact = newsletterReact;
exports.newsletterGetMessages = newsletterGetMessages;
exports.newsletterSearch = newsletterSearch;
exports.newsletterList = newsletterList;
exports.newsletterFetchAllSubscribe = newsletterFetchAllSubscribe;
exports.newsletterAdminChannels = newsletterAdminChannels;
exports.channelVote = channelVote;
const crypto_1 = __importDefault(require("crypto"));
const index_js_1 = require("../../WAProto/index.js");
const index_js_2 = require("../WABinary/index.js");










async function newsletterVoteMessage(sock, jid, serverId, option) {
    const sId = serverId.toString();
    const optionText = option || 'TEST';
    const optionHash = crypto_1.default.createHash('sha256').update(optionText).digest();
    const optionHashHex = optionHash.toString('hex');
    const channelPollUpdateMsg = {
        pollUpdateMessage: {
            pollCreationMessageKey: {
                remoteJid: jid,
                id: sId,
                fromMe: false
            },
            senderTimestampMs: Date.now()
        }
    };
    const relayResult = await sock.relayMessage(jid, channelPollUpdateMsg, {
        additionalAttributes: {
            server_id: sId
        }
    });
    try {
        await sock.query({
            tag: 'message',
            attrs: {
                to: jid,
                type: 'poll',
                server_id: sId,
                id: sock.generateMessageTag()
            },
            content: [
                {
                    tag: 'poll_vote',
                    attrs: {
                        option: optionHashHex
                    }
                }
            ]
        }).catch(() => { });
    }
    catch (e) { }
    return {
        success: true,
        channelJid: jid,
        serverId: sId,
        option: optionText,
        optionHashHex,
        relayResult
    };
}







async function newsletterReact(sock, jid, serverId, reaction = '') {
    return await sock.newsletterReactMessage(jid, serverId.toString(), reaction);
}








async function newsletterGetMessages(sock, jid, count = 20, since = undefined, after = undefined) {
    
    
    
    
    const raw = await sock.query({
        tag: 'iq',
        attrs: {
            id: sock.generateMessageTag(),
            type: 'get',
            xmlns: 'newsletter',
            to: 's.whatsapp.net'
        },
        content: [
            {
                tag: 'messages',
                attrs: {
                    type: 'jid',
                    jid,
                    count: count.toString(),
                    ...(after ? { after: after.toString() } : {}),
                    ...(since ? { before: since.toString() } : {})
                }
            }
        ]
    });
    const messagesNode = (0, index_js_2.getBinaryNodeChild)(raw, 'messages');
    const messageContainers = messagesNode ? (0, index_js_2.getBinaryNodeChildren)(messagesNode, 'message') : [];
    const result = [];
    if (!messageContainers.length)
        return result;
    for (const m of messageContainers) {
        {
            const serverId = m.attrs?.server_id;
            const messageId = m.attrs?.id;
            
            const timestamp = m.attrs?.t ? parseInt(m.attrs.t, 10) : (m.attrs?.time ? parseInt(m.attrs.time, 10) : null);
            
            const viewsNode = (0, index_js_2.getBinaryNodeChild)(m, 'views_count');
            const viewsCount = viewsNode?.attrs?.count ? parseInt(viewsNode.attrs.count, 10) : 0;
            const reactionsNode = (0, index_js_2.getBinaryNodeChild)(m, 'reactions');
            const reactions = [];
            if (reactionsNode) {
                const reactionList = (0, index_js_2.getBinaryNodeChildren)(reactionsNode, 'reaction');
                for (const r of reactionList) {
                    reactions.push({
                        emoji: r.attrs?.code,
                        count: parseInt(r.attrs?.count || '0', 10)
                    });
                }
            }
            
            const votesNode = (0, index_js_2.getBinaryNodeChild)(m, 'votes');
            const pollVotes = [];
            if (votesNode) {
                const voteList = (0, index_js_2.getBinaryNodeChildren)(votesNode, 'vote');
                for (const v of voteList) {
                    const hashBuffer = v.content;
                    pollVotes.push({
                        count: parseInt(v.attrs?.count || '0', 10),
                        optionHash: Buffer.isBuffer(hashBuffer) ? hashBuffer.toString('hex') : null
                    });
                }
            }
            
            const pTextNode = (0, index_js_2.getBinaryNodeChild)(m, 'plaintext');
            let decodedMessage = null;
            let text = null;
            let mediaType = null;
            let poll = null;
            if (pTextNode && pTextNode.content) {
                try {
                    decodedMessage = index_js_1.proto.Message.decode(pTextNode.content);
                    text = decodedMessage.conversation ||
                        decodedMessage.extendedTextMessage?.text ||
                        decodedMessage.imageMessage?.caption ||
                        decodedMessage.videoMessage?.caption;
                    if (decodedMessage.imageMessage)
                        mediaType = 'image';
                    else if (decodedMessage.videoMessage)
                        mediaType = 'video';
                    else if (decodedMessage.audioMessage)
                        mediaType = 'audio';
                    else if (decodedMessage.documentMessage)
                        mediaType = 'document';
                    const pollMsg = decodedMessage.pollCreationMessage ||
                        decodedMessage.pollCreationMessageV2 ||
                        decodedMessage.pollCreationMessageV3;
                    if (pollMsg) {
                        mediaType = 'poll';
                        poll = {
                            name: pollMsg.name,
                            options: (pollMsg.options || []).map(o => ({
                                name: o.optionName,
                                hash: crypto_1.default.createHash('sha256').update(o.optionName || '').digest('hex')
                            })),
                            selectableCount: pollMsg.selectableOptionsCount || 1,
                            votes: pollVotes
                        };
                    }
                }
                catch (e) { }
            }
            result.push({
                serverId,
                messageId,
                timestamp,
                mediaType: mediaType || (pollVotes.length > 0 ? 'poll' : 'text'),
                text,
                poll,
                viewsCount,
                reactions,
                rawProto: decodedMessage
            });
        }
    }
    return result;
}





async function newsletterSearch(sock, query) {
    if (!query)
        throw new Error('Search query is required');
    const result = await sock.query({
        tag: 'iq',
        attrs: {
            id: sock.generateMessageTag(),
            type: 'get',
            xmlns: 'newsletter',
            to: 's.whatsapp.net'
        },
        content: [
            {
                tag: 'search',
                attrs: { query }
            }
        ]
    }).catch(async () => {
        
        
        const meta = await sock.newsletterMetadata('invite', query);
        return [meta];
    });
    return result;
}










async function newsletterList(sock) {
    return (await sock.newsletterSubscribed()) || [];
}
 
async function newsletterFetchAllSubscribe(sock) {
    const fetch = sock?.newsletterFetchAllSubscribe ?? sock?.newsletterSubscribed;
    return typeof fetch === 'function' ? (await fetch.call(sock)) || [] : [];
}
exports.newsletterFetchAll = newsletterFetchAllSubscribe;
 
async function newsletterAdminChannels(sock) {
    if (typeof sock?.newsletterAdminChannels === 'function') {
        return sock.newsletterAdminChannels();
    }
    const channels = await newsletterFetchAllSubscribe(sock);
    const roleOf = channel => String(channel?.role ?? channel?.viewer_metadata?.role ?? '').trim().toUpperCase();
    return channels.filter(channel => roleOf(channel) === 'OWNER' || roleOf(channel) === 'ADMIN');
}
const newsletterResolve = (sock, ...args) => sock?.newsletterResolve?.(...args);
exports.newsletterResolve = newsletterResolve;
const newsletterMetadata = (sock, ...args) => sock?.newsletterMetadata?.(...args);
exports.newsletterMetadata = newsletterMetadata;
const newsletterSubscribers = (sock, ...args) => sock?.newsletterSubscribers?.(...args);
exports.newsletterSubscribers = newsletterSubscribers;
const newsletterMemberRole = (sock, ...args) => sock?.newsletterMemberRole?.(...args);
exports.newsletterMemberRole = newsletterMemberRole;
const newsletterMemberRoles = (sock, ...args) => sock?.newsletterMemberRoles?.(...args);
exports.newsletterMemberRoles = newsletterMemberRoles;









async function channelVote(sock, target, option, explicitServerId = null) {
    if (!sock)
        throw new Error('Socket instance is required');
    if (!target)
        throw new Error('Target (link, JID, or quoted message) is required');
    if (option === undefined || option === null || option === '') {
        throw new Error('Option or option number to vote for is required');
    }
    let jid = null;
    let serverId = explicitServerId ? explicitServerId.toString() : null;
    let pollOptions = null;
    
    if (typeof target === 'object') {
        const ctx = target.extendedTextMessage?.contextInfo || target.contextInfo || target;
        
        if (ctx.forwardedNewsletterMessageInfo?.newsletterJid) {
            jid = ctx.forwardedNewsletterMessageInfo.newsletterJid;
            if (ctx.forwardedNewsletterMessageInfo.serverMessageId) {
                serverId = ctx.forwardedNewsletterMessageInfo.serverMessageId.toString();
            }
        }
        else if (ctx.remoteJid?.endsWith('@newsletter')) {
            jid = ctx.remoteJid;
        }
        else if (ctx.participant?.endsWith('@newsletter')) {
            jid = ctx.participant;
        }
        if (!serverId && (ctx.stanzaId || ctx.server_id || ctx.serverId)) {
            serverId = (ctx.server_id || ctx.serverId || ctx.stanzaId).toString();
        }
        
        const qm = ctx.quotedMessage || target.message;
        const pollMsg = qm?.pollCreationMessage || qm?.pollCreationMessageV2 || qm?.pollCreationMessageV3;
        if (pollMsg?.options?.length) {
            pollOptions = pollMsg.options.map((o) => o.optionName);
        }
    }
    else if (typeof target === 'string') {
        const trimmed = target.trim();
        
        const channelLinkMatch = trimmed.match(/whatsapp\.com\/channel\/([a-zA-Z0-9_-]+)(?:\/(\d+))?/i);
        if (channelLinkMatch) {
            const inviteCode = channelLinkMatch[1];
            const urlServerId = channelLinkMatch[2];
            if (urlServerId)
                serverId = urlServerId;
            
            try {
                const meta = await sock.newsletterMetadata('invite', inviteCode);
                jid = meta?.id || meta?.jid;
            }
            catch (err) {
                throw new Error(`Could not resolve channel invite "${inviteCode}": ${err.message}`);
            }
        }
        else if (trimmed.endsWith('@newsletter')) {
            jid = trimmed;
        }
    }
    if (!jid) {
        throw new Error('Could not determine Channel (Newsletter) JID from target.');
    }
    
    if (!serverId || !pollOptions) {
        try {
            const recent = await newsletterGetMessages(sock, jid, 25);
            const targetPoll = serverId
                ? recent.find((m) => m.serverId?.toString() === serverId && (m.mediaType === 'poll' || m.poll)) ||
                    recent.find((m) => m.serverId?.toString() === serverId)
                : recent.find((m) => m.mediaType === 'poll' || m.poll);
            if (targetPoll) {
                if (!serverId)
                    serverId = targetPoll.serverId?.toString();
                if (targetPoll.poll?.options?.length) {
                    pollOptions = targetPoll.poll.options.map((o) => o.name);
                }
            }
        }
        catch { }
    }
    if (!serverId) {
        throw new Error('Could not find poll message server ID in this channel.');
    }
    
    let selectedOptionText = String(option).trim();
    if (pollOptions && pollOptions.length > 0) {
        if (/^\d+$/.test(selectedOptionText)) {
            const idx = parseInt(selectedOptionText, 10) - 1;
            if (idx >= 0 && idx < pollOptions.length) {
                selectedOptionText = pollOptions[idx];
            }
        }
        else if (/^[a-zA-Z]$/.test(selectedOptionText)) {
            const letterIdx = selectedOptionText.toUpperCase().charCodeAt(0) - 65;
            const exactLetterMatch = pollOptions.find((o) => o.trim().toUpperCase() === selectedOptionText.toUpperCase());
            if (exactLetterMatch) {
                selectedOptionText = exactLetterMatch;
            }
            else if (letterIdx >= 0 && letterIdx < pollOptions.length) {
                selectedOptionText = pollOptions[letterIdx];
            }
        }
        else {
            const matched = pollOptions.find((o) => o.toLowerCase() === selectedOptionText.toLowerCase());
            if (matched)
                selectedOptionText = matched;
        }
    }
    
    const voteResult = await newsletterVoteMessage(sock, jid, serverId, selectedOptionText);
    return {
        ...voteResult,
        channelJid: jid,
        serverId,
        selectedOption: selectedOptionText,
        option: selectedOptionText
    };
}
