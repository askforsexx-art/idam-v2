"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeSocket = void 0;
const boom_1 = require("@hapi/boom");
const crypto_1 = require("crypto");
const url_1 = require("url");
const util_1 = require("util");
const WAProto_1 = require("../../WAProto");
const Defaults_1 = require("../Defaults");
const Types_1 = require("../Types");
const Utils_1 = require("../Utils");
const WABinary_1 = require("../WABinary");
const Client_1 = require("./Client");
const mex_1 = require("./mex");
const banner_1 = require("../Utils/banner");
const wa_version_1 = require("../Utils/wa-version");
const Newsletter_idam_1 = require("../Types/Newsletter.idam");
  
const makeSocket = (config) => {
    var _a, _b;
    const { waWebSocketUrl, connectTimeoutMs, logger, keepAliveIntervalMs, browser, auth: authState, printQRInTerminal, defaultQueryTimeoutMs, transactionOpts, qrTimeout, makeSignalRepository, } = config;
    const url = typeof waWebSocketUrl === 'string' ? new url_1.URL(waWebSocketUrl) : waWebSocketUrl;
    if (config.mobile || url.protocol === 'tcp:') {
        throw new boom_1.Boom('Mobile API is not supported anymore', { 
            statusCode: Types_1.DisconnectReason.loggedOut 
        });
    }
    if (url.protocol === 'wss' && ((_a = authState === null || authState === void 0 ? void 0 : authState.creds) === null || _a === void 0 ? void 0 : _a.routingInfo)) {
        url.searchParams.append('ED', authState.creds.routingInfo.toString('base64url'));
    }
    const waWebVersionPromise = config.syncWaWebVersion
        ? (0, wa_version_1.resolveWaWebVersion)({
            logger,
            options: config.options,
            timeoutMs: connectTimeoutMs,
            minimum: config.version
        }).then(liveVersion => {
            (0, banner_1.printWaVersionNotice)({
                version: liveVersion || config.version,
                source: liveVersion ? 'live' : 'bundled'
            });
            return liveVersion;
        }).catch(() => undefined)
        : undefined;
    if (!config.syncWaWebVersion) {
        (0, banner_1.printWaVersionNotice)({ version: config.version, source: 'pinned' });
    }
    const ws = new Client_1.WebSocketClient(url, config);
    ws.connect();
    const ev = (0, Utils_1.makeEventBuffer)(logger);
     
    const ephemeralKeyPair = Utils_1.Curve.generateKeyPair();
     
    const noise = (0, Utils_1.makeNoiseHandler)({
        keyPair: ephemeralKeyPair,
        NOISE_HEADER: Defaults_1.NOISE_WA_HEADER,
        logger,
        routingInfo: (_b = authState === null || authState === void 0 ? void 0 : authState.creds) === null || _b === void 0 ? void 0 : _b.routingInfo
    });
    const { creds } = authState;
    

    const keys = (0, Utils_1.addTransactionCapability)(authState.keys, logger, transactionOpts);
    const signalRepository = makeSignalRepository({ creds, keys }, logger, (pairs) => {
        for (const pair of pairs) {
            ev.emit('lid-mapping.update', pair);
        }
    }, { migrateSessionsToLid: config.lidSessionMigration !== false });
    let lastDateRecv;
    let epoch = 1;
    let keepAliveReq;
    let qrTimer;
    let closed = false;
    const socketEndHandlers = [];
    const uqTagId = (0, Utils_1.generateMdTagPrefix)();
    const generateMessageTag = () => `${uqTagId}${epoch++}`;
     
    const sendRawMessage = (data) => {
        if (!ws.isOpen) {
            return Promise.reject(new boom_1.Boom('Connection Closed', { statusCode: Types_1.DisconnectReason.connectionClosed }));
        }
        let bytes;
        try {
            bytes = noise.encodeFrame(data);
        }
        catch (err) {
            return Promise.reject(err);
        }
        const origin = new Error();
        return new Promise((resolve, reject) => {
            let settled = false;
            let timer;
            const finish = (err) => {
                if (settled) {
                    return;
                }
                settled = true;
                if (timer !== undefined) {
                    clearTimeout(timer);
                }
                if (err) {
                    reject(err);
                }
                else {
                    resolve();
                }
            };
            if (connectTimeoutMs) {
                timer = setTimeout(() => {
                    finish(new boom_1.Boom('Timed Out', {
                        statusCode: Types_1.DisconnectReason.timedOut,
                        data: {
                            stack: origin.stack
                        }
                    }));
                }, connectTimeoutMs);
            }
            try {
                ws.send(bytes, finish);
            }
            catch (err) {
                finish(err);
            }
        });
    };
    const sendNode = (frame) => {
        if (logger.level === 'trace') {
            logger.trace({ xml: (0, WABinary_1.binaryNodeToString)(frame), msg: 'xml send' });
        }
        const buff = (0, WABinary_1.encodeBinaryNode)(frame);
        return sendRawMessage(buff);
    };
     
    const onUnexpectedError = (err, msg) => {
        logger.error({ err }, `unexpected error in '${msg}'`);
        const message = (err && ((err.stack || err.message) || String(err))).toLowerCase();
        

        if (message.includes('bad mac') || (message.includes('mac') && message.includes('invalid'))) {
            try {
                uploadPreKeysToServerIfRequired(true)
                    .catch(e => logger.warn({ e }, 'failed to re-upload prekeys after bad mac'));
            }
            catch (_e) {
                
            }
        }
        

        if (message.includes('429') || message.includes('rate limit')) {
            const wait = Math.min(30000, (config.backoffDelayMs || 5000));
            logger.info({ wait }, 'backing off due to rate limit');
            setTimeout(() => {
                
            }, wait);
        }
    };
     
    const awaitNextMessage = async (sendMsg) => {
        if (!ws.isOpen) {
            throw new boom_1.Boom('Connection Closed', {
                statusCode: Types_1.DisconnectReason.connectionClosed
            });
        }
        let onOpen;
        let onClose;
        const result = (0, Utils_1.promiseTimeout)(connectTimeoutMs, (resolve, reject) => {
            onOpen = resolve;
            onClose = mapWebSocketError(reject);
            ws.on('frame', onOpen);
            ws.on('close', onClose);
            ws.on('error', onClose);
        })
            .finally(() => {
            ws.off('frame', onOpen);
            ws.off('close', onClose);
            ws.off('error', onClose);
        });
        if (sendMsg) {
            sendRawMessage(sendMsg).catch(onClose);
        }
        return result;
    };
     
    const waitForMessage = async (msgId, timeoutMs = defaultQueryTimeoutMs) => {
        let onRecv;
        let onErr;
        try {
            const result = await (0, Utils_1.promiseTimeout)(timeoutMs, (resolve, reject) => {
                onRecv = resolve;
                onErr = err => {
                    reject(err || new boom_1.Boom('Connection Closed', { statusCode: Types_1.DisconnectReason.connectionClosed }));
                };
                ws.on(`TAG:${msgId}`, onRecv);
                ws.on('close', onErr); 

                ws.off('error', onErr);
            });
            return result;
        }
        finally {
            ws.off(`TAG:${msgId}`, onRecv);
            ws.off('close', onErr); 

            ws.off('error', onErr);
        }
    };
     
    const query = async (node, timeoutMs) => {
        if (!node.attrs.id) {
            node.attrs.id = generateMessageTag();
        }
        const msgId = node.attrs.id;
        const [result] = await Promise.all([
            waitForMessage(msgId, timeoutMs),
            sendNode(node)
        ]);
        if ('tag' in result) {
            (0, WABinary_1.assertNodeErrorFree)(result);
        }
        return result;
    };
     
    const validateConnection = async () => {
        let helloMsg = {
            clientHello: { ephemeral: ephemeralKeyPair.public }
        };
        helloMsg = WAProto_1.proto.HandshakeMessage.fromObject(helloMsg);
        logger.info({ browser, helloMsg }, 'connected to WA');
        const init = WAProto_1.proto.HandshakeMessage.encode(helloMsg).finish();
        const result = await awaitNextMessage(init);
        const handshake = WAProto_1.proto.HandshakeMessage.decode(result);
        logger.trace({ handshake }, 'handshake recv from WA');
        const keyEnc = await noise.processHandshake(handshake, creds.noiseKey);
        if (config.syncWaWebVersion) {
            const liveVersion = await waWebVersionPromise;
            if (liveVersion && liveVersion.join('.') !== config.version?.join('.')) {
                logger.info({ version: liveVersion, previousVersion: config.version }, 'synced to the live WA Web version');
                config.version = liveVersion;
            }
        }
        let node;
        if (!creds.me) {
            node = (0, Utils_1.generateRegistrationNode)(creds, config);
            logger.info({ node }, 'not logged in, attempting registration...');
        }
        else {
            node = (0, Utils_1.generateLoginNode)(creds.me.id, config);
            logger.info({ node }, 'logging in...');
        }
        const payloadEnc = noise.encrypt(WAProto_1.proto.ClientPayload.encode(node).finish());
        await sendRawMessage(WAProto_1.proto.HandshakeMessage.encode({
            clientFinish: {
                static: keyEnc,
                payload: payloadEnc,
            },
        }).finish());
        noise.finishInit();
        startKeepAliveRequest();
    };
    const getAvailablePreKeysOnServer = async () => {
        const result = await query({
            tag: 'iq',
            attrs: {
                id: generateMessageTag(),
                xmlns: 'encrypt',
                type: 'get',
                to: WABinary_1.S_WHATSAPP_NET
            },
            content: [
                { tag: 'count', attrs: {} }
            ]
        });
        const countChild = (0, WABinary_1.getBinaryNodeChild)(result, 'count');
        return +countChild.attrs.value;
    };
     
    const uploadPreKeys = async (count = Defaults_1.INITIAL_PREKEY_COUNT) => {
        await keys.transaction(async () => {
            logger.info({ count }, 'uploading pre-keys');
            const { update, node } = await (0, Utils_1.getNextPreKeysNode)({ creds, keys }, count);
            await query(node);
            ev.emit('creds.update', update);
            logger.info({ count }, 'uploaded pre-keys');
        }, (authState.creds.me && authState.creds.me.id) || 'upload-pre-keys');
    };
    const uploadPreKeysToServerIfRequired = async () => {
        const preKeyCount = await getAvailablePreKeysOnServer();
        logger.info(`${preKeyCount} pre-keys found on server`);
        if (preKeyCount <= Defaults_1.MIN_PREKEY_COUNT) {
            await uploadPreKeys();
        }
    };
    const onMessageReceived = (data) => {
        noise.decodeFrame(data, frame => {
            var _a;
            

            lastDateRecv = new Date();
            let anyTriggered = false;
            anyTriggered = ws.emit('frame', frame);
            

            if (!(frame instanceof Uint8Array)) {
                const msgId = frame.attrs.id;
                if (logger.level === 'trace') {
                    logger.trace({ xml: (0, WABinary_1.binaryNodeToString)(frame), msg: 'recv xml' });
                }
                 
                anyTriggered = ws.emit(`${Defaults_1.DEF_TAG_PREFIX}${msgId}`, frame) || anyTriggered;
                 
                const l0 = frame.tag;
                const l1 = frame.attrs || {};
                const l2 = Array.isArray(frame.content) ? (_a = frame.content[0]) === null || _a === void 0 ? void 0 : _a.tag : '';
                for (const key of Object.keys(l1)) {
                    anyTriggered = ws.emit(`${Defaults_1.DEF_CALLBACK_PREFIX}${l0},${key}:${l1[key]},${l2}`, frame) || anyTriggered;
                    anyTriggered = ws.emit(`${Defaults_1.DEF_CALLBACK_PREFIX}${l0},${key}:${l1[key]}`, frame) || anyTriggered;
                    anyTriggered = ws.emit(`${Defaults_1.DEF_CALLBACK_PREFIX}${l0},${key}`, frame) || anyTriggered;
                }
                anyTriggered = ws.emit(`${Defaults_1.DEF_CALLBACK_PREFIX}${l0},,${l2}`, frame) || anyTriggered;
                anyTriggered = ws.emit(`${Defaults_1.DEF_CALLBACK_PREFIX}${l0}`, frame) || anyTriggered;
                if (!anyTriggered && logger.level === 'debug') {
                    logger.debug({ unhandled: true, msgId, fromMe: false, frame }, 'communication recv');
                }
            }
        });
    };
    const end = (error) => {
        if (closed) {
            logger.trace({ trace: error === null || error === void 0 ? void 0 : error.stack }, 'connection already closed');
            return;
        }
        closed = true;
        logger.info({ trace: error === null || error === void 0 ? void 0 : error.stack }, error ? 'connection errored' : 'connection closed');
        for (const handler of socketEndHandlers) {
            try {
                const r = handler(error);
                if (r && typeof r.catch === 'function') r.catch((err) => logger.warn({ err }, 'socket end handler failed'));
            }
            catch (err) {
                logger.warn({ err }, 'socket end handler failed');
            }
        }
        clearInterval(keepAliveReq);
        clearTimeout(qrTimer);
        ws.removeAllListeners('close');
        ws.removeAllListeners('error');
        ws.removeAllListeners('open');
        ws.removeAllListeners('message');
        if (!ws.isClosed && !ws.isClosing) {
            try {
                ws.close();
            }
            catch (_a) { }
        }
        ev.emit('connection.update', {
            connection: 'close',
            lastDisconnect: {
                error,
                date: new Date()
            }
        });
        ev.removeAllListeners('connection.update');
    };
    const waitForSocketOpen = async () => {
        if (ws.isOpen) {
            return;
        }
        if (ws.isClosed || ws.isClosing) {
            throw new boom_1.Boom('Connection Closed', { statusCode: Types_1.DisconnectReason.connectionClosed });
        }
        let onOpen;
        let onClose;
        await new Promise((resolve, reject) => {
            onOpen = () => resolve(undefined);
            onClose = mapWebSocketError(reject);
            ws.on('open', onOpen);
            ws.on('close', onClose);
            ws.on('error', onClose);
        })
            .finally(() => {
            ws.off('open', onOpen);
            ws.off('close', onClose);
            ws.off('error', onClose);
        });
    };
    const startKeepAliveRequest = () => (keepAliveReq = setInterval(() => {
        if (!lastDateRecv) {
            lastDateRecv = new Date();
        }
        const diff = Date.now() - lastDateRecv.getTime();
         
        if (diff > keepAliveIntervalMs + 30000) {
            end(new boom_1.Boom('Connection was lost', { statusCode: Types_1.DisconnectReason.connectionLost }));
        }
        else if (ws.isOpen) {
            

            query({
                tag: 'iq',
                attrs: {
                    id: generateMessageTag(),
                    to: WABinary_1.S_WHATSAPP_NET,
                    type: 'get',
                    xmlns: 'w:p',
                },
                content: [{ tag: 'ping', attrs: {} }]
            })
                .then(() => {
                lastDateRecv = new Date();
            })
                .catch(err => {
                logger.error({ trace: err.stack }, 'error in sending keep alive');
            });
        }
        else {
            logger.warn('keep alive called when WS not open');
        }
    }, keepAliveIntervalMs));
     
    const sendPassiveIq = (tag) => (query({
        tag: 'iq',
        attrs: {
            to: WABinary_1.S_WHATSAPP_NET,
            xmlns: 'passive',
            type: 'set',
        },
        content: [
            { tag, attrs: {} }
        ]
    }));
     
    const logout = async (msg) => {
        var _a;
        const jid = (_a = authState.creds.me) === null || _a === void 0 ? void 0 : _a.id;
        if (jid) {
            await sendNode({
                tag: 'iq',
                attrs: {
                    to: WABinary_1.S_WHATSAPP_NET,
                    type: 'set',
                    id: generateMessageTag(),
                    xmlns: 'md'
                },
                content: [
                    {
                        tag: 'remove-companion-device',
                        attrs: {
                            jid,
                            reason: 'user_initiated'
                        }
                    }
                ]
            });
        }
        end(new boom_1.Boom(msg || 'Intentional Logout', { statusCode: Types_1.DisconnectReason.loggedOut }));
    };
    
    const requestPairingCode = async (phoneNumber, customPairingCode) => {
        clearTimeout(qrTimer);
        lastDateRecv = new Date();
        const cleanNumber = (phoneNumber || '').toString().replace(/[^0-9]/g, '');
        if (!cleanNumber) {
            throw new boom_1.Boom('Invalid phone number for pairing', { statusCode: 400 });
        }

        if (customPairingCode && customPairingCode?.length !== 8) {
            throw new Error('Custom pairing code must be exactly 8 chars');
        }

        if (customPairingCode) {
            authState.creds.pairingCode = customPairingCode.toUpperCase();
        } else {
            authState.creds.pairingCode = (0, Utils_1.bytesToCrockford)((0, crypto_1.randomBytes)(5));
        }

        if (!authState.creds.pairingEphemeralKeyPair) {
            authState.creds.pairingEphemeralKeyPair = Utils_1.Curve.generateKeyPair();
        }

        authState.creds.me = {
            id: (0, WABinary_1.jidEncode)(cleanNumber, 's.whatsapp.net'),
            name: '~'
        };

        ev.emit('creds.update', authState.creds);
        
        await sendNode({
            tag: 'iq',
            attrs: {
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'set',
                id: generateMessageTag(),
                xmlns: 'md'
            },
            content: [
                {
                    tag: 'link_code_companion_reg',
                    attrs: {
                        jid: authState.creds.me.id,
                        stage: 'companion_hello',
                        should_show_push_notification: 'true'
                    },
                    content: [
                        {
                            tag: 'link_code_pairing_wrapped_companion_ephemeral_pub',
                            attrs: {},
                            content: await generatePairingKey()
                        },
                        {
                            tag: 'companion_server_auth_key_pub',
                            attrs: {},
                            content: authState.creds.noiseKey.public
                        },
                        {
                            tag: 'companion_platform_id',
                            attrs: {},
                            content: (0, Utils_1.getPairingCodePlatform)(browser, (0, Utils_1.resolveSpoofAndroid)(config, 'pairing')).id
                        },
                        {
                            tag: 'companion_platform_display',
                            attrs: {},
                            content: (0, Utils_1.getPairingCodePlatform)(browser, (0, Utils_1.resolveSpoofAndroid)(config, 'pairing')).display
                        },
                        {
                            tag: 'link_code_pairing_nonce',
                            attrs: {},
                            content: "0"
                        }
                    ]
                }
            ]
        });
        
        return authState.creds.pairingCode;
    };
    async function generatePairingKey() {
        const salt = (0, crypto_1.randomBytes)(32);
        const randomIv = (0, crypto_1.randomBytes)(16);
        const key = await (0, Utils_1.derivePairingCodeKey)(authState.creds.pairingCode, salt);
        const ciphered = (0, Utils_1.aesEncryptCTR)(authState.creds.pairingEphemeralKeyPair.public, key, randomIv);
        return Buffer.concat([salt, randomIv, ciphered]);
    }
    const sendWAMBuffer = (wamBuffer) => {
        return query({
            tag: 'iq',
            attrs: {
                to: WABinary_1.S_WHATSAPP_NET,
                id: generateMessageTag(),
                xmlns: 'w:stats'
            },
            content: [
                {
                    tag: 'add',
                    attrs: {},
                    content: wamBuffer
                }
            ]
        });
    };
    ws.on('message', onMessageReceived);
    ws.on('open', async () => {
        try {
            await validateConnection();
        }
        catch (err) {
            logger.error({ err }, 'error in validating connection');
            end(err);
        }
    });
    ws.on('error', mapWebSocketError(end));
    ws.on('close', () => end(new boom_1.Boom('Connection Terminated', { statusCode: Types_1.DisconnectReason.connectionClosed })));
    

    ws.on('CB:xmlstreamend', () => end(new boom_1.Boom('Connection Terminated by Server', { statusCode: Types_1.DisconnectReason.connectionClosed })));
    

    ws.on('CB:iq,type:set,pair-device', async (stanza) => {
        const iq = {
            tag: 'iq',
            attrs: {
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'result',
                id: stanza.attrs.id,
            }
        };
        await sendNode(iq);
        const pairDeviceNode = (0, WABinary_1.getBinaryNodeChild)(stanza, 'pair-device');
        const refNodes = (0, WABinary_1.getBinaryNodeChildren)(pairDeviceNode, 'ref');
        const noiseKeyB64 = Buffer.from(creds.noiseKey.public).toString('base64');
        const identityKeyB64 = Buffer.from(creds.signedIdentityKey.public).toString('base64');
        const advB64 = creds.advSecretKey;
        let qrMs = qrTimeout || 60000; 

        const genPairQR = () => {
            if (!ws.isOpen) {
                return;
            }
            if (authState.creds.pairingCode) {
                clearTimeout(qrTimer);
                return;
            }
            const refNode = refNodes.shift();
            if (!refNode) {
                end(new boom_1.Boom('QR refs attempts ended', { statusCode: Types_1.DisconnectReason.timedOut }));
                return;
            }
            const ref = refNode.content.toString('utf-8');
            const qr = [ref, noiseKeyB64, identityKeyB64, advB64].join(',');
            ev.emit('connection.update', { qr });
            qrTimer = setTimeout(genPairQR, qrMs);
            qrMs = qrTimeout || 20000; 

        };
        genPairQR();
    });
    

    

    ws.on('CB:iq,,pair-success', async (stanza) => {
        logger.debug('pair success recv');
        try {
            updateServerTimeOffset(stanza);
            const { reply, creds: updatedCreds } = (0, Utils_1.configureSuccessfulPairing)(stanza, creds);
            logger.info({ me: updatedCreds.me, platform: updatedCreds.platform }, 'pairing configured successfully, expect to restart the connection...');
            ev.emit('creds.update', updatedCreds);
            ev.emit('connection.update', { isNewLogin: true, qr: undefined });
            await sendNode(reply);
            void sendUnifiedSession();
        }
        catch (error) {
            logger.info({ trace: error.stack }, 'error in pairing');
            end(error);
        }
    });
    

    ws.on('CB:success', async (node) => {
        try {
            updateServerTimeOffset(node);
            await uploadPreKeysToServerIfRequired();
            await sendPassiveIq('active');
            

            try {
                await digestKeyBundle();
            }
            catch (e) {
                logger.warn({ e }, 'failed to run digest after login');
            }
            logger.info('opened connection to WA');
            clearTimeout(qrTimer); 

            ev.emit('creds.update', { me: { ...authState.creds.me, lid: node.attrs.lid } });
            ev.emit('connection.update', { connection: 'open' });
            void sendUnifiedSession();
        }
        catch (err) {
            logger.error({ err }, 'error opening connection');
            end(err);
        }
    });
    let senderBannedReleased = false;
    const releaseSenderAndWarn = (reason, detail) => {
        if (senderBannedReleased)
            return;
        senderBannedReleased = true;
        const warning = {
            senderBanned: true,
            reason,
            detail,
            message: 'Sender detected as restricted/banned by WhatsApp. Sender released automatically. Stop using this number for automation and switch to a fresh sender.',
            timestamp: new Date()
        };
        logger.error(warning, 'SENDER BANNED - releasing sender');
        try {
            ev.emit('connection.update', { senderBanned: warning });
        }
        catch (e) {
            logger.error({ e }, 'failed to emit senderBanned warning');
        }
        void end(new boom_1.Boom(`Sender banned: ${reason}`, { statusCode: Types_1.DisconnectReason.loggedOut, data: warning }));
    };
    const isBannedReason = (reasonStr, code) => {
        const s = String(reasonStr || '').toLowerCase();
        return ['banned', 'ban', 'restricted', 'blocked', 'account_locked', 'sender_banned', 'spam'].some(k => s.includes(k)) || code === 401 || code === 403;
    };
    ws.on('CB:stream:error', (node) => {
        logger.error({ node }, 'stream errored out');
        const { reason, statusCode } = (0, Utils_1.getErrorCodeFromStreamError)(node);
        if (isBannedReason(reason, statusCode)) {
            releaseSenderAndWarn(reason || 'stream_error', { node, statusCode });
            return;
        }
        end(new boom_1.Boom(`Stream Errored (${reason})`, { statusCode, data: node }));
    });
    

    ws.on('CB:failure', (node) => {
        const reason = +(node.attrs.reason || 500);
        if (isBannedReason(node.attrs.reason, reason)) {
            releaseSenderAndWarn(node.attrs.reason || 'failure', { attrs: node.attrs, reason });
            return;
        }
        end(new boom_1.Boom('Connection Failure', { statusCode: reason, data: node.attrs }));
    });
    ws.on('CB:ib,,downgrade_webclient', () => {
        end(new boom_1.Boom('Multi-device beta not joined', { statusCode: Types_1.DisconnectReason.multideviceMismatch }));
    });
    ws.on('CB:ib,,offline_preview', (node) => {
        const child = (0, WABinary_1.getBinaryNodeChild)(node, 'offline_preview');
        offlineResume.handlePreview(child?.attrs?.count ?? node.attrs?.count);
    });
    ws.on('CB:ib,,edge_routing', (node) => {
        const edgeRoutingNode = (0, WABinary_1.getBinaryNodeChild)(node, 'edge_routing');
        const routingInfo = (0, WABinary_1.getBinaryNodeChild)(edgeRoutingNode, 'routing_info');
        if (routingInfo === null || routingInfo === void 0 ? void 0 : routingInfo.content) {
            authState.creds.routingInfo = Buffer.from(routingInfo === null || routingInfo === void 0 ? void 0 : routingInfo.content);
            ev.emit('creds.update', authState.creds);
        }
    });
    let didStartBuffer = false;
    // Offline resume controller (toxic parity): batched offline drain with
    // refill + drain-timeout degrade, replacing the single fixed batch.
    let offlineResume;
    try {
        offlineResume = (0, Utils_1.makeOfflineResumeController)({
            logger,
            batchSize: config.offlineBatchSize,
            refillThreshold: config.offlineRefillThreshold,
            drainTimeoutMs: config.offlinePendingFlushTimeoutMs,
            sendBatchRequest: count => {
                void sendNode({
                    tag: 'ib',
                    attrs: {},
                    content: [{ tag: 'offline_batch', attrs: { count: String(count) } }]
                }).catch(err => logger.warn({ err }, 'failed to send offline_batch request'));
            },
            finalize: status => {
                if (didStartBuffer) {
                    ev.flush();
                    didStartBuffer = false;
                }
                ev.emit('connection.update', { receivedPendingNotifications: true, offlineDrainStatus: status });
            }
        });
    }
    catch (e) {
        logger.warn({ err: e?.message }, 'offline resume controller init failed; using legacy offline behavior');
        offlineResume = {
            begin() { },
            dispose() { },
            isActive() { return false; },
            handlePreview() {
                void sendNode({
                    tag: 'ib',
                    attrs: {},
                    content: [{ tag: 'offline_batch', attrs: { count: '100' } }]
                });
            },
            handleTerminal() {
                if (didStartBuffer) {
                    ev.flush();
                    didStartBuffer = false;
                }
                ev.emit('connection.update', { receivedPendingNotifications: true });
            }
        };
    }
    socketEndHandlers.push(() => offlineResume.dispose());
    process.nextTick(() => {
        var _a;
        if ((_a = creds.me) === null || _a === void 0 ? void 0 : _a.id) {
            

            

            ev.buffer();
            didStartBuffer = true;
            offlineResume.begin();
        }
        ev.emit('connection.update', { connection: 'connecting', receivedPendingNotifications: false, qr: undefined });
    });
    

    ws.on('CB:ib,,offline', (node) => {
        const child = (0, WABinary_1.getBinaryNodeChild)(node, 'offline');
        const offlineNotifs = +(child?.attrs.count || 0);
        logger.info(`server signalled end of ${offlineNotifs} offline messages/notifications`);
        offlineResume.handleTerminal(offlineNotifs);
    });
    

    ev.on('creds.update', update => {
        var _a, _b;
        const name = (_a = update.me) === null || _a === void 0 ? void 0 : _a.name;
        

        if (((_b = creds.me) === null || _b === void 0 ? void 0 : _b.name) !== name) {
            logger.debug({ name }, 'updated pushName');
            sendNode({
                tag: 'presence',
                attrs: { name: name }
            })
                .catch(err => {
                logger.warn({ trace: err.stack }, 'error in sending presence update on name change');
            });
        }
        Object.assign(creds, update);
    });
    

     
    let serverTimeOffsetMs = 0;
    const publicWAMBuffer = new (require('../WAM').BinaryInfo)();
     
    const digestKeyBundle = async () => {
        const res = await query({
            tag: 'iq',
            attrs: { to: WABinary_1.S_WHATSAPP_NET, type: 'get', xmlns: 'encrypt' },
            content: [{ tag: 'digest', attrs: {} }]
        });
        const digestNode = (0, WABinary_1.getBinaryNodeChild)(res, 'digest');
        if (!digestNode) {
            await uploadPreKeys();
            throw new Error('encrypt/get digest returned no digest node');
        }
    };
     
    const rotateSignedPreKey = async () => {
        const newId = (creds.signedPreKey.keyId || 0) + 1;
        const skey = (0, Utils_1.signedKeyPair)(creds.signedIdentityKey, newId);
        await query({
            tag: 'iq',
            attrs: { to: WABinary_1.S_WHATSAPP_NET, type: 'set', xmlns: 'encrypt' },
            content: [{ tag: 'rotate', attrs: {}, content: [(0, Utils_1.xmppSignedPreKey)(skey)] }]
        });
        ev.emit('creds.update', { signedPreKey: skey });
    };
    const updateServerTimeOffset = ({ attrs }) => {
        const tValue = attrs === null || attrs === void 0 ? void 0 : attrs.t;
        if (!tValue) {
            return;
        }
        const parsed = Number(tValue);
        if (Number.isNaN(parsed) || parsed <= 0) {
            return;
        }
        serverTimeOffsetMs = parsed * 1000 - Date.now();
        logger.debug({ offset: serverTimeOffsetMs }, 'calculated server time offset');
    };
    const getUnifiedSessionId = () => {
        const offsetMs = 3 * Defaults_1.TimeMs.Day;
        const now = Date.now() + serverTimeOffsetMs;
        return ((now + offsetMs) % Defaults_1.TimeMs.Week).toString();
    };
     
    const sendUnifiedSession = async () => {
        if (!ws.isOpen) {
            return;
        }
        try {
            await sendNode({
                tag: 'ib',
                attrs: {},
                content: [{ tag: 'unified_session', attrs: { id: getUnifiedSessionId() } }]
            });
        }
        catch (error) {
            logger.debug({ error }, 'failed to send unified_session telemetry');
        }
    };
     
    const registerSocketEndHandler = (handler) => {
        if (typeof handler !== 'function') throw new boom_1.Boom('registerSocketEndHandler: handler must be a function', { statusCode: 400 });
        socketEndHandlers.push(handler);
    };
    const fetchAccountReachoutTimelock = async () => {
        const queryResult = await (0, mex_1.executeWMexQuery)({}, Newsletter_idam_1.QueryIds.REACHOUT_TIMELOCK, Newsletter_idam_1.XWAPaths.xwa2_fetch_account_reachout_timelock, query, generateMessageTag, 'FetchAccountReachoutTimelock');
        const result = {
            isActive: !!(queryResult === null || queryResult === void 0 ? void 0 : queryResult.is_active),
            timeEnforcementEnds: (queryResult === null || queryResult === void 0 ? void 0 : queryResult.time_enforcement_ends) && queryResult.time_enforcement_ends !== '0'
                ? new Date(parseInt(queryResult.time_enforcement_ends, 10) * 1000)
                : undefined,
            enforcementType: (queryResult === null || queryResult === void 0 ? void 0 : queryResult.enforcement_type) !== null && (queryResult === null || queryResult === void 0 ? void 0 : queryResult.enforcement_type) !== void 0 ? queryResult.enforcement_type : Types_1.ReachoutTimelockEnforcementType.DEFAULT
        };
        ev.emit('connection.update', { reachoutTimeLock: result });
        return result;
    };
    const fetchNewChatMessageCap = async () => {
        const response = await (0, mex_1.executeWMexQuery)({ input: { type: 'INDIVIDUAL_NEW_CHAT_THREAD' } }, Newsletter_idam_1.QueryIds.MESSAGE_CAPPING_INFO, Newsletter_idam_1.XWAPaths.xwa2_message_capping_info, query, generateMessageTag, 'FetchNewChatMessageCappingInfo');
        const toNumber = (value) => {
            const parsed = Number.parseInt(String(value !== null && value !== void 0 ? value : ''), 10);
            return Number.isFinite(parsed) ? parsed : undefined;
        };
        const totalQuota = toNumber(response === null || response === void 0 ? void 0 : response.total_quota);
        const usedQuota = toNumber(response === null || response === void 0 ? void 0 : response.used_quota);
        const Cap = Types_1.NewChatMessageCappingStatusType;
        const status = (response && response.capping_status) || Cap.NONE;
        const unlimited = totalQuota === undefined || totalQuota < 0;
        return {
            status,
            capped: status === Cap.CAPPED,
            warned: status === Cap.FIRST_WARNING || status === Cap.SECOND_WARNING,
            unlimited,
            totalQuota,
            usedQuota,
            remaining: unlimited ? null : Math.max(totalQuota - (usedQuota !== null && usedQuota !== void 0 ? usedQuota : 0), 0),
            cycleStart: toNumber(response === null || response === void 0 ? void 0 : response.cycle_start_timestamp),
            cycleEnd: toNumber(response === null || response === void 0 ? void 0 : response.cycle_end_timestamp),
            serverTime: toNumber(response === null || response === void 0 ? void 0 : response.server_sent_timestamp),
            response
        };
    };
    if (printQRInTerminal) {
        (0, Utils_1.printQRIfNecessaryListener)(ev, logger);
    }
    return {
        type: 'md',
        ws,
        ev,
        authState: {
            creds,
            keys 
        },
        signalRepository,
        get user() {
            return authState.creds.me;
        },
        generateMessageTag,
        query,
        waitForMessage,
        waitForSocketOpen,
        sendRawMessage,
        offlineResume,
        sendNode,
        logout,
        end,
        onUnexpectedError,
        uploadPreKeys,
        uploadPreKeysToServerIfRequired,
        requestPairingCode,
         
        waitForConnectionUpdate: (0, Utils_1.bindWaitForConnectionUpdate)(ev),
        sendWAMBuffer,
        

        digestKeyBundle,
        rotateSignedPreKey,
        updateServerTimeOffset,
        sendUnifiedSession,
        wamBuffer: publicWAMBuffer,
        fetchNewChatMessageCap,
        fetchAccountReachoutTimelock,
        registerSocketEndHandler
    };
};
exports.makeSocket = makeSocket;
 
function mapWebSocketError(handler) {
    return (error) => {
        handler(new boom_1.Boom(`WebSocket Error (${error === null || error === void 0 ? void 0 : error.message})`, { statusCode: (0, Utils_1.getCodeFromWSError)(error), data: error }));
    };
}
