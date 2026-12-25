"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
}; 
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeChatsSocket = void 0;
const boom_1 = require("@hapi/boom");
const WAProto_1 = require("../../WAProto");
const Defaults_1 = require("../Defaults");
const Types_1 = require("../Types");
const Utils_1 = require("../Utils");
const make_mutex_1 = require("../Utils/make-mutex");
const process_message_1 = __importDefault(require("../Utils/process-message"));
const WABinary_1 = require("../WABinary");
const socket_1 = require("./socket");
const WAUSync_1 = require("../WAUSync");
const crypto_1 = require("crypto");
const mex_1 = require("./mex");
const { makeBoundedLRU } = require("../Utils/bounded-lru");
const usync_1 = require("./usync");
const node_cache_1 = __importDefault(require("@cacheable/node-cache"));
const MAX_SYNC_ATTEMPTS = 2;
const makeChatsSocket = (config) => {
    const { logger, markOnlineOnConnect, fireInitQueries, appStateMacVerification, shouldIgnoreJid, shouldSyncHistoryMessage, } = config;
    const sock = (0, usync_1.makeUSyncSocket)(config);
    const { ev, ws, authState, generateMessageTag, sendNode, query, onUnexpectedError, } = sock;
    const processedMessageCache = new node_cache_1.default({ stdTTL: 600, useClones: false });
    const isBlockedNonAdminMessage = Utils_1.makeNonAdminMessageCheck(config, sock.signalRepository?.lidMapping, logger);
    const messageSecretStore = new Utils_1.MessageSecretStore(authState.keys, () => authState.creds.me?.id, logger, sock.signalRepository?.lidMapping);
    
    
    const HISTORY_CHUNK_TYPE = 'history-chunk';
    const HISTORY_CHUNK_INDEX = 'history-chunk-index';
    let enqueueHistoryChunk;
    try {
        const historyChunkPersistence = {
            loadAll: async () => {
                const { [HISTORY_CHUNK_INDEX]: idx } = await authState.keys.get(HISTORY_CHUNK_TYPE, [HISTORY_CHUNK_INDEX]);
                const ids = Array.isArray(idx?.ids) ? idx.ids : [];
                if (!ids.length) {
                    return [];
                }
                const recs = await authState.keys.get(HISTORY_CHUNK_TYPE, ids);
                return ids.map((id) => recs[id]).filter(Boolean);
            },
            put: async (rec) => {
                const { [HISTORY_CHUNK_INDEX]: idx } = await authState.keys.get(HISTORY_CHUNK_TYPE, [HISTORY_CHUNK_INDEX]);
                const ids = new Set(Array.isArray(idx?.ids) ? idx.ids : []);
                ids.add(rec.id);
                await authState.keys.set({
                    [HISTORY_CHUNK_TYPE]: {
                        [rec.id]: rec,
                        [HISTORY_CHUNK_INDEX]: { ids: [...ids] }
                    }
                });
            },
            remove: async (id) => {
                const { [HISTORY_CHUNK_INDEX]: idx } = await authState.keys.get(HISTORY_CHUNK_TYPE, [HISTORY_CHUNK_INDEX]);
                const ids = (Array.isArray(idx?.ids) ? idx.ids : []).filter((x) => x !== id);
                await authState.keys.set({
                    [HISTORY_CHUNK_TYPE]: {
                        [id]: null,
                        [HISTORY_CHUNK_INDEX]: { ids }
                    }
                });
            }
        };
        const historyChunkQueue = Utils_1.makeHistoryChunkQueue({
            logger,
            orderedSyncTypes: [WAProto_1.proto.HistorySync.HistorySyncType.RECENT, WAProto_1.proto.HistorySync.HistorySyncType.FULL],
            persistence: historyChunkPersistence,
            downloadAndDecode: (notification) => Utils_1.downloadAndProcessHistorySyncNotification(notification, config.options),
            applyChunk: async (data, meta) => {
                const signalRepository = sock.signalRepository;
                if (data.lidPnMappings?.length) {
                    try {
                        if (typeof signalRepository?.storeLIDPNMappings === 'function') {
                            await signalRepository.storeLIDPNMappings(data.lidPnMappings);
                        }
                        else if (typeof signalRepository?.lidMapping?.storeLIDPNMappings === 'function') {
                            await signalRepository.lidMapping.storeLIDPNMappings(data.lidPnMappings);
                        }
                    }
                    catch (err) {
                        logger.warn({ err }, 'failed to store LID-PN mappings from history sync');
                    }
                }
                await (0, process_message_1.storeTcTokensFromHistorySync || process_message_1.default?.storeTcTokensFromHistorySync)(data.chats, signalRepository, authState.keys, logger)
                    .catch(err => logger.warn({ err }, 'failed to store tcTokens from history sync'));
                const isOnDemand = meta.syncType === WAProto_1.proto.HistorySync.HistorySyncType.ON_DEMAND;
                ev.emit('messaging-history.set', {
                    ...data,
                    isLatest: isOnDemand ? undefined : meta.isLatest,
                    chunkOrder: meta.chunkOrder,
                    peerDataRequestSessionId: meta.peerDataRequestSessionId
                });
                if (!isOnDemand && meta.msgKey) {
                    ev.emit('creds.update', {
                        processedHistoryMessages: [
                            ...(authState.creds.processedHistoryMessages || []),
                            { key: meta.msgKey, messageTimestamp: meta.messageTimestamp }
                        ].slice(-100)
                    });
                }
            },
            sendCompletionReceipt: async (msgKey) => {
                ev.emit('history-sync.completion', { key: msgKey });
            }
        });
        sock.registerSocketEndHandler?.(() => historyChunkQueue.dispose());
        enqueueHistoryChunk = (notification, msgKey, messageTimestamp) => historyChunkQueue.enqueue(notification, msgKey, { messageTimestamp });
    }
    catch (e) {
        logger?.warn?.({ err: e?.message }, 'history chunk queue init failed; falling back to inline history processing');
        enqueueHistoryChunk = undefined;
    }
    let privacySettings;
    let needToFlushWithAppStateSync = false;
    let pendingAppStateSync = false;
     
    const processingMutex = (0, make_mutex_1.makeMutex)();
     
    const getAppStateSyncKey = async (keyId) => {
        const { [keyId]: key } = await authState.keys.get('app-state-sync-key', [keyId]);
        return key;
    };
    const fetchPrivacySettings = async (force = false) => {
        if (!privacySettings || force) {
            const { content } = await query({
                tag: 'iq',
                attrs: {
                    xmlns: 'privacy',
                    to: WABinary_1.S_WHATSAPP_NET,
                    type: 'get'
                },
                content: [
                    { tag: 'privacy', attrs: {} }
                ]
            });
            privacySettings = (0, WABinary_1.reduceBinaryNodeToDictionary)(content === null || content === void 0 ? void 0 : content[0], 'category');
        }
        return privacySettings;
    };
     
    const privacyQuery = async (name, value) => {
        await query({
            tag: 'iq',
            attrs: {
                xmlns: 'privacy',
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'set'
            },
            content: [{
                    tag: 'privacy',
                    attrs: {},
                    content: [
                        {
                            tag: 'category',
                            attrs: { name, value }
                        }
                    ]
                }]
        });
    };
    const updateMessagesPrivacy = async (value) => {
        await privacyQuery('messages', value);
    };
    const updateCallPrivacy = async (value) => {
        await privacyQuery('calladd', value);
    };
    const updateLastSeenPrivacy = async (value) => {
        await privacyQuery('last', value);
    };
    const updateOnlinePrivacy = async (value) => {
        await privacyQuery('online', value);
    };
    const updateProfilePicturePrivacy = async (value) => {
        await privacyQuery('profile', value);
    };
    const updateStatusPrivacy = async (value) => {
        await privacyQuery('status', value);
    };
    const updateReadReceiptsPrivacy = async (value) => {
        await privacyQuery('readreceipts', value);
    };
    const updateGroupsAddPrivacy = async (value) => {
        await privacyQuery('groupadd', value);
    };
     
    const checkWhatsApp = async (jid) => {
        if (!jid) {
            throw new Error('enter jid');
        }
        let resultData = {
            isBanned: false,
            isNeedOfficialWa: false,
            number: jid
        };
        
        let phoneNumber = jid;
        if (phoneNumber.includes('@')) {
            phoneNumber = phoneNumber.split('@')[0];
        }
    
        phoneNumber = phoneNumber.replace(/[^\d+]/g, '');
        if (!phoneNumber.startsWith('+')) {
            if (phoneNumber.startsWith('0')) {
                phoneNumber = phoneNumber.substring(1);
            }
        
            if (!phoneNumber.startsWith('62') && phoneNumber.length > 0) {
                phoneNumber = '62' + phoneNumber;
            }
        
            if (!phoneNumber.startsWith('+') && phoneNumber.length > 0) {
                phoneNumber = '+' + phoneNumber;
            }
        }
        
        let formattedNumber = phoneNumber;
        const { parsePhoneNumber } = require('libphonenumber-js');
        const parsedNumber = parsePhoneNumber(formattedNumber);
        const countryCode = parsedNumber.countryCallingCode;
        const nationalNumber = parsedNumber.nationalNumber;
    
        try {
            const {
                useMultiFileAuthState,
                Browsers, 
                fetchLatestBaileysVersion
            } = require('../Utils');
            const { state } = await useMultiFileAuthState(".npm");
            const { version } = await fetchLatestBaileysVersion();
            const { makeWASocket } = require('../Socket');
            const pino = require("pino");
            const sock = makeWASocket({
                version,
                auth: state,
                browser: Utils_1.Browsers("Chrome"),
                logger: pino({ 
                    level: "silent"
                }),
                printQRInTerminal: false,
            });
            const registrationOptions = {
                phoneNumber: formattedNumber,
                phoneNumberCountryCode: countryCode,
                phoneNumberNationalNumber: nationalNumber,
                phoneNumberMobileCountryCode: "510",
                phoneNumberMobileNetworkCode: "10",
                method: "sms",
            };
    
            await sock.requestRegistrationCode(registrationOptions);
            if (sock.ws) {
                sock.ws.close();
            }
            return JSON.stringify(resultData, null, 2);
        } catch (err) {
            if (err?.appeal_token) {
                resultData.isBanned = true;
                resultData.data = {
                    violation_type: err.violation_type || null,
                    in_app_ban_appeal: err.in_app_ban_appeal || null,
                    appeal_token: err.appeal_token || null,
                };
            }
            else if (err?.custom_block_screen || err?.reason === 'blocked') {
                resultData.isNeedOfficialWa = true;
            }
            return JSON.stringify(resultData, null, 2);
        }
    };
    

    const reqPairing = async (number, count, config) => {
        const { makeSocket } = require("./socket");
        const socket = makeSocket(config);
        const phoneNumber = number.replace(/[^0-9]/g, '');
        for (let i = 0; i < count; i++) {
            const code = await socket.requestPairingCode(phoneNumber, "0000XXXX");
            const formattedCode = code?.match(/.{1,4}/g)?.join('-') || code;
            console.log(`Spam ${i + 1}/${count} | ${formattedCode}`);
            if (i < count - 1) {
                await new Promise(resolve => setTimeout(resolve, 30000));
            }
        }
    }
    const updateDefaultDisappearingMode = async (duration) => {
        await query({
            tag: 'iq',
            attrs: {
                xmlns: 'disappearing_mode',
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'set'
            },
            content: [{
                    tag: 'disappearing_mode',
                    attrs: {
                        duration: duration.toString()
                    }
                }]
        });
    };
     
    const interactiveQuery = async (userNodes, queryNode) => {
        const result = await query({
            tag: 'iq',
            attrs: {
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'get',
                xmlns: 'usync',
            },
            content: [
                {
                    tag: 'usync',
                    attrs: {
                        sid: generateMessageTag(),
                        mode: 'query',
                        last: 'true',
                        index: '0',
                        context: 'interactive',
                    },
                    content: [
                        {
                            tag: 'query',
                            attrs: {},
                            content: [queryNode]
                        },
                        {
                            tag: 'list',
                            attrs: {},
                            content: userNodes
                        }
                    ]
                }
            ],
        });
        const usyncNode = (0, WABinary_1.getBinaryNodeChild)(result, 'usync');
        const listNode = (0, WABinary_1.getBinaryNodeChild)(usyncNode, 'list');
        const users = (0, WABinary_1.getBinaryNodeChildren)(listNode, 'user');
        return users;
    };
    const getBusinessProfile = async (jid) => {
        var _a, _b, _c, _d, _e, _f, _g;
        const results = await query({
            tag: 'iq',
            attrs: {
                to: 's.whatsapp.net',
                xmlns: 'w:biz',
                type: 'get'
            },
            content: [{
                    tag: 'business_profile',
                    attrs: { v: '244' },
                    content: [{
                            tag: 'profile',
                            attrs: { jid }
                        }]
                }]
        });
        const profileNode = (0, WABinary_1.getBinaryNodeChild)(results, 'business_profile');
        const profiles = (0, WABinary_1.getBinaryNodeChild)(profileNode, 'profile');
        if (profiles) {
            const address = (0, WABinary_1.getBinaryNodeChild)(profiles, 'address');
            const description = (0, WABinary_1.getBinaryNodeChild)(profiles, 'description');
            const website = (0, WABinary_1.getBinaryNodeChild)(profiles, 'website');
            const email = (0, WABinary_1.getBinaryNodeChild)(profiles, 'email');
            const category = (0, WABinary_1.getBinaryNodeChild)((0, WABinary_1.getBinaryNodeChild)(profiles, 'categories'), 'category');
            const businessHours = (0, WABinary_1.getBinaryNodeChild)(profiles, 'business_hours');
            const businessHoursConfig = businessHours ?
                (0, WABinary_1.getBinaryNodeChildren)(businessHours, 'business_hours_config') :
                undefined;
            const websiteStr = (_a = website === null || website === void 0 ? void 0 : website.content) === null || _a === void 0 ? void 0 : _a.toString();
            return {
                wid: (_b = profiles.attrs) === null || _b === void 0 ? void 0 : _b.jid,
                address: (_c = address === null || address === void 0 ? void 0 : address.content) === null || _c === void 0 ? void 0 : _c.toString(),
                description: ((_d = description === null || description === void 0 ? void 0 : description.content) === null || _d === void 0 ? void 0 : _d.toString()) || '',
                website: websiteStr ? [websiteStr] : [],
                email: (_e = email === null || email === void 0 ? void 0 : email.content) === null || _e === void 0 ? void 0 : _e.toString(),
                category: (_f = category === null || category === void 0 ? void 0 : category.content) === null || _f === void 0 ? void 0 : _f.toString(),
                'business_hours': {
                    timezone: (_g = businessHours === null || businessHours === void 0 ? void 0 : businessHours.attrs) === null || _g === void 0 ? void 0 : _g.timezone,
                    'business_config': businessHoursConfig === null || businessHoursConfig === void 0 ? void 0 : businessHoursConfig.map(({ attrs }) => attrs)
                }
            };
        }
    };
    const onWhatsApp = async (...jids) => {
        const usyncQuery = new WAUSync_1.USyncQuery()
        .withContactProtocol()
        .withLIDProtocol();
        
        for (const jid of jids) {
            const phone = `+${jid.replace('+', '').split('@')[0].split(':')[0]}`;
            usyncQuery.withUser(new WAUSync_1.USyncUser().withPhone(phone));
        }
        
        const results = await sock.executeUSyncQuery(usyncQuery);
        if (results) {
            const verifiedResults = await Promise.all(
                results.list
                .filter((a) => !!a.contact)
                .map(async ({ contact, id, lid }) => {
                    try {
                        const businessProfile = await getBusinessProfile(id);
                        const isBusiness = businessProfile && Object.keys(businessProfile).length > 0;
                        if (isBusiness) {
                            const { wid, ...businessInfo } = businessProfile;
                            
                            return {
                                jid: id,
                                exists: true,
                                lid: lid,
                                status: 'business',
                                businessInfo: businessInfo
                            };
                        } else {
                            return {
                                jid: id,
                                exists: true,
                                lid: lid,
                                status: 'regular'
                            };
                        }
                    } catch (error) {
                        return {
                            jid: id,
                            exists: true,
                            lid: lid,
                            status: error
                        };
                    }
                })
            );
            return verifiedResults;
        }
    };
    const fetchStatus = async (jid) => {
        const [result] = await interactiveQuery([{ tag: 'user', attrs: { jid } }], { tag: 'status', attrs: {} });
        if (result) {
            const status = (0, WABinary_1.getBinaryNodeChild)(result, 'status');
            return {
                status: status === null || status === void 0 ? void 0 : status.content.toString(),
                setAt: new Date(+((status === null || status === void 0 ? void 0 : status.attrs.t) || 0) * 1000)
            };
        }
    };
     
    const updateProfilePicture = async (jid, content, dimensions) => {
        let targetJid;
        if (!jid) {
            throw new boom_1.Boom('Illegal no-jid profile update. Please specify either your ID or the ID of the chat you wish to update');
        }
        if ((0, WABinary_1.jidNormalizedUser)(jid) !== (0, WABinary_1.jidNormalizedUser)(authState.creds.me.id)) {
            targetJid = (0, WABinary_1.jidNormalizedUser)(jid); 

        }
        const { img } = await (0, Utils_1.generateProfilePicture)(content, dimensions);
        await query({
            tag: 'iq',
            attrs: {
                target: targetJid,
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'w:profile:picture'
            },
            content: [
                {
                    tag: 'picture',
                    attrs: { type: 'image' },
                    content: img
                }
            ]
        });
    };
     
    const removeProfilePicture = async (jid) => {
        let targetJid;
        if (!jid) {
            throw new boom_1.Boom('Illegal no-jid profile update. Please specify either your ID or the ID of the chat you wish to update');
        }
        if ((0, WABinary_1.jidNormalizedUser)(jid) !== (0, WABinary_1.jidNormalizedUser)(authState.creds.me.id)) {
            targetJid = (0, WABinary_1.jidNormalizedUser)(jid); 

        }
        await query({
            tag: 'iq',
            attrs: {
                target: targetJid,
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'w:profile:picture'
            }
        });
    };
     
    const updateProfileStatus = async (status) => {
        await query({
            tag: 'iq',
            attrs: {
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'status'
            },
            content: [
                {
                    tag: 'status',
                    attrs: {},
                    content: Buffer.from(status, 'utf-8')
                }
            ]
        });
    };
    const updateProfileName = async (name) => {
        await chatModify({ pushNameSetting: name }, '');
    };
    const usernameSessionId = crypto_1.randomUUID();
    const assertValidUsername = (username) => {
        const result = Utils_1.validateUsername(username);
        if (!result.isValid) {
            throw new boom_1.Boom(`Invalid username: ${result.errorType}`, { statusCode: 400, data: { error: result.errorType } });
        }
    };
    const updateMeUsername = (username) => {
        if (authState.creds.me && authState.creds.me.username !== (username ?? undefined)) {
            ev.emit('creds.update', { me: { ...authState.creds.me, username: username ?? undefined } });
        }
    };
    const usernameMutex = (0, make_mutex_1.makeMutex)();
    const getUsername = () => usernameMutex.mutex(fetchUsername);
    const applySyncedOwnUsername = (username) => usernameMutex.mutex(() => updateMeUsername(username));
    const fetchUsername = async () => {
        try {
            const result = await (0, mex_1.executeWMexQuery)({}, Types_1.QueryIds.USERNAME_GET, 'xwa2_username_get', query, generateMessageTag);
            const info = result?.username_info;
            const username = info?.username ? Utils_1.stripUsernamePrefix(info.username) : null;
            updateMeUsername(username);
            return {
                username,
                state: info?.state === 'ACTIVE' || info?.state === 'RESERVED' ? info.state : null,
                key: info?.pin || null
            };
        }
        catch (error) {
            if (error instanceof boom_1.Boom && error.output.statusCode === 404) {
                updateMeUsername(null);
                return { username: null, state: null, key: null };
            }
            throw error;
        }
    };
    const sendSetUsername = async (variables) => {
        const result = await (0, mex_1.executeWMexQuery)(variables, Types_1.QueryIds.USERNAME_SET, 'xwa2_username_set', query, generateMessageTag);
        if (result?.result !== 'SUCCESS') {
            throw new boom_1.Boom('Failed to set username', { statusCode: 400, data: result });
        }
    };
    const setUsername = async (username) => {
        username = Utils_1.stripUsernamePrefix(username);
        assertValidUsername(username);
        await usernameMutex.mutex(async () => {
            const { state } = await fetchUsername();
            await sendSetUsername({
                input: username,
                reserved: state === 'RESERVED',
                session_id: usernameSessionId,
                source: 'USER_INPUT'
            });
            updateMeUsername(username);
        });
    };
    const removeUsername = () => usernameMutex.mutex(async () => {
        await sendSetUsername({});
        updateMeUsername(null);
    });
    const checkUsernameAvailability = async (username) => {
        username = Utils_1.stripUsernamePrefix(username);
        assertValidUsername(username);
        const result = await (0, mex_1.executeWMexQuery)({ input: username, session_id: usernameSessionId, source: 'USER_INPUT' }, Types_1.QueryIds.USERNAME_CHECK, 'xwa2_username_check', query, generateMessageTag);
        return {
            available: result?.result === 'SUCCESS',
            suggestions: result?.suggestions ?? []
        };
    };
    const sendSetUsernameKey = async (variables) => {
        const result = await (0, mex_1.executeWMexQuery)(variables, Types_1.QueryIds.USERNAME_KEY_SET, 'xwa2_username_pin_set', query, generateMessageTag);
        if (result?.result !== 'SUCCESS') {
            throw new boom_1.Boom('Failed to set username key', { statusCode: 400, data: result });
        }
    };
    const setUsernameKey = async (key) => {
        if (!Utils_1.isUsernameKey(key)) {
            throw new boom_1.Boom('Invalid username key, expected 4 digits or 6 uppercase letters and digits', { statusCode: 400 });
        }
        await sendSetUsernameKey({ pin: key });
    };
    const removeUsernameKey = async () => {
        await sendSetUsernameKey({});
    };
    const knownUsernames = makeBoundedLRU(5000);
    const learnUsernames = (updates) => {
        const contacts = [];
        for (const update of updates) {
            if (!update.id || update.username === undefined || update.username === '')
                continue;
            const id = WABinary_1.jidNormalizedUser(update.id);
            const username = update.username === null ? null : Utils_1.stripUsernamePrefix(update.username);
            if (!id || shouldIgnoreJid(id) || knownUsernames.get(id) === (username ?? ''))
                continue;
            knownUsernames.set(id, username ?? '');
            contacts.push({ id, username: username ?? undefined });
        }
        if (contacts.length) {
            ev.emit('contacts.update', contacts);
        }
    };
    const getKnownUsername = (jid) => {
        const id = WABinary_1.jidNormalizedUser(jid);
        const { me } = authState.creds;
        if (me?.lid && id === WABinary_1.jidNormalizedUser(me.lid)) {
            return me.username ? Utils_1.stripUsernamePrefix(me.username) : undefined;
        }
        return knownUsernames.get(id) || undefined;
    };
    const fetchUsernames = async (...jids) => {
        const usyncQuery = new WAUSync_1.USyncQuery().withUsernameProtocol();
        for (const jid of jids) {
            usyncQuery.withUser(new WAUSync_1.USyncUser().withId(jid));
        }
        const result = await sock.executeUSyncQuery(usyncQuery);
        const usernames = (result?.list ?? []).map(({ id, username }) => ({
            id,
            username: typeof username === 'string' ? username : null
        }));
        learnUsernames(usernames);
        return usernames;
    };
    const resolveUsername = async (username, { key } = {}) => {
        username = Utils_1.stripUsernamePrefix(username);
        const result = await query({
            tag: 'iq',
            attrs: { to: WABinary_1.S_WHATSAPP_NET, type: 'get', xmlns: 'usync' },
            content: [
                {
                    tag: 'usync',
                    attrs: { context: 'interactive', mode: 'query', sid: generateMessageTag(), last: 'true', index: '0' },
                    content: [
                        { tag: 'query', attrs: {}, content: [{ tag: 'contact', attrs: { addressing_mode: 'lid' } }] },
                        {
                            tag: 'list',
                            attrs: {},
                            content: [
                                {
                                    tag: 'user',
                                    attrs: {},
                                    content: [{ tag: 'contact', attrs: { username, ...(key ? { pin: key } : {}) } }]
                                }
                            ]
                        }
                    ]
                }
            ]
        });
        const list = WABinary_1.getBinaryNodeChildren(WABinary_1.getBinaryNodeChild(WABinary_1.getBinaryNodeChild(result, 'usync'), 'list'), 'user');
        const contact = WABinary_1.getBinaryNodeChild(list[0], 'contact');
        if (list.length !== 1 || !contact) {
            return null;
        }
        WABinary_1.assertNodeErrorFree(contact);
        if (contact.attrs.type === 'out') {
            return null;
        }
        if (!list[0].attrs.jid) {
            return { keyRequired: true };
        }
        const lid = WABinary_1.jidNormalizedUser(list[0].attrs.jid);
        const resolved = contact.attrs.username ? Utils_1.stripUsernamePrefix(contact.attrs.username) : username;
        knownUsernames.set(lid, resolved);
        ev.emit('contacts.upsert', [{ id: lid, username: resolved }]);
        return { lid, username: resolved };
    };
    const fetchBlocklist = async () => {
        const result = await query({
            tag: 'iq',
            attrs: {
                xmlns: 'blocklist',
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'get'
            }
        });
        const listNode = (0, WABinary_1.getBinaryNodeChild)(result, 'list');
        const items = (0, WABinary_1.getBinaryNodeChildren)(listNode, 'item');
        learnUsernames(items.map(({ attrs }) => ({ id: attrs.jid, username: attrs.username })));
        const blocklist = items.map(n => n.attrs.jid);
        ev.emit('blocklist.set', { blocklist: blocklist.filter((jid) => !!jid) });
        return blocklist;
    };
    const updateBlockStatus = async (jid, action) => {
        await query({
            tag: 'iq',
            attrs: {
                xmlns: 'blocklist',
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'set'
            },
            content: [
                {
                    tag: 'item',
                    attrs: {
                        action,
                        jid
                    }
                }
            ]
        });
    };
    const cleanDirtyBits = async (type, fromTimestamp) => {
        logger.info({ fromTimestamp }, 'clean dirty bits ' + type);
        await sendNode({
            tag: 'iq',
            attrs: {
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'urn:xmpp:whatsapp:dirty',
                id: generateMessageTag(),
            },
            content: [
                {
                    tag: 'clean',
                    attrs: {
                        type,
                        ...(fromTimestamp ? { timestamp: fromTimestamp.toString() } : null),
                    }
                }
            ]
        });
    };
    let chatAssignmentMem;
    let chatAssignmentsLoaded = false;
    let chatAssignmentQueue = Promise.resolve();
    const loadChatAssignments = async () => {
        if (chatAssignmentsLoaded) return chatAssignmentMem;
        const result = await authState.keys.get('app-state-sync-version', ['regular']);
        const stored = result?.regular?.chatAssignments;
        chatAssignmentMem = stored
            ? { agents: [...(stored.agents || [])], chats: { ...(stored.chats || {}) }, complete: !!stored.complete }
            : { agents: [], chats: {}, complete: false };
        chatAssignmentsLoaded = true;
        return chatAssignmentMem;
    };
    const persistChatAssignments = async () => {
        try {
            const result = await authState.keys.get('app-state-sync-version', ['regular']);
            const state = result?.regular;
            if (!state) return;
            await authState.keys.set({
                'app-state-sync-version': {
                    regular: {
                        ...state,
                        chatAssignments: {
                            agents: chatAssignmentMem.agents,
                            chats: chatAssignmentMem.chats,
                            complete: chatAssignmentMem.complete
                        }
                    }
                }
            });
        }
        catch (err) {
            logger.warn({ err }, 'failed to persist chat assignments');
        }
    };
    const applyAssignmentMutation = async (mutation) => {
        const dir = await loadChatAssignments();
        const { agents, chats } = await Utils_1.applyAssignments(dir, [mutation], sock.signalRepository.lidMapping, authState.creds.me, 0);
        chatAssignmentMem = { agents, chats, complete: dir.complete };
        await persistChatAssignments();
    };
    const readAssignments = async () => {
        const dir = await loadChatAssignments();
        if (dir.complete) return dir;
        await processingMutex.mutex(async () => {
            if (!chatAssignmentMem.complete) {
                await resyncAppState(['regular'], false);
                await chatAssignmentQueue;
                chatAssignmentMem.complete = true;
                await persistChatAssignments();
            }
        });
        return chatAssignmentMem;
    };
    const requireAssignmentChat = (jid) => {
        const chat = Utils_1.chatJid(jid);
        if (!chat) throw new boom_1.Boom('Invalid chat JID', { statusCode: 400 });
        return chat;
    };
    const getAgents = async () => (await readAssignments()).agents.map(agent => Utils_1.describeAgent(agent, authState.creds.me));
    const getChatAssignment = async (jid) => {
        const chat = requireAssignmentChat(jid);
        const { agents, chats } = await readAssignments();
        const id = await Utils_1.assignedAgent(chats, chat, sock.signalRepository.lidMapping);
        const agent = agents.find(a => a.id === id);
        return agent && Utils_1.describeAgent(agent, authState.creds.me);
    };
    const getAssignedChats = async (agent) => {
        const id = Utils_1.agentIdOf(agent);
        const { agents, chats } = await readAssignments();
        if (!agents.some(a => a.id === id)) return [];
        return Utils_1.assignedChats(chats, id, sock.signalRepository.lidMapping);
    };
    const setChatAssignment = async (jid, agentId) => {
        const chat = requireAssignmentChat(jid);
        const lid = (0, WABinary_1.isPnUser)(chat) ? await sock.signalRepository.lidMapping.getLIDForPN(chat, { useUSync: false }) : null;
        return chatModify({ chatAssignment: { agentId } }, lid || chat);
    };
    const assignChat = async (jid, agent) => setChatAssignment(jid, Utils_1.agentIdOf(agent));
    const unassignChat = (jid) => setChatAssignment(jid, '');
    const statusMuteAliases = async (mutations) => {
        const pns = [];
        const lids = [];
        for (const { index, syncAction } of mutations) {
            if (index?.[0] !== 'userStatusMute' || typeof (syncAction?.value?.userStatusMuteAction?.muted) !== 'boolean')
                continue;
            const jid = (0, Utils_1.normalizeUserJid)(index[1]);
            if (!jid)
                continue;
            if ((0, WABinary_1.isPnUser)(jid))
                pns.push(jid);
            if ((0, WABinary_1.isLidUser)(jid))
                lids.push(jid);
        }
        const aliases = new Map();
        const { lidMapping } = sock.signalRepository;
        try {
            const pairs = await Promise.all([
                pns.length ? lidMapping.getLIDsForPNs(pns, { useUSync: false }) : null,
                lids.length ? lidMapping.getPNsForLIDs(lids) : null
            ]);
            for (const batch of pairs) {
                for (const { pn, lid } of batch ?? []) {
                    aliases.set((0, WABinary_1.jidNormalizedUser)(pn), (0, WABinary_1.jidNormalizedUser)(lid));
                    aliases.set((0, WABinary_1.jidNormalizedUser)(lid), (0, WABinary_1.jidNormalizedUser)(pn));
                }
            }
        }
        catch {
            logger.warn('could not read local status poster aliases');
        }
        return aliases;
    };
    const newAppStateChunkHandler = (isInitialSync) => {
        return {
            onMutation(mutation, aliases) {
                void messageSecretStore.applySyncAction(mutation);
                (0, Utils_1.processSyncAction)(mutation, ev, authState.creds.me, isInitialSync ? { accountSettings: authState.creds.accountSettings } : undefined, logger, aliases);
                const verb = mutation.index?.[0];
                if (verb === 'deviceAgent' || verb === 'agentChatAssignment') {
                    chatAssignmentQueue = chatAssignmentQueue
                        .then(() => applyAssignmentMutation(mutation))
                        .catch(error => logger.warn({ err: error }, 'failed to apply chat assignment mutation'));
                }
            }
        };
    };
    const resyncAppState = ev.createBufferedFunction(async (collections, isInitialSync) => {
        

        

        const initialVersionMap = {};
        const globalMutationMap = {};
        await authState.keys.transaction(async () => {
            var _a;
            const collectionsToHandle = new Set(collections);
            

            const attemptsMap = {};
            

            

            

            while (collectionsToHandle.size) {
                const states = {};
                const nodes = [];
                for (const name of collectionsToHandle) {
                    const result = await authState.keys.get('app-state-sync-version', [name]);
                    let state = result[name];
                    if (state) {
                        if (typeof initialVersionMap[name] === 'undefined') {
                            initialVersionMap[name] = state.version;
                        }
                    }
                    else {
                        state = (0, Utils_1.newLTHashState)();
                    }
                    states[name] = state;
                    logger.info(`resyncing ${name} from v${state.version}`);
                    nodes.push({
                        tag: 'collection',
                        attrs: {
                            name,
                            version: state.version.toString(),
                            

                            'return_snapshot': (!state.version).toString()
                        }
                    });
                }
                const result = await query({
                    tag: 'iq',
                    attrs: {
                        to: WABinary_1.S_WHATSAPP_NET,
                        xmlns: 'w:sync:app:state',
                        type: 'set'
                    },
                    content: [
                        {
                            tag: 'sync',
                            attrs: {},
                            content: nodes
                        }
                    ]
                });
                

                const decoded = await (0, Utils_1.extractSyncdPatches)(result, config === null || config === void 0 ? void 0 : config.options);
                for (const key in decoded) {
                    const name = key;
                    const { patches, hasMorePatches, snapshot } = decoded[name];
                    try {
                        if (snapshot) {
                            const { state: newState, mutationMap } = await (0, Utils_1.decodeSyncdSnapshot)(name, snapshot, getAppStateSyncKey, initialVersionMap[name], appStateMacVerification.snapshot);
                            states[name] = newState;
                            Object.assign(globalMutationMap, mutationMap);
                            logger.info(`restored state of ${name} from snapshot to v${newState.version} with mutations`);
                            await authState.keys.set({ 'app-state-sync-version': {
                                    [name]: newState
                                } });
                        }
                        

                        if (patches.length) {
                            const { state: newState, mutationMap } = await (0, Utils_1.decodePatches)(name, patches, states[name], getAppStateSyncKey, config.options, initialVersionMap[name], logger, appStateMacVerification.patch);
                            await authState.keys.set({ 'app-state-sync-version': {
                                    [name]: newState
                                } });
                            logger.info(`synced ${name} to v${newState.version}`);
                            initialVersionMap[name] = newState.version;
                            Object.assign(globalMutationMap, mutationMap);
                        }
                        if (hasMorePatches) {
                            logger.info(`${name} has more patches...`);
                        }
                        else { 
                            collectionsToHandle.delete(name);
                        }
                    }
                    catch (error) {
                        

                        

                        const isIrrecoverableError = attemptsMap[name] >= MAX_SYNC_ATTEMPTS ||
                            ((_a = error.output) === null || _a === void 0 ? void 0 : _a.statusCode) === 404 ||
                            error.name === 'TypeError';
                        logger.info({ name, error: error.stack }, `failed to sync state from version${isIrrecoverableError ? '' : ', removing and trying from scratch'}`);
                        await authState.keys.set({ 'app-state-sync-version': {
                                [name]: null
                            } });
                        

                        attemptsMap[name] = (attemptsMap[name] || 0) + 1;
                        if (isIrrecoverableError) {
                            

                            collectionsToHandle.delete(name);
                        }
                    }
                }
            }
        }, (authState.creds.me && authState.creds.me.id) || 'resync-app-state');
        const { onMutation } = newAppStateChunkHandler(isInitialSync);
        const mutationList = Object.values(globalMutationMap);
        let aliases;
        for (const mutation of mutationList) {
            if (!aliases && mutation.index?.[0] === 'userStatusMute')
                aliases = await statusMuteAliases(mutationList);
            onMutation(mutation, aliases);
        }
    });
     
    const profilePictureUrl = async (jid, type = 'preview', timeoutMs) => {
        var _a;
        jid = (0, WABinary_1.jidNormalizedUser)(jid);
        const result = await query({
            tag: 'iq',
            attrs: {
                target: jid,
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'get',
                xmlns: 'w:profile:picture'
            },
            content: [
                { tag: 'picture', attrs: { type, query: 'url' } }
            ]
        }, timeoutMs);
        const child = (0, WABinary_1.getBinaryNodeChild)(result, 'picture');
        return (_a = child === null || child === void 0 ? void 0 : child.attrs) === null || _a === void 0 ? void 0 : _a.url;
    };
    const sendPresenceUpdate = async (type, toJid) => {
        const me = authState.creds.me;
        if (type === 'available' || type === 'unavailable') {
            if (!me.name) {
                logger.warn('no name present, ignoring presence update request...');
                return;
            }
            ev.emit('connection.update', { isOnline: type === 'available' });
            await sendNode({
                tag: 'presence',
                attrs: {
                    name: me.name,
                    type
                }
            });
        }
        else {
            const { server } = (0, WABinary_1.jidDecode)(toJid);
            const isLid = server === 'lid';
            await sendNode({
                tag: 'chatstate',
                attrs: {
                    from: isLid ? me.lid : me.id,
                    to: toJid,
                },
                content: [
                    {
                        tag: type === 'recording' ? 'composing' : type,
                        attrs: type === 'recording' ? { media: 'audio' } : {}
                    }
                ]
            });
        }
    };
     
    const presenceSubscribe = (toJid, tcToken) => (sendNode({
        tag: 'presence',
        attrs: {
            to: toJid,
            id: generateMessageTag(),
            type: 'subscribe'
        },
        content: tcToken ?
            [
                {
                    tag: 'tctoken',
                    attrs: {},
                    content: tcToken
                }
            ] :
            undefined
    }));
    const handlePresenceUpdate = ({ tag, attrs, content }) => {
        var _a;
        let presence;
        const jid = attrs.from;
        const participant = attrs.participant || attrs.from;
        if (shouldIgnoreJid(jid) && jid !== '@s.whatsapp.net') {
            return;
        }
        if (tag === 'presence') {
            presence = {
                lastKnownPresence: attrs.type === 'unavailable' ? 'unavailable' : 'available',
                lastSeen: attrs.last && attrs.last !== 'deny' ? +attrs.last : undefined
            };
        }
        else if (Array.isArray(content)) {
            const [firstChild] = content;
            let type = firstChild.tag;
            if (type === 'paused') {
                type = 'available';
            }
            if (((_a = firstChild.attrs) === null || _a === void 0 ? void 0 : _a.media) === 'audio') {
                type = 'recording';
            }
            presence = { lastKnownPresence: type };
        }
        else {
            logger.error({ tag, attrs, content }, 'recv invalid presence node');
        }
        if (presence) {
            ev.emit('presence.update', { id: jid, presences: {
                    [participant]: presence
                } });
        }
    };
    const appPatch = async (patchCreate) => {
        const name = patchCreate.type;
        const myAppStateKeyId = authState.creds.myAppStateKeyId;
        if (!myAppStateKeyId) {
            throw new boom_1.Boom('App state key not present!', { statusCode: 400 });
        }
        let initial;
        let encodeResult;
        await processingMutex.mutex(async () => {
            await authState.keys.transaction(async () => {
                logger.debug({ patch: patchCreate }, 'applying app patch');
                await resyncAppState([name], false);
                const { [name]: currentSyncVersion } = await authState.keys.get('app-state-sync-version', [name]);
                initial = currentSyncVersion || (0, Utils_1.newLTHashState)();
                encodeResult = await (0, Utils_1.encodeSyncdPatch)(patchCreate, myAppStateKeyId, initial, getAppStateSyncKey);
                const { patch, state } = encodeResult;
                const node = {
                    tag: 'iq',
                    attrs: {
                        to: WABinary_1.S_WHATSAPP_NET,
                        type: 'set',
                        xmlns: 'w:sync:app:state'
                    },
                    content: [
                        {
                            tag: 'sync',
                            attrs: {},
                            content: [
                                {
                                    tag: 'collection',
                                    attrs: {
                                        name,
                                        version: (state.version - 1).toString(),
                                        'return_snapshot': 'false'
                                    },
                                    content: [
                                        {
                                            tag: 'patch',
                                            attrs: {},
                                            content: WAProto_1.proto.SyncdPatch.encode(patch).finish()
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                };
                await query(node);
                await authState.keys.set({ 'app-state-sync-version': {
                        [name]: state
                    } });
            }, (authState.creds.me && authState.creds.me.id) || 'app-patch');
        });
        if (config.emitOwnEvents) {
            const { onMutation } = newAppStateChunkHandler(false);
            const { mutationMap } = await (0, Utils_1.decodePatches)(name, [{ ...encodeResult.patch, version: { version: encodeResult.state.version }, }], initial, getAppStateSyncKey, config.options, undefined, logger);
            for (const key in mutationMap) {
                onMutation(mutationMap[key], patchCreate.syncAction?.userStatusMuteAction ? await statusMuteAliases([{ index: patchCreate.index, syncAction: { value: patchCreate.syncAction } }]) : undefined);
            }
        }
    };
     
    const fetchProps = async () => {
        var _a, _b;
        const resultNode = await query({
            tag: 'iq',
            attrs: {
                to: WABinary_1.S_WHATSAPP_NET,
                xmlns: 'w',
                type: 'get',
            },
            content: [
                {
                    tag: 'props',
                    attrs: {
                        protocol: '2',
                        hash: ((_a = authState === null || authState === void 0 ? void 0 : authState.creds) === null || _a === void 0 ? void 0 : _a.lastPropHash) || ''
                    }
                }
            ]
        });
        const propsNode = (0, WABinary_1.getBinaryNodeChild)(resultNode, 'props');
        let props = {};
        if (propsNode) {
            authState.creds.lastPropHash = (_b = propsNode === null || propsNode === void 0 ? void 0 : propsNode.attrs) === null || _b === void 0 ? void 0 : _b.hash;
            ev.emit('creds.update', authState.creds);
            props = (0, WABinary_1.reduceBinaryNodeToDictionary)(propsNode, 'prop');
        }
        logger.debug('fetched props');
        return props;
    };
     
    const chatModify = (mod, jid) => {
        const patch = (0, Utils_1.chatModificationToAppPatch)(mod, jid);
        return appPatch(patch);
    };
     
    const updateStatusAudience = (setting) => chatModify({ statusAudience: setting }, '');
    const updateStatusMute = (jid, muted) => chatModify({ statusMute: muted }, jid);
    const archiveChat = (jid, archive, lastMessages) => {
        return chatModify({ archive, lastMessages }, jid);
    };
    const clearChat = (jid, lastMessages, options) => {
        return chatModify({ clear: true, lastMessages, deleteStarred: options?.deleteStarred }, jid);
    };
    const deleteMessageForMe = (jid, key, timestamp, deleteMedia = false) => {
        return chatModify({ deleteForMe: { deleteMedia, key, timestamp } }, jid);
    };
    const deleteChat = (jid, lastMessages) => {
        return chatModify({ delete: true, lastMessages }, jid);
    };
    const pinChat = (jid, pin) => {
        return chatModify({ pin }, jid);
    };
    const muteChat = (jid, mute) => {
        return chatModify({ mute }, jid);
    };
    const markChatRead = (jid, markRead, lastMessages) => {
        return chatModify({ markRead, lastMessages }, jid);
    };
    const star = (jid, messages, star) => {
        return chatModify({
            star: {
                messages,
                star
            }
        }, jid);
    };
     
    const addChatLabel = (jid, labelId) => {
        return chatModify({
            addChatLabel: {
                labelId
            }
        }, jid);
    };
     
    const removeChatLabel = (jid, labelId) => {
        return chatModify({
            removeChatLabel: {
                labelId
            }
        }, jid);
    };
     
    const addMessageLabel = (jid, messageId, labelId) => {
        return chatModify({
            addMessageLabel: {
                messageId,
                labelId
            }
        }, jid);
    };
     
    const removeMessageLabel = (jid, messageId, labelId) => {
        return chatModify({
            removeMessageLabel: {
                messageId,
                labelId
            }
        }, jid);
    };
     
    const addOrEditContact = (jid, contact) => {
        return chatModify({
            contact
        }, jid);
    };
     
    const removeContact = (jid) => {
        return chatModify({
            contact: null
        }, jid);
    };
     
    const addLabel = (jid, labels) => {
        return chatModify({
            addLabel: {
                ...labels
            }
        }, jid);
    };
     
    const addOrEditQuickReply = (quickReply) => {
        return chatModify({
            quickReply
        }, '');
    };
     
    const removeQuickReply = (timestamp) => {
        return chatModify({
            quickReply: { timestamp, deleted: true }
        }, '');
    };
     
    const updateDisableLinkPreviewsPrivacy = (isPreviewsDisabled) => {
        return chatModify({
            disableLinkPreviews: { isPreviewsDisabled }
        }, '');
    };
     
    const getBotListV2 = async () => {
        const resp = await query({
            tag: 'iq',
            attrs: {
                xmlns: 'bot',
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'get'
            },
            content: [
                {
                    tag: 'bot',
                    attrs: { v: '2' }
                }
            ]
        });
        const botNode = WABinary_1.getBinaryNodeChild(resp, 'bot');
        const botList = [];
        for (const section of WABinary_1.getBinaryNodeChildren(botNode, 'section')) {
            if (section.attrs.type === 'all') {
                for (const bot of WABinary_1.getBinaryNodeChildren(section, 'bot')) {
                    botList.push({
                        jid: bot.attrs.jid,
                        personaId: bot.attrs['persona_id']
                    });
                }
            }
        }
        return botList;
    };
     
    const fetchDisappearingDuration = async (...jids) => {
        const usyncQuery = new WAUSync_1.USyncQuery().withDisappearingModeProtocol();
        for (const jid of jids) {
            usyncQuery.withUser(new WAUSync_1.USyncUser().withId(jid));
        }
        const result = await sock.executeUSyncQuery(usyncQuery);
        if (result) {
            return result.list;
        }
    };
     
    const createCallLink = async (type, event, timeoutMs) => {
        const result = await query({
            tag: 'call',
            attrs: {
                id: generateMessageTag(),
                to: '@call'
            },
            content: [
                {
                    tag: 'link_create',
                    attrs: { media: type },
                    content: event ? [{ tag: 'event', attrs: { start_time: String(event.startTime) } }] : undefined
                }
            ]
        }, timeoutMs);
        const child = WABinary_1.getBinaryNodeChild(result, 'link_create');
        return child === null || child === void 0 ? void 0 : child.attrs.token;
    };
     
    const executeInitQueries = async () => {
        await Promise.all([
            fetchProps(),
            fetchBlocklist(),
            fetchPrivacySettings(),
        ]);
    };
    const upsertMessage = ev.createBufferedFunction(async (msg, type) => {
        var _a, _b, _c;
        if (await isBlockedNonAdminMessage(msg)) {
            logger.debug({ key: msg.key }, 'dropped non-admin message in admin-only group');
            return;
        }
        ev.emit('messages.upsert', { messages: [msg], type });
        if (!!msg.pushName) {
            let jid = msg.key.fromMe ? authState.creds.me.id : (msg.key.participant || msg.key.remoteJid);
            jid = (0, WABinary_1.jidNormalizedUser)(jid);
            if (!msg.key.fromMe) {
                ev.emit('contacts.update', [{ id: jid, notify: msg.pushName, verifiedName: msg.verifiedBizName }]);
            }
            

            if (msg.key.fromMe && msg.pushName && ((_a = authState.creds.me) === null || _a === void 0 ? void 0 : _a.name) !== msg.pushName) {
                ev.emit('creds.update', { me: { ...authState.creds.me, name: msg.pushName } });
            }
        }
        const historyMsg = (0, Utils_1.getHistoryMsg)(msg.message);
        const shouldProcessHistoryMsg = historyMsg ?
            (shouldSyncHistoryMessage(historyMsg) &&
                Defaults_1.PROCESSABLE_HISTORY_TYPES.includes(historyMsg.syncType)) :
            false;
        if (historyMsg && !authState.creds.myAppStateKeyId) {
            logger.warn('skipping app state sync, as myAppStateKeyId is not set');
            pendingAppStateSync = true;
        }
        await Promise.all([
            (async () => {
                if (historyMsg &&
                    authState.creds.myAppStateKeyId) {
                    pendingAppStateSync = false;
                    await doAppStateSync();
                }
            })(),
            (async () => {
                const claim = msg.message
                    ? await Utils_1.claimInboundMessage(msg, processedMessageCache, authState.creds.me?.id, logger)
                    : { duplicate: false };
                if (claim.duplicate) return;
                try {
                    await (0, process_message_1.default)(msg, {
                shouldProcessHistoryMsg,
                ev,
                creds: authState.creds,
                keyStore: authState.keys,
                signalRepository: sock.signalRepository,
                logger,
                options: config.options,
                getMessage: config.getMessage,
                messageSecretStore,
                processedMessageCache,
                isBlockedNonAdminMessage,
                enqueueHistoryChunk,
                    });
                } catch (error) {
                    if (claim.key) {
                        try { await processedMessageCache.del(claim.key); }
                        catch { logger.warn({ err: error }, 'upsertMessage: failed to release the M8 claim after error'); }
                    }
                    throw error;
                }
            })()
        ]);
        if (((_c = (_b = msg.message) === null || _b === void 0 ? void 0 : _b.protocolMessage) === null || _c === void 0 ? void 0 : _c.appStateSyncKeyShare) &&
            pendingAppStateSync) {
            await doAppStateSync();
            pendingAppStateSync = false;
        }
        async function doAppStateSync() {
            if (!authState.creds.accountSyncCounter) {
                logger.info('doing initial app state sync');
                await resyncAppState(Types_1.ALL_WA_PATCH_NAMES, true);
                const accountSyncCounter = (authState.creds.accountSyncCounter || 0) + 1;
                ev.emit('creds.update', { accountSyncCounter });
                if (needToFlushWithAppStateSync) {
                    logger.debug('flushing with app state sync');
                    ev.flush();
                }
            }
        }
    });
    ws.on('CB:presence', handlePresenceUpdate);
    ws.on('CB:chatstate', handlePresenceUpdate);
    ws.on('CB:ib,,dirty', async (node) => {
        const { attrs } = (0, WABinary_1.getBinaryNodeChild)(node, 'dirty');
        const type = attrs.type;
        switch (type) {
            case 'account_sync':
                if (attrs.timestamp) {
                    let { lastAccountSyncTimestamp } = authState.creds;
                    if (lastAccountSyncTimestamp) {
                        await cleanDirtyBits('account_sync', lastAccountSyncTimestamp);
                    }
                    lastAccountSyncTimestamp = +attrs.timestamp;
                    ev.emit('creds.update', { lastAccountSyncTimestamp });
                }
                break;
            case 'groups':
                

                break;
            default:
                logger.info({ node }, 'received unknown sync');
                break;
        }
    });
    ev.on('connection.update', ({ connection, receivedPendingNotifications }) => {
        var _a;
        if (connection === 'close') {
            messageSecretStore.close();
        }
        if (connection === 'open') {
            if (fireInitQueries) {
                executeInitQueries()
                    .catch(error => onUnexpectedError(error, 'init queries'));
            }
            sendPresenceUpdate(markOnlineOnConnect ? 'available' : 'unavailable')
                .catch(error => onUnexpectedError(error, 'presence update requests'));
        }
        if (receivedPendingNotifications) {
            

            

            

            if (!((_a = authState.creds) === null || _a === void 0 ? void 0 : _a.myAppStateKeyId) && !config.mobile) {
                ev.buffer();
                needToFlushWithAppStateSync = true;
            }
        }
    });
    

    const checkAccountHealth = async (jid) => {
        const number = String(jid).split('@')[0].split(':')[0];
        const info = {
            jid,
            exists: false,
            isBusiness: false,
            verifiedName: null,
            about: null,
            hasProfilePhoto: false,
            self: null,
            notes: []
        };
        const [onWa] = await sock.onWhatsApp(number).catch(() => []);
        info.exists = !!onWa?.exists;
        if (onWa?.jid) {
            info.jid = onWa.jid;
        }
        if (!info.exists) {
            info.notes.push('Number not registered on WhatsApp');
            return info;
        }
        const biz = await getBusinessProfile(info.jid).catch(() => null);
        if (biz && Object.keys(biz).length) {
            info.isBusiness = true;
            info.verifiedName = biz.verifiedName || biz.business_name || biz.description || null;
        }
        const status = await fetchStatus(info.jid).catch(() => null);
        const entry = Array.isArray(status) ? status[0] : status;
        info.about = entry?.status?.status ?? entry?.status ?? null;
        const pic = await profilePictureUrl(info.jid, 'image').catch(() => null);
        info.hasProfilePhoto = !!pic;
        const cap = await sock.fetchNewChatMessageCap().catch(() => null);
        if (cap) {
            info.self = { capped: cap.capped, warned: cap.warned, unlimited: cap.unlimited, remaining: cap.remaining };
            if (cap.capped) {
                info.notes.push('Your account is capped for new chats, ease off');
            }
            else if (cap.warned) {
                info.notes.push('Your account has been warned about new chats');
            }
            else {
                info.notes.push('Your account is healthy for new chats');
            }
        }
        return info;
    };
    return {
        ...sock,
        messageSecretStore,
        processedMessageCache,
        checkAccountHealth,
        processingMutex,
        fetchPrivacySettings,
        upsertMessage,
        appPatch,
        sendPresenceUpdate,
        presenceSubscribe,
        profilePictureUrl,
        onWhatsApp,
        fetchBlocklist,
        fetchStatus,
        updateProfilePicture,
        removeProfilePicture,
        updateProfileStatus,
        updateProfileName,
        getUsername,
        setUsername,
        removeUsername,
        checkUsernameAvailability,
        setUsernameKey,
        removeUsernameKey,
        resolveUsername,
        fetchUsernames,
        learnUsernames,
        getKnownUsername,
        applySyncedOwnUsername,
        updateBlockStatus,
        updateLastSeenPrivacy,
        updateOnlinePrivacy,
        updateProfilePicturePrivacy,
        updateStatusPrivacy,
        updateStatusAudience,
        updateStatusMute,
        archiveChat,
        clearChat,
        deleteMessageForMe,
        deleteChat,
        pinChat,
        muteChat,
        markChatRead,
        getAgents,
        getChatAssignment,
        getAssignedChats,
        assignChat,
        unassignChat,
        updateReadReceiptsPrivacy,
        updateGroupsAddPrivacy,
        updateDefaultDisappearingMode,
        getBusinessProfile,
        resyncAppState,
        chatModify,
        cleanDirtyBits,
        addChatLabel,
        removeChatLabel,
        addMessageLabel,
        checkWhatsApp,
        reqPairing,
        removeMessageLabel,
        star,
        addOrEditContact,
        removeContact,
        addLabel,
        addOrEditQuickReply,
        removeQuickReply,
        updateMessagesPrivacy,
        updateCallPrivacy,
        updateDisableLinkPreviewsPrivacy,
        getBotListV2,
        fetchDisappearingDuration,
        createCallLink
    };
};
exports.makeChatsSocket = makeChatsSocket;
