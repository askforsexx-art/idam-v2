"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeMessagesRecvSocket = void 0;
const boom_1 = require("@hapi/boom");
const crypto_1 = require("crypto");
const node_cache_1 = __importDefault(require("@cacheable/node-cache"));
const stanza_ack_1 = require("../Utils/stanza-ack");
const identity_change_handler_1 = require("../Utils/identity-change-handler");
const offline_node_processor_1 = require("../Utils/offline-node-processor");
const WAProto_1 = require("../../WAProto");
const Defaults_1 = require("../Defaults");
const Types_1 = require("../Types");
const Utils_1 = require("../Utils");
const make_mutex_1 = require("../Utils/make-mutex");
const WABinary_1 = require("../WABinary");
const lid_mapping_1 = require("../Signal/lid-mapping");
const groups_1 = require("./groups");
const messages_send_1 = require("./messages-send");
const receipt_1 = require("./receipt");
const community_1 = require("../Utils/community");
const MAX_WIRE_RETRY_COUNT = 5;
const makeMessagesRecvSocket = (config) => {
    const {
        logger,
        retryRequestDelayMs, 
        maxMsgRetryCount,
        enableAutoSessionRecreation,
        getMessage, 
        shouldIgnoreJid 
    } = config;
    const sock = (0, messages_send_1.makeMessagesSocket)(config);
    const { 
        ev,
        authState, 
        ws,
        processingMutex,
        signalRepository,
        query,
        upsertMessage,
        resyncAppState,
        groupMetadata,
        onUnexpectedError, 
        assertSessions,
        sendNode,
        offlineResume,
        relayMessage,
        sendReceipt,
        checkDistributionAck,
        markDistributionMismatch,
        uploadPreKeys,
        createParticipantNodes,
        getUSyncDevices, 
        sendPeerDataOperationMessage,
        messageRetryManager,
        learnUsernames,
        applySyncedOwnUsername,
        getUsername,
        scheduledMessageCache,
        messageSecretStore,
        groupSenderKeys,
        resetGroupSenderKeyMemory
    } = sock;
     
    const retryMutex = (0, make_mutex_1.makeMutex)();
    const msgRetryCache = config.msgRetryCounterCache || new node_cache_1.default({
        stdTTL: Defaults_1.DEFAULT_CACHE_TTLS.MSG_RETRY, 

        useClones: false
    });
    const callOfferCache = config.callOfferCache || new node_cache_1.default({
        stdTTL: Defaults_1.DEFAULT_CACHE_TTLS.CALL_OFFER, 

        useClones: false
    });
    const placeholderResendCache = config.placeholderResendCache || new node_cache_1.default({
        stdTTL: Defaults_1.DEFAULT_CACHE_TTLS.MSG_RETRY, 

        useClones: false
    });
    const identityAssertDebounce = new node_cache_1.default({ stdTTL: 5, useClones: false });
    [msgRetryCache, callOfferCache, placeholderResendCache, identityAssertDebounce].forEach((c) => { if (c && typeof c.delete !== 'function' && typeof c.del === 'function') c.delete = (k) => c.del(k); });
    const pdoAliases = new Utils_1.PdoAliasMap(1000);
    let sendActiveReceipts = false;
    const sendMessageAck = async (node, errorCode) => {
        const { tag, attrs } = node;
        const stanza = (0, stanza_ack_1.buildAckStanza)(node, errorCode, authState.creds.me && authState.creds.me.id);
        logger.debug({
            recv: {
                tag,
                attrs
            },
            sent: stanza.attrs
        }, 'sent ack');
        await sendNode(stanza);
    };
    const offerCall = async (toJid, isVideo = false) => {
        const callId = (0, crypto_1.randomBytes)(16).toString('hex').toUpperCase().substring(0, 64);
        const offerContent = [];
        offerContent.push({
            tag: 'audio',
            attrs: {
                enc: 'opus',
                rate: '16000'
            }, content: undefined
        });
        offerContent.push({
            tag: 'audio',
            attrs: {
                enc: 'opus',
                rate: '8000' 
            }, content: undefined 
        });
        if (isVideo) {
            offerContent.push({
                tag: 'video',
                attrs: {
                    orientation: '0',
                    'screen_width': '1920',
                    'screen_height': '1080',
                    'device_orientation': '0',
                    enc: 'vp8',
                    dec: 'vp8',
                }
            });
        }
        offerContent.push({
            tag: 'net',
            attrs: {
                medium: '3'
            },  content: undefined 
        });
        offerContent.push({ 
            tag: 'capability',
            attrs: {
                ver: '1'
            },  content: new Uint8Array([1, 4, 255, 131, 207, 4]) });
        offerContent.push({
            tag: 'encopt',
            attrs: { 
                keygen: '2'
            },  content: undefined
        })
        const encKey = (0, crypto_1.randomBytes)(32);
        const devices = (await getUSyncDevices([toJid], true, false)).map(({ user, device }) => (0, WABinary_1.jidEncode)(user, 's.whatsapp.net', device));
        await assertSessions(devices, true);
        const { nodes: destinations, shouldIncludeDeviceIdentity } = await createParticipantNodes(devices, {
            call: {
                callKey: encKey
            }
        });
        offerContent.push({ tag: 'destination', attrs: {}, content: destinations });
        if (shouldIncludeDeviceIdentity) {
            offerContent.push({
                tag: 'device-identity',
                attrs: {},
                content: (0, Utils_1.encodeSignedDeviceIdentity)(authState.creds.account, true)
            });
        }
        const stanza = ({
            tag: 'call',
            attrs: {
                to: toJid,
            },
            content: [{
                    tag: 'offer',
                    attrs: {
                        'call-id': callId,
                        'call-creator': authState.creds.me.id,
                    },
                    content: offerContent,
                }],
        });
        await query(stanza);
        return {
            callId,
            toJid,
            isVideo,
        };
    };
    const rejectCall = async (callId, callFrom) => {
        const stanza = ({
            tag: 'call',
            attrs: {
                from: authState.creds.me.id,
                to: callFrom,
            },
            content: [{
                    tag: 'reject',
                    attrs: {
                        'call-id': callId,
                        'call-creator': callFrom,
                        count: '0',
                    },
                    content: undefined,
                }],
        });
        await query(stanza);
    };
    const sendRetryRequest = async (node, forceIncludeKeys = false) => {
        const { fullMessage } = (0, Utils_1.decodeMessageNode)(node, authState.creds.me.id, authState.creds.me.lid || '');
        const { key: msgKey } = fullMessage;
        const msgId = msgKey.id;
        const cacheKey = `${msgId}:${msgKey === null || msgKey === void 0 ? void 0 : msgKey.participant}`;
        let retryCount;
        if (messageRetryManager) {
            

            if (messageRetryManager.hasExceededMaxRetries(msgId)) {
                logger.debug({ msgId }, 'reached retry limit with retry manager, clearing');
                messageRetryManager.markRetryFailed(msgId);
                return;
            }
            retryCount = messageRetryManager.incrementRetryCount(msgId);
            msgRetryCache.set(cacheKey, retryCount);
        }
        else {
            retryCount = msgRetryCache.get(cacheKey) || 0;
            if (retryCount >= maxMsgRetryCount) {
                logger.debug({ retryCount, msgId }, 'reached retry limit, clearing');
                msgRetryCache.del(cacheKey);
                return;
            }
            retryCount += 1;
            msgRetryCache.set(cacheKey, retryCount);
        }
        const { account, signedPreKey, signedIdentityKey: identityKey } = authState.creds;
        const fromJid = node.attrs.from;
        

        let shouldRecreateSession = false;
        let recreateReason = '';
        if (enableAutoSessionRecreation && messageRetryManager && retryCount > 1) {
            try {
                const sessionId = await signalRepository.resolveSessionAddress(fromJid);
                const hasSession = await signalRepository.validateSession(fromJid);
                const result = messageRetryManager.shouldRecreateSession(fromJid, hasSession.exists);
                shouldRecreateSession = result.recreate;
                recreateReason = result.reason;
                if (shouldRecreateSession) {
                    logger.debug({ fromJid, retryCount, reason: recreateReason }, 'recreating session for retry');
                    await authState.keys.set({ session: { [sessionId]: null } });
                    forceIncludeKeys = true;
                }
            }
            catch (error) {
                logger.warn({ error, fromJid }, 'failed to check session recreation');
            }
        }
        if (retryCount <= 2) {
            if (messageRetryManager) {
                

                messageRetryManager.schedulePhoneRequest(msgId, async () => {
                    try {
                        const requestId = await requestPlaceholderResend(msgKey);
                        logger.debug(`sendRetryRequest: requested placeholder resend (${requestId}) for message ${msgId} (scheduled)`);
                    }
                    catch (error) {
                        logger.warn({ error, msgId }, 'failed to send scheduled phone request');
                    }
                });
            }
            else if (retryCount === 1) {
                const requestId = await requestPlaceholderResend(msgKey);
                logger.debug(`sendRetryRequest: requested placeholder resend for message ${requestId}`);
            }
        }
        const deviceIdentity = (0, Utils_1.encodeSignedDeviceIdentity)(account, true);
        await authState.keys.transaction(async () => {
            const receipt = {
                tag: 'receipt',
                attrs: {
                    id: msgId,
                    type: 'retry',
                    to: node.attrs.from
                },
                content: [
                    {
                        tag: 'retry',
                        attrs: {
                            count: retryCount.toString(),
                            id: node.attrs.id,
                            t: node.attrs.t,
                            v: '1'
                        }
                    },
                    {
                        tag: 'registration',
                        attrs: {},
                        content: (0, Utils_1.encodeBigEndian)(authState.creds.registrationId)
                    }
                ]
            };
            if (node.attrs.recipient) {
                receipt.attrs.recipient = node.attrs.recipient;
            }
            if (node.attrs.participant) {
                receipt.attrs.participant = node.attrs.participant;
            }
            if (retryCount > 1 || forceIncludeKeys || shouldRecreateSession) {
                const { update, preKeys } = await (0, Utils_1.getNextPreKeys)(authState, 1);
                const [keyId] = Object.keys(preKeys);
                const key = preKeys[+keyId];
                const content = receipt.content;
                content.push({
                    tag: 'keys',
                    attrs: {},
                    content: [
                        { tag: 'type', attrs: {}, content: Buffer.from(Defaults_1.KEY_BUNDLE_TYPE) },
                        { tag: 'identity', attrs: {}, content: identityKey.public },
                        (0, Utils_1.xmppPreKey)(key, +keyId),
                        (0, Utils_1.xmppSignedPreKey)(signedPreKey),
                        { tag: 'device-identity', attrs: {}, content: deviceIdentity }
                    ]
                });
                ev.emit('creds.update', update);
            }
            await sendNode(receipt);
            logger.info({ msgAttrs: node.attrs, retryCount }, 'sent retry receipt');
        }, (authState.creds.me && authState.creds.me.id) || 'sendRetryRequest');
    };
    const inFlightPreKeyLow = new Set();
    const handleEncryptNotification = async (node) => {
        const from = node.attrs.from;
        if (from === WABinary_1.S_WHATSAPP_NET) {
            const stanzaId = node.attrs.id;
            if (stanzaId && inFlightPreKeyLow.has(stanzaId)) {
                return { action: 'in_flight' };
            }
            const countChild = (0, WABinary_1.getBinaryNodeChild)(node, 'count');
            if (countChild) {
                const count = +countChild.attrs.value;
                const shouldUploadMorePreKeys = count < Defaults_1.MIN_PREKEY_COUNT;
                logger.debug({ count, shouldUploadMorePreKeys }, 'recv pre-key count');
                if (shouldUploadMorePreKeys) {
                    if (stanzaId) inFlightPreKeyLow.add(stanzaId);
                    try {
                        const refill = Math.max(1, (Defaults_1.INITIAL_PREKEY_COUNT || 812) - count);
                        await uploadPreKeys(refill);
                    }
                    finally {
                        if (stanzaId) inFlightPreKeyLow.delete(stanzaId);
                    }
                }
                return { action: 'prekey_count', count, uploaded: shouldUploadMorePreKeys };
            }
            if ((0, WABinary_1.getBinaryNodeChild)(node, 'digest')) {
                try {
                    await query({
                        tag: 'iq',
                        attrs: { xmlns: 'encrypt', type: 'get', to: WABinary_1.S_WHATSAPP_NET },
                        content: [{ tag: 'digest', attrs: {} }]
                    });
                    logger.debug('key bundle digest checked');
                    return { action: 'digest_ok' };
                }
                catch (error) {
                    const code = Number(error?.data ?? error?.output?.statusCode);
                    if (code === 404) {
                        logger.info('server has no key bundle for us (digest 404), uploading pre-keys');
                        await uploadPreKeys();
                        return { action: 'digest_missing_uploaded' };
                    }
                    logger.warn({ error, code }, 'failed to check key bundle digest');
                    return { action: 'digest_failed', code: Number.isNaN(code) ? undefined : code };
                }
            }
            if ((0, WABinary_1.getBinaryNodeChild)(node, 'pq_count')) {
                logger.debug('recv post-quantum pre-key count, ignoring');
                return { action: 'pq_count_ignored' };
            }
        }
        else {
            const identityNode = (0, WABinary_1.getBinaryNodeChild)(node, 'identity');
            if (identityNode) {
                const result = await (0, identity_change_handler_1.handleIdentityChange)(node, {
                    meId: authState.creds.me && authState.creds.me.id,
                    meLid: authState.creds.me && authState.creds.me.lid,
                    validateSession: (jid) => signalRepository.validateSession(jid),
                    assertSessions,
                    debounceCache: identityAssertDebounce,
                    logger
                });
                logger.debug({ jid: from, result }, 'handled identity change');
                ev.emit('identity.changed', { jid: from, action: result?.action });
            }
            else {
                logger.info({ node }, 'unknown encrypt notification');
            }
        }
    };
    const handleGroupNotification = (participant, child, msg, acting) => {
        var _a, _b, _c, _d;
        const participantJid = ((_b = (_a = (0, WABinary_1.getBinaryNodeChild)(child, 'participant')) === null || _a === void 0 ? void 0 : _a.attrs) === null || _b === void 0 ? void 0 : _b.jid) || participant;
        switch (child === null || child === void 0 ? void 0 : child.tag) {
            case 'create':
                const metadata = (0, groups_1.extractGroupMetadata)(child);
                msg.messageStubType = Types_1.WAMessageStubType.GROUP_CREATE;
                msg.messageStubParameters = [metadata.subject];
                msg.key = { participant: metadata.owner };
                ev.emit('chats.upsert', [{
                        id: metadata.id,
                        name: metadata.subject,
                        conversationTimestamp: metadata.creation,
                    }]);
                ev.emit('groups.upsert', [{
                        ...metadata,
                        author: participant
                    }]);
                break;
            case 'ephemeral':
            case 'not_ephemeral':
                msg.message = {
                    protocolMessage: {
                        type: WAProto_1.proto.Message.ProtocolMessage.Type.EPHEMERAL_SETTING,
                        ephemeralExpiration: +(child.attrs.expiration || 0)
                    }
                };
                break;
            case 'modify':
                const oldNumber = (0, WABinary_1.getBinaryNodeChildren)(child, 'participant').map(p => p.attrs.jid);
                msg.messageStubParameters = oldNumber || [];
                if (groupSenderKeys && msg.key?.remoteJid) groupSenderKeys.rotateGroup(msg.key.remoteJid).catch(err => logger.warn({ err }, 'group sender-key rotation failed'));
                msg.messageStubType = Types_1.WAMessageStubType.GROUP_PARTICIPANT_CHANGE_NUMBER;
                break;
            case 'promote':
            case 'demote':
            case 'remove':
            case 'add':
            case 'leave':
                const stubType = `GROUP_PARTICIPANT_${child.tag.toUpperCase()}`;
                msg.messageStubType = Types_1.WAMessageStubType[stubType];
                const participants = (0, WABinary_1.getBinaryNodeChildren)(child, 'participant').map(p => p.attrs.jid);
                if (participants.length === 1 &&
                    

                    

                    (0, WABinary_1.areJidsSameUser)(participants[0], participant) &&
                    child.tag === 'remove') {
                    msg.messageStubType = Types_1.WAMessageStubType.GROUP_PARTICIPANT_LEAVE;
                }
                msg.messageStubParameters = participants;
                if (groupSenderKeys && msg.key?.remoteJid && (child.tag === 'remove' || child.tag === 'leave')) {
                    const members = (0, WABinary_1.getBinaryNodeChildren)(child, 'participant').flatMap(({ attrs }) => [attrs.jid, attrs.phone_number, attrs.lid]).filter(jid => !!jid);
                    groupSenderKeys.rotateForParticipants(msg.key.remoteJid, members.length ? members : participants).catch(err => logger.warn({ err }, 'group sender-key rotation failed'));
                }
                break;
            case 'subject':
                msg.messageStubType = Types_1.WAMessageStubType.GROUP_CHANGE_SUBJECT;
                msg.messageStubParameters = [child.attrs.subject];
                break;
            case 'description':
                const description = (_d = (_c = (0, WABinary_1.getBinaryNodeChild)(child, 'body')) === null || _c === void 0 ? void 0 : _c.content) === null || _d === void 0 ? void 0 : _d.toString();
                msg.messageStubType = Types_1.WAMessageStubType.GROUP_CHANGE_DESCRIPTION;
                msg.messageStubParameters = description ? [description] : undefined;
                break;
            case 'announcement':
            case 'not_announcement':
                msg.messageStubType = Types_1.WAMessageStubType.GROUP_CHANGE_ANNOUNCE;
                msg.messageStubParameters = [(child.tag === 'announcement') ? 'on' : 'off'];
                break;
            case 'locked':
            case 'unlocked':
                msg.messageStubType = Types_1.WAMessageStubType.GROUP_CHANGE_RESTRICT;
                msg.messageStubParameters = [(child.tag === 'locked') ? 'on' : 'off'];
                break;
            case 'allow_admin_reports':
            case 'not_allow_admin_reports':
                ev.emit('groups.update', [{
                        id: (0, WABinary_1.jidNormalizedUser)((acting && acting.from) || (msg.key && msg.key.remoteJid) || ''),
                        allowAdminReports: child.tag === 'allow_admin_reports',
                        ...(participant ? { author: (0, WABinary_1.jidNormalizedUser)(participant) } : {}),
                        ...((acting && acting.pn) ? { authorPn: acting.pn } : {}),
                        ...((acting && acting.username) ? { authorUsername: acting.username } : {})
                    }]);
                break;
            case 'suspended':
            case 'unsuspended':
                ev.emit('groups.update', [{
                        id: (0, WABinary_1.jidNormalizedUser)((acting && acting.from) || (msg.key && msg.key.remoteJid) || ''),
                        suspended: child.tag === 'suspended',
                        author: participant ? (0, WABinary_1.jidNormalizedUser)(participant) : undefined,
                        authorPn: acting && acting.pn,
                        authorUsername: acting && acting.username
                    }]);
                break;
            case 'invite':
                msg.messageStubType = Types_1.WAMessageStubType.GROUP_CHANGE_INVITE_LINK;
                msg.messageStubParameters = [child.attrs.code];
                break;
            case 'member_add_mode':
                const addMode = child.content;
                if (addMode) {
                    msg.messageStubType = Types_1.WAMessageStubType.GROUP_MEMBER_ADD_MODE;
                    msg.messageStubParameters = [addMode.toString()];
                }
                break;
            case 'membership_approval_mode':
                const approvalMode = (0, WABinary_1.getBinaryNodeChild)(child, 'group_join');
                if (approvalMode) {
                    msg.messageStubType = Types_1.WAMessageStubType.GROUP_MEMBERSHIP_JOIN_APPROVAL_MODE;
                    msg.messageStubParameters = [approvalMode.attrs.state];
                }
                break;
            case 'created_membership_requests':
                msg.messageStubType = Types_1.WAMessageStubType.GROUP_MEMBERSHIP_JOIN_APPROVAL_REQUEST_NON_ADMIN_ADD;
                msg.messageStubParameters = [participantJid, 'created', child.attrs.request_method];
                break;
            case 'revoked_membership_requests':
                const isDenied = (0, WABinary_1.areJidsSameUser)(participantJid, participant);
                msg.messageStubType = Types_1.WAMessageStubType.GROUP_MEMBERSHIP_JOIN_APPROVAL_REQUEST_NON_ADMIN_ADD;
                msg.messageStubParameters = [participantJid, isDenied ? 'revoked' : 'rejected'];
                break;
                break;
            default:
            
        }
    };
    const handleNewsletterNotification = (id, node) => {
        const messages = (0, WABinary_1.getBinaryNodeChild)(node, 'messages');
        const message = (0, WABinary_1.getBinaryNodeChild)(messages, 'message');
        const serverId = message.attrs.server_id;
        const reactionsList = (0, WABinary_1.getBinaryNodeChild)(message, 'reactions');
        const viewsList = (0, WABinary_1.getBinaryNodeChildren)(message, 'views_count');
        if (reactionsList) {
            const reactions = (0, WABinary_1.getBinaryNodeChildren)(reactionsList, 'reaction');
            if (reactions.length === 0) {
                ev.emit('newsletter.reaction', { id, 'server_id': serverId, reaction: { removed: true } });
            }
            reactions.forEach(item => {
                var _a, _b;
                ev.emit('newsletter.reaction', { id, 'server_id': serverId, reaction: { code: (_a = item.attrs) === null || _a === void 0 ? void 0 : _a.code, count: +((_b = item.attrs) === null || _b === void 0 ? void 0 : _b.count) } });
            });
        }
        if (viewsList.length) {
            viewsList.forEach(item => {
                ev.emit('newsletter.view', { id, 'server_id': serverId, count: +item.attrs.count });
            });
        }
    };
    const handleMexNewsletterNotification = (id, node) => {
        var _a;
        const operation = node === null || node === void 0 ? void 0 : node.attrs.op_name;
        const content = JSON.parse((_a = node === null || node === void 0 ? void 0 : node.content) === null || _a === void 0 ? void 0 : _a.toString());
        let contentPath;
        if (operation === Types_1.MexOperations.PROMOTE || operation === Types_1.MexOperations.DEMOTE) {
            let action;
            if (operation === Types_1.MexOperations.PROMOTE) {
                action = 'promote';
                contentPath = content.data[Types_1.XWAPaths.PROMOTE];
            }
            if (operation === Types_1.MexOperations.DEMOTE) {
                action = 'demote';
                contentPath = content.data[Types_1.XWAPaths.DEMOTE];
            }
            ev.emit('newsletter-participants.update', { id, author: contentPath.actor.pn, user: contentPath.user.pn, new_role: contentPath.user_new_role, action });
        }
        if (operation === Types_1.MexOperations.UPDATE) {
            contentPath = content.data[Types_1.XWAPaths.METADATA_UPDATE];
            ev.emit('newsletter-settings.update', { id, update: contentPath.thread_metadata.settings });
        }
    };
    const handleUsernameNotification = async (opName, data) => {
        switch (opName) {
            case 'UsernameSetNotification': {
                const payload = data.xwa2_notify_username_on_change;
                learnUsernames([{ id: payload?.lid, username: payload?.username }]);
                break;
            }
            case 'UsernameDeleteNotification': {
                const payload = data.xwa2_notify_username_delete;
                learnUsernames([{ id: payload?.lid, username: null }]);
                break;
            }
            case 'AccountSyncUsernameNotification': {
                const payload = data.xwa2_notify_wa_user;
                const me = authState.creds.me;
                if (!payload?.lid_jid || !me?.lid || !(0, WABinary_1.areJidsSameUser)(payload.lid_jid, me.lid)) {
                    logger.warn('username account sync notification not for this account');
                    break;
                }
                if (!payload.username_info) {
                    await getUsername();
                    break;
                }
                const username = payload.username_info.username || null;
                learnUsernames([{ id: payload.lid_jid, username }]);
                await applySyncedOwnUsername(username);
                break;
            }
            default:
                logger.debug({ opName }, 'ignoring username notification');
        }
    };
    const handleSharableEventNotification = (opName, data) => {
        const notification = Utils_1.parseSharableEventNotification(opName, data);
        if (!notification) {
            logger.warn({ opName }, 'sharable event notification missing or invalid payload');
            return;
        }
        const { creatorLid, inviteeLid, removedLid, actorLid } = notification;
        const meLidUser = WABinary_1.jidDecode(authState.creds.me?.lid || '')?.user;
        const ignored = [creatorLid, inviteeLid, removedLid, actorLid].find(lid => lid && WABinary_1.jidDecode(lid)?.user !== meLidUser && shouldIgnoreJid(lid));
        if (ignored) {
            logger.debug({ opName, ignored }, 'ignored sharable event notification');
            return;
        }
        ev.emit('event.notification', notification);
    };
    const handleMexNotification = async (node) => {
        const opName = node?.attrs?.op_name;
        const isUsernameOp = ['UsernameSetNotification', 'UsernameDeleteNotification', 'AccountSyncUsernameNotification', 'UsernameUpdateNotification'].includes(opName);
        const isScheduledOp = opName === 'NotificationScheduledMessageReveal' || opName === 'NotificationScheduledMessagePost';
        const isEventOp = ['NotificationEventInvite', 'NotificationEventUpdate', 'NotificationEventRsvp', 'NotificationEventDelete', 'NotificationEventReminder', 'NotificationEventInviteRemove'].includes(opName);
        const isCommunityOwnerOp = opName === 'NotificationCommunityOwnerUpdate';
        if (!opName || (!isUsernameOp && !isScheduledOp && !isEventOp && !isCommunityOwnerOp)) {
            return false;
        }
        let mexResponse;
        try {
            mexResponse = JSON.parse(node.content.toString());
        }
        catch (error) {
            logger.error({ err: error, opName }, 'failed to parse mex notification JSON');
            return true;
        }
        if (mexResponse.errors?.length) {
            logger.warn({ errors: mexResponse.errors, opName }, 'mex notification has GQL errors');
            return true;
        }
        const data = mexResponse.data;
        if (!data) {
            logger.warn({ opName }, 'mex notification has null data');
            return true;
        }
        logger.debug({ opName }, 'processing mex notification');
        if (isUsernameOp) {
            await handleUsernameNotification(opName, data);
        }
        else if (isEventOp) {
            handleSharableEventNotification(opName, data);
        }
        else if (isCommunityOwnerOp) {
            const update = (0, community_1.communityOwnerUpdate)(data);
            if (update && !shouldIgnoreJid(update.id)) {
                const { timestamp, ...metadata } = update;
                ev.emit('groups.update', [
                    { ...metadata, ownerPn: undefined, ownerUsername: undefined, owner_country_code: undefined }
                ]);
                ev.emit('community.owner.update', {
                    id: update.id,
                    oldOwner: update.author,
                    newOwner: update.owner,
                    timestamp
                });
            }
        }
        else if (opName === 'NotificationScheduledMessageReveal') {
            await handleScheduledMessageReveal(data);
        }
        else {
            await handleScheduledMessagePost(data);
        }
        return true;
    };
    const scheduledMessageLocks = (0, make_mutex_1.makeKeyedMutex)();
    const scheduledRevealMutex = (0, make_mutex_1.makeKeyedMutex)();
    const isIgnoredScheduledMessage = (pending) => !!pending.key.remoteJid && shouldIgnoreJid(pending.key.remoteJid) === true;
    const isSameScheduledMessageChat = async (notificationChat, pendingChat) => {
        if (!pendingChat)
            return true;
        if (!notificationChat)
            return false;
        const a = WABinary_1.jidNormalizedUser(notificationChat);
        const b = WABinary_1.jidNormalizedUser(pendingChat);
        if (a === b)
            return true;
        const isUser = (jid) => WABinary_1.isPnUser(jid) || WABinary_1.isLidUser(jid);
        if (!isUser(a) || !isUser(b))
            return false;
        const toLid = async (jid) => WABinary_1.isLidUser(jid) ? jid : await signalRepository.lidMapping.getLIDForPN(jid);
        const [lidA, lidB] = await Promise.all([toLid(a), toLid(b)]);
        return !!lidA && !!lidB && WABinary_1.jidNormalizedUser(lidA) === WABinary_1.jidNormalizedUser(lidB);
    };
    const revealScheduledMessage = async (revealKeyId, pending, revealKey, timestamp) => {
        let message;
        try {
            message = Utils_1.decryptConditionalRevealMessage({ encIv: Buffer.from(pending.encIv, 'base64'), encPayload: Buffer.from(pending.encPayload, 'base64') }, revealKey, pending.outerMessageSecret ? Buffer.from(pending.outerMessageSecret, 'base64') : undefined);
        }
        catch (error) {
            logger.warn({ error, key: pending.key }, 'failed to decrypt scheduled message');
            await scheduledMessageCache.del(Utils_1.pendingScheduledMessageCacheKey(revealKeyId));
            return;
        }
        const revealed = {
            key: pending.key,
            message,
            messageTimestamp: timestamp || Utils_1.unixTimestampSeconds(),
            ...(pending.pushName ? { pushName: pending.pushName } : {}),
            ...(pending.verifiedBizName ? { verifiedBizName: pending.verifiedBizName } : {})
        };
        await scheduledRevealMutex.mutex(pending.key.remoteJid ?? '__no-chat__', async () => {
            const cancelledKey = Utils_1.cancelledScheduledMessageCacheKey(revealKeyId);
            if (await scheduledMessageCache.get(cancelledKey)) {
                await scheduledMessageCache.del(cancelledKey);
                logger.debug({ key: pending.key }, 'scheduled message was unscheduled before its reveal');
                return;
            }
            (0, Utils_1.cleanMessage)(revealed, authState.creds.me.id, { bypassViewOnce: config.bypassViewOnce });
            messageSecretStore?.rememberMessages([revealed]);
            ev.emit('messages.upsert', { messages: [revealed], type: 'notify' });
            ev.emit('chats.update', [
                {
                    id: WABinary_1.jidNormalizedUser(Utils_1.getChatId(revealed.key)),
                    conversationTimestamp: Utils_1.toNumber(revealed.messageTimestamp),
                    messages: [{ message: revealed }]
                }
            ]);
        });
        await scheduledMessageCache.del(Utils_1.pendingScheduledMessageCacheKey(revealKeyId));
    };
    const handleScheduledMessageReveal = async (data) => {
        const payload = data.xwa2_notify_scheduled_message_reveal;
        const revealKeyId = typeof payload?.rkid === 'string' ? payload.rkid : undefined;
        const revealKey = typeof payload?.rk === 'string' ? Utils_1.decodeScheduledMessageRevealKey(payload.rk) : undefined;
        if (!revealKeyId || !revealKey) {
            logger.warn('scheduled message reveal notification missing rkid or a valid rk');
            return;
        }
        const notificationChat = typeof payload?.chat_jid === 'string' ? payload.chat_jid : undefined;
        const pending = await scheduledMessageLocks.mutex(revealKeyId, async () => {
            const pending = await scheduledMessageCache.get(Utils_1.pendingScheduledMessageCacheKey(revealKeyId));
            if (!pending) {
                await scheduledMessageCache.set(Utils_1.orphanRevealKeyCacheKey(revealKeyId), Buffer.from(revealKey).toString('base64'));
                return;
            }
            if (pending.revealKey)
                return;
            if (pending.key.fromMe || isIgnoredScheduledMessage(pending)) {
                await scheduledMessageCache.del(Utils_1.pendingScheduledMessageCacheKey(revealKeyId));
                return;
            }
            if (!(await isSameScheduledMessageChat(notificationChat, pending.key.remoteJid ?? undefined))) {
                logger.warn({ key: pending.key }, 'scheduled message reveal is for another chat, ignoring');
                return;
            }
            await scheduledMessageCache.del(Utils_1.pendingScheduledMessageCacheKey(revealKeyId));
            return pending;
        });
        if (!pending)
            return;
        await revealScheduledMessage(revealKeyId, pending, revealKey, Utils_1.toNumber(Number(payload?.st) || 0) || pending.scheduledTimestamp);
    };
    const handleScheduledMessagePost = async (data) => {
        const payload = data.xwa2_notify_scheduled_message_post;
        const revealKeyId = typeof payload?.rkid === 'string' ? payload.rkid : undefined;
        const status = typeof payload?.status === 'string' ? payload.status : undefined;
        if (!revealKeyId || !status) {
            logger.warn('scheduled message post notification missing rkid or status');
            return;
        }
        const pending = await scheduledMessageLocks.mutex(revealKeyId, async () => {
            const pending = await scheduledMessageCache.get(Utils_1.pendingScheduledMessageCacheKey(revealKeyId));
            if (pending && status === 'SUCCESS' && pending.revealKey && !isIgnoredScheduledMessage(pending)) {
                await scheduledMessageCache.del(Utils_1.pendingScheduledMessageCacheKey(revealKeyId));
                if (pending.key.remoteJid && pending.key.id) {
                    await scheduledMessageCache.del(Utils_1.sentScheduledMessageCacheKey(pending.key.remoteJid, pending.key.id));
                }
            }
            return pending;
        });
        if (!pending) {
            logger.debug({ revealKeyId }, 'no scheduled message for post notification');
            return;
        }
        if (isIgnoredScheduledMessage(pending)) {
            await scheduledMessageCache.del(Utils_1.pendingScheduledMessageCacheKey(revealKeyId));
            return;
        }
        if (status !== 'SUCCESS') {
            logger.warn({ key: pending.key, status }, 'scheduled message failed to post');
            ev.emit('messages.update', [{ key: pending.key, update: { status: Types_1.WAMessageStatus.ERROR } }]);
            return;
        }
        if (!pending.revealKey)
            return;
        await revealScheduledMessage(revealKeyId, pending, Buffer.from(pending.revealKey, 'base64'), pending.scheduledTimestamp);
    };
    const storeOrRevealScheduledMessage = async (node, msg, scheduled, revealKeyId) => {
        const outerMessageSecret = msg.message?.messageContextInfo?.messageSecret;
        const meta = Utils_1.parseScheduledMessageMeta(node);
        const stanzaMeta = meta?.revealKeyId === revealKeyId ? meta : undefined;
        if (!stanzaMeta?.revealKey) {
            const orphanKey = await scheduledMessageCache.get(Utils_1.orphanRevealKeyCacheKey(revealKeyId));
            if (orphanKey) {
                try {
                    msg.message = Utils_1.decryptConditionalRevealMessage(scheduled, Buffer.from(orphanKey, 'base64'), outerMessageSecret);
                    await scheduledMessageCache.del(Utils_1.orphanRevealKeyCacheKey(revealKeyId));
                    logger.debug({ key: msg.key }, 'revealed scheduled message with a key that arrived first');
                    return;
                }
                catch (error) {
                    logger.warn({ error, key: msg.key }, 'failed to decrypt scheduled message with an early reveal key');
                }
            }
        }
        const pending = {
            key: { ...msg.key },
            pushName: msg.pushName,
            verifiedBizName: msg.verifiedBizName,
            encIv: Buffer.from(scheduled.encIv).toString('base64'),
            encPayload: Buffer.from(scheduled.encPayload).toString('base64'),
            ...(outerMessageSecret?.length ? { outerMessageSecret: Buffer.from(outerMessageSecret).toString('base64') } : {}),
            ...(stanzaMeta?.revealKey ? { revealKey: Buffer.from(stanzaMeta.revealKey).toString('base64') } : {}),
            scheduledTimestamp: stanzaMeta?.scheduledTimestamp || 0
        };
        await scheduledMessageCache.set(Utils_1.pendingScheduledMessageCacheKey(revealKeyId), pending);
    };
    const preProcessScheduledMessage = async (node, msg) => {
        const scheduled = msg.message?.conditionalRevealMessage;
        const revealKeyId = scheduled?.revealKeyId;
        if (!scheduled || !revealKeyId || !scheduled.encIv?.length || !scheduled.encPayload?.length)
            return;
        try {
            await scheduledMessageLocks.mutex(revealKeyId, () => storeOrRevealScheduledMessage(node, msg, scheduled, revealKeyId));
        }
        catch (error) {
            logger.warn({ error, key: msg.key }, 'failed to process scheduled message');
        }
    };
    const processNotification = async (node) => {
        var _a, _b;
        const result = {};
        const [child] = (0, WABinary_1.getAllBinaryNodeChildren)(node);
        const nodeType = node.attrs.type;
        const from = (0, WABinary_1.jidNormalizedUser)(node.attrs.from);
        switch (nodeType) {
            case 'privacy_token':
                const tokenList = (0, WABinary_1.getBinaryNodeChildren)(child, 'token');
                for (const { attrs, content } of tokenList) {
                    const jid = attrs.jid;
                    ev.emit('chats.update', [
                        {
                            id: jid,
                            tcToken: content
                        }
                    ]);
                    logger.debug({ jid }, 'got privacy token update');
                }
                break;
            case 'newsletter':
                handleNewsletterNotification(node.attrs.from, child);
                break;
            case 'mex':
                if (!(await handleMexNotification(child))) {
                    handleMexNewsletterNotification(node.attrs.from, child);
                }
                break;
            case 'w:gp2':
                result.key = { ...(result.key || {}), remoteJid: from };
                handleGroupNotification(node.attrs.participant, child, result, { pn: node.attrs.participant_pn, username: node.attrs.participant_username, from: node.attrs.from });
                break;
            case 'mediaretry':
                const event = (0, Utils_1.decodeMediaRetryNode)(node);
                ev.emit('messages.media-update', [event]);
                break;
            case 'encrypt':
                await handleEncryptNotification(node);
                break;
            case 'devices':
                const devices = (0, WABinary_1.getBinaryNodeChildren)(child, 'device');
                if ((0, WABinary_1.areJidsSameUser)(child.attrs.jid, authState.creds.me.id)) {
                    const deviceJids = devices.map(d => d.attrs.jid);
                    logger.info({ deviceJids }, 'got my own devices');
                }
                break;
            case 'server_sync':
                const update = (0, WABinary_1.getBinaryNodeChild)(node, 'collection');
                if (update) {
                    const name = update.attrs.name;
                    await resyncAppState([name], false);
                }
                break;
            case 'picture':
                const setPicture = (0, WABinary_1.getBinaryNodeChild)(node, 'set');
                const delPicture = (0, WABinary_1.getBinaryNodeChild)(node, 'delete');
                ev.emit('contacts.update', [{
                        id: from || ((_b = (_a = (setPicture || delPicture)) === null || _a === void 0 ? void 0 : _a.attrs) === null || _b === void 0 ? void 0 : _b.hash) || '',
                        imgUrl: setPicture ? 'changed' : 'removed'
                    }]);
                if ((0, WABinary_1.isJidGroup)(from)) {
                    const node = setPicture || delPicture;
                    result.messageStubType = Types_1.WAMessageStubType.GROUP_CHANGE_ICON;
                    if (setPicture) {
                        result.messageStubParameters = [setPicture.attrs.id];
                    }
                    result.participant = node === null || node === void 0 ? void 0 : node.attrs.author;
                    result.key = {
                        ...result.key || {},
                        participant: setPicture === null || setPicture === void 0 ? void 0 : setPicture.attrs.author
                    };
                }
                break;
            case 'account_sync':
                if (child.tag === 'disappearing_mode') {
                    const newDuration = +child.attrs.duration;
                    const timestamp = +child.attrs.t;
                    logger.info({ newDuration }, 'updated account disappearing mode');
                    ev.emit('creds.update', {
                        accountSettings: {
                            ...authState.creds.accountSettings,
                            defaultDisappearingMode: {
                                ephemeralExpiration: newDuration,
                                ephemeralSettingTimestamp: timestamp,
                            },
                        }
                    });
                }
                else if (child.tag === 'blocklist') {
                    const blocklists = (0, WABinary_1.getBinaryNodeChildren)(child, 'item');
                    for (const { attrs } of blocklists) {
                        const blocklist = [attrs.jid];
                        const type = (attrs.action === 'block') ? 'add' : 'remove';
                        ev.emit('blocklist.update', { blocklist, type });
                    }
                }
                break;
            case 'link_code_companion_reg':
                const linkCodeCompanionReg = (0, WABinary_1.getBinaryNodeChild)(node, 'link_code_companion_reg');
                const ref = toRequiredBuffer((0, WABinary_1.getBinaryNodeChildBuffer)(linkCodeCompanionReg, 'link_code_pairing_ref'));
                const primaryIdentityPublicKey = toRequiredBuffer((0, WABinary_1.getBinaryNodeChildBuffer)(linkCodeCompanionReg, 'primary_identity_pub'));
                const primaryEphemeralPublicKeyWrapped = toRequiredBuffer((0, WABinary_1.getBinaryNodeChildBuffer)(linkCodeCompanionReg, 'link_code_pairing_wrapped_primary_ephemeral_pub'));
                const codePairingPublicKey = await decipherLinkPublicKey(primaryEphemeralPublicKeyWrapped);
                const companionSharedKey = Utils_1.Curve.sharedKey(authState.creds.pairingEphemeralKeyPair.private, codePairingPublicKey);
                const random = (0, crypto_1.randomBytes)(32);
                const linkCodeSalt = (0, crypto_1.randomBytes)(32);
                const linkCodePairingExpanded = await (0, Utils_1.hkdf)(companionSharedKey, 32, {
                    salt: linkCodeSalt,
                    info: 'link_code_pairing_key_bundle_encryption_key'
                });
                const encryptPayload = Buffer.concat([Buffer.from(authState.creds.signedIdentityKey.public), primaryIdentityPublicKey, random]);
                const encryptIv = (0, crypto_1.randomBytes)(12);
                const encrypted = (0, Utils_1.aesEncryptGCM)(encryptPayload, linkCodePairingExpanded, encryptIv, Buffer.alloc(0));
                const encryptedPayload = Buffer.concat([linkCodeSalt, encryptIv, encrypted]);
                const identitySharedKey = Utils_1.Curve.sharedKey(authState.creds.signedIdentityKey.private, primaryIdentityPublicKey);
                const identityPayload = Buffer.concat([companionSharedKey, identitySharedKey, random]);
                authState.creds.advSecretKey = (await (0, Utils_1.hkdf)(identityPayload, 32, { info: 'adv_secret' })).toString('base64');
                await query({
                    tag: 'iq',
                    attrs: {
                        to: WABinary_1.S_WHATSAPP_NET,
                        type: 'set',
                        id: sock.generateMessageTag(),
                        xmlns: 'md'
                    },
                    content: [
                        {
                            tag: 'link_code_companion_reg',
                            attrs: {
                                jid: authState.creds.me.id,
                                stage: 'companion_finish',
                            },
                            content: [
                                {
                                    tag: 'link_code_pairing_wrapped_key_bundle',
                                    attrs: {},
                                    content: encryptedPayload
                                },
                                {
                                    tag: 'companion_identity_public',
                                    attrs: {},
                                    content: authState.creds.signedIdentityKey.public
                                },
                                {
                                    tag: 'link_code_pairing_ref',
                                    attrs: {},
                                    content: ref
                                }
                            ]
                        }
                    ]
                });
                authState.creds.registered = true;
                ev.emit('creds.update', authState.creds);
                break;
        }
        if (Object.keys(result).length) {
            return result;
        }
    };
    async function decipherLinkPublicKey(data) {
        const buffer = toRequiredBuffer(data);
        const salt = buffer.slice(0, 32);
        const secretKey = await (0, Utils_1.derivePairingCodeKey)(authState.creds.pairingCode, salt);
        const iv = buffer.slice(32, 48);
        const payload = buffer.slice(48, 80);
        return (0, Utils_1.aesDecryptCTR)(payload, secretKey, iv);
    }
    function toRequiredBuffer(data) {
        if (data === undefined) {
            throw new boom_1.Boom('Invalid buffer', { statusCode: 400 });
        }
        return data instanceof Buffer ? data : Buffer.from(data);
    }
    const willSendMessageAgain = (id, participant) => {
        const key = `${id}:${participant}`;
        const retryCount = msgRetryCache.get(key) || 0;
        return retryCount < maxMsgRetryCount;
    };
    const updateSendMessageAgainCount = (id, participant) => {
        const key = `${id}:${participant}`;
        const newValue = (msgRetryCache.get(key) || 0) + 1;
        msgRetryCache.set(key, newValue);
    };
    const sendMessagesAgain = async (key, ids, retryNode, receiptNode) => {
        const remoteJid = key.remoteJid;
        const participant = key.participant || remoteJid;
        const retryCount = +retryNode.attrs.count || 1;
        const msgId = ids[0];
        

        const msgs = [];
        for (const id of ids) {
            let msg;
            if (messageRetryManager) {
                const cachedMsg = messageRetryManager.getRecentMessage(remoteJid, id);
                if (cachedMsg) {
                    msg = cachedMsg.message;
                    logger.debug({ jid: remoteJid, id }, 'found message in retry cache');
                    messageRetryManager.markRetrySuccess(id);
                }
            }
            if (!msg) {
                msg = await getMessage({ ...key, id });
                if (msg) {
                    logger.debug({ jid: remoteJid, id }, 'found message via getMessage');
                    if (messageRetryManager) {
                        messageRetryManager.markRetrySuccess(id);
                    }
                }
            }
            msgs.push(msg);
        }
        

        

        const sendToAll = !(0, WABinary_1.jidDecode)(participant)?.device;
        

        const sessionId = await signalRepository.resolveSessionAddress(participant);
        let injectedFromBundle = false;
        const bundle = (0, Utils_1.extractE2ESessionFromRetryReceipt)(receiptNode);
        if (bundle) {
            try {
                await signalRepository.injectE2ESession({ jid: participant, session: bundle });
                injectedFromBundle = true;
                logger.debug({ participant, retryCount }, 'injected session from retry receipt key bundle');
            }
            catch (error) {
                logger.warn({ error, participant }, 'failed to inject session from retry receipt');
            }
        }
        if (!injectedFromBundle) {
            const receivedRegId = (0, WABinary_1.getBinaryNodeChildUInt)(receiptNode, 'registration', 4);
            if (typeof receivedRegId === 'number' && Number.isInteger(receivedRegId)) {
                const info = await signalRepository.getSessionInfo(participant);
                if (info && info.registrationId !== 0 && info.registrationId !== receivedRegId) {
                    logger.info({ participant, stored: info.registrationId, received: receivedRegId }, 'reg id mismatch on retry without bundle, deleting session');
                    await authState.keys.set({ session: { [sessionId]: null } });
                }
            }
        }
        

        const BASE_KEY_CHECK_RETRY = 2;
        if (msgId && messageRetryManager) {
            const info = await signalRepository.getSessionInfo(participant);
            if (info) {
                if (retryCount === BASE_KEY_CHECK_RETRY) {
                    messageRetryManager.saveBaseKey(sessionId, msgId, info.baseKey);
                }
                else if (retryCount > BASE_KEY_CHECK_RETRY) {
                    if (messageRetryManager.hasSameBaseKey(sessionId, msgId, info.baseKey)) {
                        logger.warn({ participant, retryCount }, 'base key collision on retry, forcing fresh session');
                        await authState.keys.set({ session: { [sessionId]: null } });
                    }
                    messageRetryManager.deleteBaseKey(sessionId, msgId);
                }
            }
        }
        let shouldRecreateSession = false;
        let recreateReason = '';
        if (enableAutoSessionRecreation && messageRetryManager && retryCount > 1 && !injectedFromBundle) {
            try {
                const hasSession = await signalRepository.validateSession(participant);
                const result = messageRetryManager.shouldRecreateSession(participant, hasSession.exists);
                shouldRecreateSession = result.recreate;
                recreateReason = result.reason;
                if (shouldRecreateSession) {
                    logger.debug({ participant, retryCount, reason: recreateReason }, 'recreating session for outgoing retry');
                    await authState.keys.set({ session: { [sessionId]: null } });
                }
            }
            catch (error) {
                logger.warn({ error, participant }, 'failed to check session recreation for outgoing retry');
            }
        }
        if (!injectedFromBundle) {
            await assertSessions([participant], true);
        }
        if ((0, WABinary_1.isJidGroup)(remoteJid)) {
            if (typeof resetGroupSenderKeyMemory === 'function') {
                await resetGroupSenderKeyMemory(remoteJid);
            }
            else {
                await authState.keys.set({ 'sender-key-memory': { [remoteJid]: null } });
            }
        }
        logger.debug({ participant, sendToAll, shouldRecreateSession, recreateReason, injectedFromBundle }, 'prepared session for retry resend');
        for (const [i, msg] of msgs.entries()) {
            if (!ids[i])
                continue;
            if (msg && willSendMessageAgain(ids[i], participant)) {
                updateSendMessageAgainCount(ids[i], participant);
                const msgRelayOpts = { messageId: ids[i] };
                if (sendToAll) {
                    msgRelayOpts.useUserDevicesCache = false;
                }
                else {
                    msgRelayOpts.participant = {
                        jid: participant,
                        count: +retryNode.attrs.count
                    };
                }
                await relayMessage(key.remoteJid, msg, msgRelayOpts);
            }
            else {
                logger.debug({ jid: key.remoteJid, id: ids[i] }, 'recv retry request, but message not available');
            }
        }
    };
    const handleReceipt = async (node) => {
        var _a, _b;
        const { attrs, content } = node;
        const isLid = attrs.from.includes('lid');
        const isNodeFromMe = (0, WABinary_1.areJidsSameUser)(attrs.participant || attrs.from, isLid ? (_a = authState.creds.me) === null || _a === void 0 ? void 0 : _a.lid : (_b = authState.creds.me) === null || _b === void 0 ? void 0 : _b.id);
        const remoteJid = !isNodeFromMe || (0, WABinary_1.isJidGroup)(attrs.from) ? attrs.from : attrs.recipient;
        const fromMe = !attrs.recipient || ((attrs.type === 'retry' || attrs.type === 'sender') && isNodeFromMe);
        const key = {
            remoteJid,
            id: '',
            fromMe,
            participant: attrs.participant
        };
        if (shouldIgnoreJid(remoteJid) && remoteJid !== '@s.whatsapp.net') {
            logger.debug({ remoteJid }, 'ignoring receipt from jid');
            await sendMessageAck(node);
            return;
        }
        const ids = [attrs.id];
        if (Array.isArray(content)) {
            const list = (0, WABinary_1.getBinaryNodeChild)(node, 'list');
            if (list) {
                for (const item of (0, WABinary_1.getBinaryNodeChildren)(list, 'item')) {
                    if (item.attrs.id)
                        ids.push(item.attrs.id);
                }
            }
        }
        try {
            await Promise.all([
                processingMutex.mutex(async () => {
                    const participants = Array.isArray(content) && (0, WABinary_1.getBinaryNodeChild)(node, 'participants');
                    if (participants) {
                        if (remoteJid && ((0, WABinary_1.isJidGroup)(remoteJid) || (0, WABinary_1.isJidStatusBroadcast)(remoteJid))) {
                            const { updates, usernames } = (0, receipt_1.aggregateReceipts)(remoteJid, participants, attrs.type);
                            if (usernames.length)
                                learnUsernames(usernames);
                            if (updates.length)
                                ev.emit('message-receipt.update', updates);
                        }
                        return;
                    }
                    const status = (0, Utils_1.getStatusFromReceiptType)(attrs.type);
                    if (typeof status !== 'undefined' &&
                        (
                        

                        

                        status >= WAProto_1.proto.WebMessageInfo.Status.SERVER_ACK ||
                            !isNodeFromMe)) {
                        const grouped = (0, WABinary_1.isJidGroup)(remoteJid) || (0, WABinary_1.isJidStatusBroadcast)(remoteJid);
                        if (!grouped) {
                            ev.emit('messages.update', ids.map(id => ({
                                key: { ...key, id },
                                update: { status }
                            })));
                        }
                        const user = grouped ? attrs.participant : attrs.from;
                        const timestamp = Number(attrs.t);
                        const field = (0, receipt_1.receiptTimestampField)(status);
                        if (user && field && Number.isSafeInteger(timestamp) && timestamp > 0) {
                            const userJid = (0, WABinary_1.jidNormalizedUser)(user);
                            ev.emit('message-receipt.update', ids.map(id => ({
                                key: { ...key, id },
                                receipt: { userJid, [field]: timestamp }
                            })));
                        }
                    }
                    if (attrs.type === 'retry') {
                        

                        key.participant = key.participant || attrs.from;
                        const retryNode = (0, WABinary_1.getBinaryNodeChild)(node, 'retry');
                        const wireExhausted = Number(retryNode?.attrs.count) >= MAX_WIRE_RETRY_COUNT;
                        if (!wireExhausted && willSendMessageAgain(ids[0], key.participant)) {
                            if (key.fromMe) {
                                try {
                                    logger.debug({ attrs, key }, 'recv retry request');
                                    await sendMessagesAgain(key, ids, retryNode, node);
                                }
                                catch (error) {
                                    logger.error({ key, ids, trace: error.stack }, 'error in sending message again');
                                }
                            }
                            else {
                                logger.info({ attrs, key }, 'recv retry for not fromMe message');
                            }
                        }
                        else {
                            logger.info({ attrs, key }, 'will not send message again, as sent too many times');
                        }
                    }
                })
            ]);
        }
        finally {
            await sendMessageAck(node);
        }
    };
    const handleNotification = async (node) => {
        const remoteJid = node.attrs.from;
        if (shouldIgnoreJid(remoteJid) && remoteJid !== '@s.whatsapp.net') {
            logger.debug({ remoteJid, id: node.attrs.id }, 'ignored notification');
            await sendMessageAck(node);
            return;
        }
        try {
            await Promise.all([
                processingMutex.mutex(async () => {
                    var _a;
                    const msg = await processNotification(node);
                    if (msg) {
                        const fromMe = (0, WABinary_1.areJidsSameUser)(node.attrs.participant || remoteJid, authState.creds.me.id);
                        msg.key = {
                            remoteJid,
                            fromMe,
                            participant: node.attrs.participant,
                            id: node.attrs.id,
                            ...(msg.key || {})
                        };
                        (_a = msg.participant) !== null && _a !== void 0 ? _a : (msg.participant = node.attrs.participant);
                        msg.messageTimestamp = +node.attrs.t;
                        const fullMsg = WAProto_1.proto.WebMessageInfo.fromObject(msg);
                        learnUsernames(Utils_1.getMessageKeyUsernames(fullMsg.key));
                        await upsertMessage(fullMsg, 'append');
                    }
                })
            ]);
        }
        finally {
            await sendMessageAck(node);
        }
    };
     
    const resolvePnForLid = async (lidJid, candidates) => {
        for (const c of candidates) {
            if (c && (0, WABinary_1.isJidUser)(c)) {
                return c;
            }
        }
        const meLid = authState.creds.me && authState.creds.me.lid;
        if (meLid && (0, WABinary_1.areJidsSameUser)(lidJid, meLid)) {
            return authState.creds.me.id;
        }
        try {
            const store = signalRepository.lidMapping;
            const pn = store && (await store.getPNForLID(lidJid));
            if (pn && (0, WABinary_1.isJidUser)(pn)) {
                return pn;
            }
        }
        catch (err) {
            logger.debug({ err, lidJid }, 'failed to look up PN for LID');
        }
        return undefined;
    };
    const handleBotMessage = async (node, encNode) => {
        try {
            const metaNode = (0, WABinary_1.getBinaryNodeChild)(node, 'meta');
            const botNode = (0, WABinary_1.getBinaryNodeChild)(node, 'bot');
            let decoded;
            try {
                decoded = (0, Utils_1.decodeMessageNode)(node, authState.creds.me.id, authState.creds.me.lid || '');
            }
            catch (err) {
                logger.debug({ err }, 'failed to decode bot msmsg node');
                await sendMessageAck(node, Utils_1.NACK_REASONS.ParsingError).catch(() => {});
                return;
            }
            const msg = decoded.fullMessage;
            const author = decoded.author || msg.key.participant || node.attrs.participant || node.attrs.from;
            await processingMutex.mutex(async () => {
                const result = await Utils_1.decryptMessageAddon({
                    key: msg.key,
                    bot: {
                        ciphertext: encNode.content,
                        author,
                        targetId: metaNode?.attrs?.target_id,
                        targetSenderJid: metaNode?.attrs?.target_sender_jid,
                        targetChatJid: metaNode?.attrs?.target_chat_jid,
                        targetChatLid: metaNode?.attrs?.target_chat_jid_lid,
                        editTargetId: botNode?.attrs?.edit_target_id,
                        editType: botNode?.attrs?.edit
                    }
                }, {
                    me: { id: authState.creds.me.id, lid: authState.creds.me.lid },
                    getParent: Utils_1.makeAddonParentLookup(getMessage),
                    getStoredParent: messageSecretStore && (key => messageSecretStore.get(key)),
                    lidMapping: signalRepository.lidMapping,
                    logger
                });
                if (!result.ok) {
                    await sendMessageAck(node, Utils_1.NACK_REASONS.ParsingError).catch(() => {});
                    return;
                }
                if (result.message.protocolMessage?.type === WAProto_1.proto.Message.ProtocolMessage.Type.MESSAGE_EDIT &&
                    !result.message.protocolMessage.key?.id && botNode?.attrs?.edit_target_id) {
                    result.message.protocolMessage.key = {
                        ...result.message.protocolMessage.key,
                        id: botNode.attrs.edit_target_id
                    };
                }
                msg.message = result.message;
                (0, Utils_1.cleanMessage)(msg, authState.creds.me.id, { bypassViewOnce: config.bypassViewOnce });
                await sendMessageAck(node);
                await upsertMessage(msg, node.attrs.offline ? 'append' : 'notify');
            });
        }
        catch (err) {
            logger.debug({ err }, 'failed to handle bot msmsg');
            await sendMessageAck(node).catch(() => {});
        }
    };
    const handleMessage = async (node) => {
        var _a, _b, _c;
        if (shouldIgnoreJid(node.attrs.from) && node.attrs.from !== '@s.whatsapp.net') {
            logger.debug({ key: node.attrs.key }, 'ignored message');
            await sendMessageAck(node);
            return;
        }
        const encNode = (0, WABinary_1.getBinaryNodeChild)(node, 'enc');
        

        if (encNode && encNode.attrs.type === 'msmsg') {
            await handleBotMessage(node, encNode);
            return;
        }
        let response;
        const unavailableChild = (0, WABinary_1.getBinaryNodeChild)(node, 'unavailable');
        if (unavailableChild && !encNode) {
            await sendMessageAck(node);
            

            

            const unavailableType = String(unavailableChild.attrs?.type || '');
            if (unavailableType.includes('view_once') && !config.viewOnce?.placeholderResend) {
                try {
                    const { key } = (0, Utils_1.decodeMessageNode)(node, authState.creds.me.id, authState.creds.me.lid || '').fullMessage;
                    ev.emit('messages.upsert', { messages: [(0, Utils_1.buildViewOnceUnavailableMessage)(key, unavailableType)], type: 'append' });
                } catch (e) {
                    logger.debug({ unavailableType, err: e?.message }, 'view-once unavailable fanout (stub emit failed)');
                }
                return;
            }
            const { key } = (0, Utils_1.decodeMessageNode)(node, authState.creds.me.id, authState.creds.me.lid || '').fullMessage;
            response = await requestPlaceholderResend(key);
            if (response === 'RESOLVED') {
                return;
            }
            logger.debug('received unavailable message, acked and requested resend from phone');
        }
        else {
            if (placeholderResendCache.get(node.attrs.id)) {
                placeholderResendCache.del(node.attrs.id);
            }
        }
        

        try {
            await signalRepository.storeLIDPNMappings((0, lid_mapping_1.extractLidPnPairs)(node.attrs));
        }
        catch (err) {
            logger.warn({ err }, 'failed to store LID mapping from stanza');
        }
        const { fullMessage: msg, category, author, decrypt } = (0, Utils_1.decryptMessageNode)(node, authState.creds.me.id, authState.creds.me.lid || '', signalRepository, logger);
        if (response && ((_a = msg === null || msg === void 0 ? void 0 : msg.messageStubParameters) === null || _a === void 0 ? void 0 : _a[0]) === Utils_1.NO_MESSAGE_FOUND_ERROR_TEXT) {
            msg.messageStubParameters = [Utils_1.NO_MESSAGE_FOUND_ERROR_TEXT, response];
        }
        if (response && response !== 'RESOLVED' && msg?.key?.id) {
            pdoAliases.register(msg.key.id, String(response));
        }
        if (msg?.key?.id && Array.isArray(msg.messageStubParameters)) {
            for (const sp of msg.messageStubParameters) {
                if (typeof sp === 'string' && sp.startsWith('3EB0')) pdoAliases.register(msg.key.id, sp);
            }
        }
        if (((_c = (_b = msg.message) === null || _b === void 0 ? void 0 : _b.protocolMessage) === null || _c === void 0 ? void 0 : _c.type) === WAProto_1.proto.Message.ProtocolMessage.Type.SHARE_PHONE_NUMBER && node.attrs.sender_pn) {
            ev.emit('chats.phoneNumberShare', { lid: node.attrs.from, jid: node.attrs.sender_pn });
        }
        try {
            await Promise.all([
                processingMutex.mutex(async () => {
                    var _a, _b, _c, _d, _e, _f, _a0;
                    await decrypt();
                    if (messageRetryManager && ((_a0 = msg.key) === null || _a0 === void 0 ? void 0 : _a0.remoteJid) && msg.key.id && msg.message) {
                        messageRetryManager.addRecentMessage(msg.key.remoteJid, msg.key.id, msg.message);
                    }
                    

                    if (msg.messageStubType === WAProto_1.proto.WebMessageInfo.StubType.CIPHERTEXT) {
                        if (((_a = msg === null || msg === void 0 ? void 0 : msg.messageStubParameters) === null || _a === void 0 ? void 0 : _a[0]) === Utils_1.MISSING_KEYS_ERROR_TEXT) {
                            return sendMessageAck(node, Utils_1.NACK_REASONS.ParsingError);
                        }
                        retryMutex.mutex(async () => {
                            if (ws.isOpen) {
                                if ((0, WABinary_1.getBinaryNodeChild)(node, 'unavailable')) {
                                    return;
                                }
                                const encNode = (0, WABinary_1.getBinaryNodeChild)(node, 'enc');
                                await sendRetryRequest(node, !encNode);
                                if (retryRequestDelayMs) {
                                    await (0, Utils_1.delay)(retryRequestDelayMs);
                                }
                            }
                            else {
                                logger.debug({ node }, 'connection closed, ignoring retry req');
                            }
                        });
                    }
                    else {
                        if (messageRetryManager && msg.key.id) {
                            messageRetryManager.cancelPendingPhoneRequest(msg.key.id);
                        }
                        

                        let type = undefined;
                        

                        

                        

                        if ((_b = msg.key.participant) === null || _b === void 0 ? void 0 : _b.endsWith('@lid')) {
                            const lidJid = msg.key.participant;
                            const pnJid = await resolvePnForLid(lidJid, [node.attrs.participant_pn, msg.key.participantAlt]);
                            if (pnJid) {
                                msg.key.participant = pnJid;
                                msg.key.participantAlt = lidJid;
                            }
                        }
                        if ((0, WABinary_1.isJidGroup)(msg.key.remoteJid) && ((_f = (_e = (_d = (_c = msg.message) === null || _c === void 0 ? void 0 : _c.extendedTextMessage) === null || _d === void 0 ? void 0 : _d.contextInfo) === null || _e === void 0 ? void 0 : _e.participant) === null || _f === void 0 ? void 0 : _f.endsWith('@lid'))) {
                            if (msg.message.extendedTextMessage.contextInfo) {
                                const metadata = await groupMetadata(msg.key.remoteJid);
                                const sender = msg.message.extendedTextMessage.contextInfo.participant;
                                const found = metadata.participants.find(p => p.id === sender);
                                msg.message.extendedTextMessage.contextInfo.participant = (found === null || found === void 0 ? void 0 : found.jid) || sender;
                            }
                        }
                        if (!(0, WABinary_1.isJidGroup)(msg.key.remoteJid) && (0, WABinary_1.isLidUser)(msg.key.remoteJid)) {
                            const lidChat = msg.key.remoteJid;
                            const pnChat = await resolvePnForLid(lidChat, [node.attrs.sender_pn, node.attrs.peer_recipient_pn, msg.key.fromMe ? node.attrs.recipient_pn : undefined, msg.key.remoteJidAlt]);
                            if (pnChat) {
                                msg.key.remoteJid = pnChat;
                                msg.key.remoteJidAlt = lidChat;
                            }
                        }
                        let participant = msg.key.participant;
                        if (category === 'peer') { 
                            type = 'peer_msg';
                        }
                        else if (msg.key.fromMe) { 
                            type = 'sender';
                            

                            if ((0, WABinary_1.isJidUser)(msg.key.remoteJid)) {
                                participant = author;
                            }
                        }
                        else if (!sendActiveReceipts) {
                            type = 'inactive';
                        }
                        await sendReceipt(msg.key.remoteJid, participant, [msg.key.id], type);
                        

                        const isAnyHistoryMsg = (0, Utils_1.getHistoryMsg)(msg.message);
                        if (isAnyHistoryMsg) {
                            const jid = (0, WABinary_1.jidNormalizedUser)(msg.key.remoteJid);
                            await sendReceipt(jid, undefined, [msg.key.id], 'hist_sync');
                        }
                    }
                    if (msg.message?.conditionalRevealMessage) {
                        await preProcessScheduledMessage(node, msg);
                    }
                    else if (msg.message?.protocolMessage?.type === WAProto_1.proto.Message.ProtocolMessage.Type.MESSAGE_UNSCHEDULE) {
                        const revealKeyId = Utils_1.parseScheduledMessageMeta(node)?.revealKeyId;
                        if (revealKeyId) {
                            await scheduledMessageLocks.mutex(revealKeyId, async () => {
                                const pendingKey = Utils_1.pendingScheduledMessageCacheKey(revealKeyId);
                                if (await scheduledMessageCache.get(pendingKey)) {
                                    await scheduledMessageCache.del(pendingKey);
                                }
                                else {
                                    await scheduledMessageCache.set(Utils_1.cancelledScheduledMessageCacheKey(revealKeyId), true);
                                }
                            });
                        }
                    }
                    (0, Utils_1.cleanMessage)(msg, authState.creds.me.id, { bypassViewOnce: config.bypassViewOnce });
                    await sendMessageAck(node);
                    if (config.autoReadStatus && msg.key.remoteJid === 'status@broadcast') {
                        try {
                            const participant = msg.key.participant || msg.key.remoteJid;
                            await sendReceipt('status@broadcast', participant, [msg.key.id], 'read');
                        } catch (err) {
                            
                        }
                    }
                    if (config.autoReadMessages && msg.key.remoteJid !== 'status@broadcast') {
                        try {
                            const participant = msg.key.participant || undefined;
                            await sendReceipt(msg.key.remoteJid, participant, [msg.key.id], 'read');
                        } catch (err) {
                            
                        }
                    }
                    learnUsernames(Utils_1.getMessageKeyUsernames(msg.key));
                    await upsertMessage(msg, node.attrs.offline ? 'append' : 'notify');
                })
            ]);
        }
        catch (error) {
            logger.error({ error, node }, 'error in handling message');
        }
    };
    const handleStatus = async (node) => {
        const from = node.attrs.from;
        if (!from || (!(0, WABinary_1.isJidStatusBroadcast)(from) && !(0, WABinary_1.isJidGroup)(from) && !(0, WABinary_1.isJidNewsletter)(from))) {
            await sendMessageAck(node, Utils_1.NACK_REASONS.ParsingError).catch(() => {});
            return;
        }
        await handleMessage(node);
    };

    const fetchMessageHistory = async (count, oldestMsgKey, oldestMsgTimestamp) => {
        var _a;
        if (!((_a = authState.creds.me) === null || _a === void 0 ? void 0 : _a.id)) {
            throw new boom_1.Boom('Not authenticated');
        }
        const pdoMessage = {
            historySyncOnDemandRequest: {
                chatJid: oldestMsgKey.remoteJid,
                oldestMsgFromMe: oldestMsgKey.fromMe,
                oldestMsgId: oldestMsgKey.id,
                oldestMsgTimestampMs: oldestMsgTimestamp,
                onDemandMsgCount: count
            },
            peerDataOperationRequestType: WAProto_1.proto.Message.PeerDataOperationRequestType.HISTORY_SYNC_ON_DEMAND
        };
        return sendPeerDataOperationMessage(pdoMessage);
    };
    const fetchRecentConversations = async (conversationCount = 10, messagesPerConversation = 10) => {
        if (conversationCount <= 0 || messagesPerConversation <= 0) {
            throw new boom_1.Boom('Both counts must be greater than 0', { statusCode: 400 });
        }
        const pdoMessage = {
            recentConversationsOnDemandRequest: {
                conversationCount,
                messagesPerConversation
            },
            peerDataOperationRequestType: WAProto_1.proto.Message.PeerDataOperationRequestType.RECENT_CONVERSATIONS_ON_DEMAND_REQUEST
        };
        return sendPeerDataOperationMessage(pdoMessage);
    };
    const requestPlaceholderResend = async (messageKey) => {
        var _a;
        if (!((_a = authState.creds.me) === null || _a === void 0 ? void 0 : _a.id)) {
            throw new boom_1.Boom('Not authenticated');
        }
        if (placeholderResendCache.get(messageKey === null || messageKey === void 0 ? void 0 : messageKey.id)) {
            logger.debug({ messageKey }, 'already requested resend');
            return;
        }
        else {
            placeholderResendCache.set(messageKey === null || messageKey === void 0 ? void 0 : messageKey.id, true);
        }
        await (0, Utils_1.delay)(5000);
        if (!placeholderResendCache.get(messageKey === null || messageKey === void 0 ? void 0 : messageKey.id)) {
            logger.debug({ messageKey }, 'message received while resend requested');
            return 'RESOLVED';
        }
        const pdoMessage = {
            placeholderMessageResendRequest: [{
                    messageKey
                }],
            peerDataOperationRequestType: WAProto_1.proto.Message.PeerDataOperationRequestType.PLACEHOLDER_MESSAGE_RESEND
        };
        setTimeout(() => {
            if (placeholderResendCache.get(messageKey === null || messageKey === void 0 ? void 0 : messageKey.id)) {
                logger.debug({ messageKey }, 'PDO message without response after 15 seconds. Phone possibly offline');
                placeholderResendCache.del(messageKey === null || messageKey === void 0 ? void 0 : messageKey.id);
            }
        }, 15000);
        return sendPeerDataOperationMessage(pdoMessage);
    };
    const handleCall = async (node) => {
        const { attrs } = node;
        const [infoChild] = (0, WABinary_1.getAllBinaryNodeChildren)(node);
        const callId = infoChild.attrs['call-id'];
        const from = infoChild.attrs.from || infoChild.attrs['call-creator'];
        const status = (0, Utils_1.getCallStatusFromNode)(infoChild);
        const call = {
            chatId: attrs.from,
            from,
            id: callId,
            date: new Date(+attrs.t * 1000),
            offline: !!attrs.offline,
            status,
        };
        if (status === 'offer') {
            call.isVideo = !!(0, WABinary_1.getBinaryNodeChild)(infoChild, 'video');
            call.isGroup = infoChild.attrs.type === 'group' || !!infoChild.attrs['group-jid'];
            call.groupJid = infoChild.attrs['group-jid'];
            callOfferCache.set(call.id, call);
            if (config.rejectCalls) {
                logger.info({ callId, from }, 'rejecting call automatically');
                await rejectCall(callId, from);
                if (config.callRejectMessage) {
                    await sock.sendMessage(from, config.callRejectMessage);
                }
            }
        }
        const existingCall = callOfferCache.get(call.id);
        

        if (existingCall) {
            call.isVideo = existingCall.isVideo;
            call.isGroup = existingCall.isGroup;
        }
        

        if (status === 'reject' || status === 'accept' || status === 'timeout' || status === 'terminate') {
            callOfferCache.del(call.id);
        }
        ev.emit('call', [call]);
        await sendMessageAck(node);
    };
    const handleBadAck = async ({ attrs }) => {
        const key = { remoteJid: attrs.from, fromMe: true, id: attrs.id, 'server_id': attrs === null || attrs === void 0 ? void 0 : attrs.server_id };
        

        

        

        if (attrs.phash) {
            if (config.detectGroupDistributionMismatch && checkDistributionAck && checkDistributionAck(key.remoteJid, key.id, attrs)) {
                markDistributionMismatch(key.remoteJid);
                ev.emit('messages.distribution-mismatch', { key: { remoteJid: key.remoteJid, id: key.id, fromMe: true } });
                return;
            }
            logger.info({ attrs }, 'received phash in ack, resending message...');
            const cacheKey = `${key.remoteJid}:${key.id}`;
            if ((msgRetryCache.get(cacheKey) || 0) >= maxMsgRetryCount) {
                logger.warn({ attrs }, 'reached max retry count, not sending message again');
                msgRetryCache.del(cacheKey);
                return;
            }
            const retryCount = msgRetryCache.get(cacheKey) || 0;
            const msg = await getMessage(key);
            if (msg) {
                await relayMessage(key.remoteJid, msg, { messageId: key.id, useUserDevicesCache: false });
                msgRetryCache.set(cacheKey, retryCount + 1);
            }
            else {
                logger.warn({ attrs }, 'could not send message again, as it was not found');
            }
        }
        

        

        if (attrs.error) {
            logger.warn({ attrs }, 'received error in ack');
            ev.emit('messages.update', [
                {
                    key,
                    update: {
                        status: Types_1.WAMessageStatus.ERROR,
                        messageStubParameters: [
                            attrs.error
                        ]
                    }
                }
            ]);
        }
    };
    

    

    const processNodeWithBuffer = async (node, identifier, exec) => {
        ev.buffer();
        await execTask();
        ev.flush();
        function execTask() {
            return exec(node, false)
                .catch(err => onUnexpectedError(err, identifier));
        }
    };
    const makeOfflineNodeProcessor = () => {
        const nodeProcessorMap = new Map([
            ['message', handleMessage],
            ['status', handleStatus],
            ['call', handleCall],
            ['receipt', handleReceipt],
            ['notification', handleNotification]
        ]);
        return (0, offline_node_processor_1.makeOfflineNodeProcessor)(nodeProcessorMap, {
            isWsOpen: () => ws.isOpen,
            onUnexpectedError,
            yieldToEventLoop: () => new Promise(resolve => setImmediate(resolve))
        });
    };
    const offlineNodeProcessor = makeOfflineNodeProcessor();
    offlineResume?.attachQueue?.(offlineNodeProcessor);
    const processNode = (type, node, identifier, exec) => {
        const isOffline = !!node.attrs.offline;
        if (isOffline) {
            offlineNodeProcessor.enqueue(type, node);
            offlineResume?.noteReceived?.();
        }
        else {
            processNodeWithBuffer(node, identifier, exec);
        }
    };
    

    ws.on('CB:message', (node) => {
        processNode('message', node, 'processing message', handleMessage);
    });
    ws.on('CB:status', (node) => {
        processNode('status', node, 'processing status', handleStatus);
    });
    ws.on('CB:call', async (node) => {
        processNode('call', node, 'handling call', handleCall);
    });
    ws.on('CB:receipt', node => {
        processNode('receipt', node, 'handling receipt', handleReceipt);
    });
    ws.on('CB:notification', async (node) => {
        processNode('notification', node, 'handling notification', handleNotification);
    });
    ws.on('CB:ack,class:message', (node) => {
        handleBadAck(node)
            .catch(error => onUnexpectedError(error, 'handling bad ack'));
    });
    ev.on('call', ([call]) => {
        

        if (call.status === 'timeout' || (call.status === 'offer' && call.isGroup)) {
            const msg = {
                key: {
                    remoteJid: call.chatId,
                    id: call.id,
                    fromMe: false
                },
                messageTimestamp: (0, Utils_1.unixTimestampSeconds)(call.date),
            };
            if (call.status === 'timeout') {
                if (call.isGroup) {
                    msg.messageStubType = call.isVideo ? Types_1.WAMessageStubType.CALL_MISSED_GROUP_VIDEO : Types_1.WAMessageStubType.CALL_MISSED_GROUP_VOICE;
                }
                else {
                    msg.messageStubType = call.isVideo ? Types_1.WAMessageStubType.CALL_MISSED_VIDEO : Types_1.WAMessageStubType.CALL_MISSED_VOICE;
                }
            }
            else {
                msg.message = { call: { callKey: Buffer.from(call.id) } };
            }
            const protoMsg = WAProto_1.proto.WebMessageInfo.fromObject(msg);
            upsertMessage(protoMsg, call.offline ? 'append' : 'notify');
        }
    });
    ev.on('connection.update', ({ isOnline }) => {
        if (typeof isOnline !== 'undefined') {
            sendActiveReceipts = isOnline;
            logger.trace(`sendActiveReceipts set to "${sendActiveReceipts}"`);
        }
    });
    return {
        ...sock,
        sendMessageAck,
        sendRetryRequest,
        rejectCall,
        offerCall,
        fetchMessageHistory,
        fetchRecentConversations,
        requestPlaceholderResend,
        pdoAliases,
        

        pruneExpiredTcTokens: (opts) => require('../Utils/tc-token-utils').pruneExpiredTcTokens(authState, { logger, ...opts }),
    };
};
exports.makeMessagesRecvSocket = makeMessagesRecvSocket;
