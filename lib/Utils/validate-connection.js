"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodeSignedDeviceIdentity = exports.configureSuccessfulPairing = exports.generateRegistrationNode = exports.generateLoginNode = exports.resolveSpoofAndroid = exports.SPOOF_PROFILES = exports.getUserAgent = void 0;
const boom_1 = require("@hapi/boom");
const crypto_1 = require("crypto");
const WAProto_1 = require("../../WAProto");
const Defaults_1 = require("../Defaults");
const WABinary_1 = require("../WABinary");
const crypto_2 = require("./crypto");
const generics_1 = require("./generics");
const signal_1 = require("./signal");

const ANDROID_VERSION = [2, 27, 1, 12];
const SPOOF_PROFILES = {
    pixel9: {
        device: 'Pixel 9',
        osVersion: '16',
        osBuildNumber: 'BP2A.250605.031.A2',
        manufacturer: 'Google',
        deviceBoard: 'tokay',
        deviceModelType: 'Pixel 9',
        phoneId: '5f3c3b0e-6f4e-4c4a-9b8c-1d2e3f4a5b6c',
        deviceExpId: 'mntsXU4/SiuMHQ6fintsXQ==',
        appVersion: ANDROID_VERSION
    },
    pixel6: {
        device: 'Pixel 6',
        osVersion: '13',
        osBuildNumber: 'TQ3A.230805.001',
        manufacturer: 'Google',
        deviceBoard: 'oriole',
        deviceModelType: 'Pixel 6',
        phoneId: '5f3c3b0e-6f4e-4c4a-9b8c-1d2e3f4a5b6c',
        deviceExpId: 'mntsXU4/SiuMHQ6fintsXQ==',
        appVersion: ANDROID_VERSION
    }
};
const PIXEL9_MIN = { device: 'Pixel 9', osVersion: '16', osBuildNumber: 'BP2A.250605.031.A2' };
const isAndroidBrowser = (browser) => Array.isArray(browser) && (browser[0] === 'Android' || String(browser[1] || '').toLowerCase().includes('android'));
const resolveSpoofAndroid = (config, purpose = 'login') => {
    const v = config?.viewOnce?.spoofAndroid;
    if (!v) return null;
    const obj = v === true ? { profile: 'pixel9', scope: 'full' } : (typeof v === 'object' ? v : { profile: 'pixel9', scope: 'full' });
    const scope = obj.scope === 'login' ? 'login' : 'full';
    if ((purpose === 'registration' || purpose === 'pairing') && scope !== 'full') return null;
    const base = SPOOF_PROFILES[obj.profile] || SPOOF_PROFILES.pixel9;
    return {
        profile: obj.profile || 'pixel9',
        scope,
        full: scope === 'full',
        device: obj.device || base.device,
        osVersion: obj.osVersion || base.osVersion,
        osBuildNumber: obj.osBuildNumber || base.osBuildNumber,
        manufacturer: obj.manufacturer || base.manufacturer,
        deviceBoard: obj.deviceBoard || base.deviceBoard,
        deviceModelType: obj.deviceModelType || base.deviceModelType,
        phoneId: obj.phoneId || base.phoneId,
        deviceExpId: obj.deviceExpId || base.deviceExpId,
        appVersion: obj.appVersion || base.appVersion,
        releaseChannel: obj.releaseChannel
    };
};
const getUserAgent = (config, profile = null) => {
    const androidBrowser = isAndroidBrowser(config.browser);
    const eff = profile || (androidBrowser ? { scope: 'browser', full: false, ...PIXEL9_MIN } : null);
    const appVersion = eff?.full ? (eff.appVersion || ANDROID_VERSION) : config.version;
    const payload = {
        appVersion: {
            primary: appVersion[0],
            secondary: appVersion[1],
            tertiary: appVersion[2],
        },
        platform: eff
            ? WAProto_1.proto.ClientPayload.UserAgent.Platform.ANDROID
            : WAProto_1.proto.ClientPayload.UserAgent.Platform.WEB,
        releaseChannel: eff?.releaseChannel
            ? WAProto_1.proto.ClientPayload.UserAgent.ReleaseChannel[eff.releaseChannel] ?? WAProto_1.proto.ClientPayload.UserAgent.ReleaseChannel.RELEASE
            : eff?.full
                ? WAProto_1.proto.ClientPayload.UserAgent.ReleaseChannel.BETA
                : WAProto_1.proto.ClientPayload.UserAgent.ReleaseChannel.RELEASE,
        osVersion: eff ? String(eff.osVersion) : '0.1',
        device: eff ? eff.device : 'Desktop',
        osBuildNumber: eff ? eff.osBuildNumber : '0.1',
        localeLanguageIso6391: 'en',
        mnc: '000',
        mcc: '000',
        localeCountryIso31661Alpha2: config.countryCode || 'US'
    };
    if (eff?.full) {
        payload.appVersion.quaternary = (eff.appVersion || ANDROID_VERSION)[3] ?? ANDROID_VERSION[3];
        payload.manufacturer = eff.manufacturer || 'Google';
        payload.deviceBoard = eff.deviceBoard;
        payload.deviceModelType = eff.deviceModelType || eff.device;
        payload.deviceType = WAProto_1.proto.ClientPayload.UserAgent.DeviceType.PHONE;
        payload.phoneId = eff.phoneId || SPOOF_PROFILES.pixel9.phoneId;
        payload.deviceExpId = eff.deviceExpId || SPOOF_PROFILES.pixel9.deviceExpId;
    }
    return payload;
};
exports.getUserAgent = getUserAgent;
exports.SPOOF_PROFILES = SPOOF_PROFILES;
exports.resolveSpoofAndroid = resolveSpoofAndroid;

const PLATFORM_MAP = {
    'Mac OS': WAProto_1.proto.ClientPayload.WebInfo.WebSubPlatform.DARWIN,
    'Windows': WAProto_1.proto.ClientPayload.WebInfo.WebSubPlatform.WIN32
};

const getWebInfo = (config) => {
    let webSubPlatform = WAProto_1.proto.ClientPayload.WebInfo.WebSubPlatform.WEB_BROWSER;
    if (config.syncFullHistory && PLATFORM_MAP[config.browser[0]] && config.browser[1] === 'Desktop') {
        webSubPlatform = PLATFORM_MAP[config.browser[0]];
    }
    return { webSubPlatform };
};

const getClientPayload = (config, purpose = undefined) => {
    const p = purpose === true ? 'login' : purpose === false ? undefined : purpose;
    const profile = p ? resolveSpoofAndroid(config, p) : null;
    const payload = {
        connectType: WAProto_1.proto.ClientPayload.ConnectType.WIFI_UNKNOWN,
        connectReason: WAProto_1.proto.ClientPayload.ConnectReason.USER_ACTIVATED,
        userAgent: getUserAgent(config, profile),
    };
    if (!profile && !isAndroidBrowser(config.browser)) {
        payload.webInfo = getWebInfo(config);
    }
    return payload;
};

const generateLoginNode = (userJid, config) => {
    const { user, device } = (0, WABinary_1.jidDecode)(userJid);
    const payload = {
        ...getClientPayload(config, true),
        passive: true,
        pull: true,
        username: +user,
        device: device,
        lidDbMigrated: false
    };
    return WAProto_1.proto.ClientPayload.fromObject(payload);
};
exports.generateLoginNode = generateLoginNode;

const getPlatformType = (platform) => {
    const platformType = String(platform ?? '').toUpperCase();
    if (platformType === 'ANDROID') return WAProto_1.proto.DeviceProps.PlatformType.ANDROID_PHONE;
    return WAProto_1.proto.DeviceProps.PlatformType[platformType] || WAProto_1.proto.DeviceProps.PlatformType.CHROME;
};

const generateRegistrationNode = ({ registrationId, signedPreKey, signedIdentityKey }, config) => {
    const spoofProfile = resolveSpoofAndroid(config, 'registration');
    const spoofAndroid = !!spoofProfile;
    const spoofAppVersion = spoofProfile?.appVersion || ANDROID_VERSION;
    const appVersionBuf = (0, crypto_1.createHash)('md5')
        .update((spoofAndroid ? spoofAppVersion : config.version).join('.'))
        .digest();

    const companion = {
        os: spoofProfile ? String(spoofProfile.osVersion) : config.browser[0],
        platformType: getPlatformType(spoofAndroid || isAndroidBrowser(config.browser) ? 'ANDROID' : config.browser[1]),
        requireFullSync: config.syncFullHistory,
        historySyncConfig: {
            storageQuotaMb: 10240,
            inlineInitialPayloadInE2EeMsg: true,
            recentSyncDaysLimit: undefined,
            supportCallLogHistory: false,
            supportBotUserAgentChatHistory: true,
            supportCagReactionsAndPolls: true,
            supportBizHostedMsg: true,
            supportRecentSyncChunkMessageCountTuning: true,
            supportHostedGroupMsg: true,
            supportFbidBotChatHistory: true,
            supportAddOnHistorySyncMigration: undefined,
            supportMessageAssociation: true,
            supportGroupHistory: false,
            onDemandReady: undefined,
            supportGuestChat: undefined
        },
        version: spoofAndroid ? {
            primary: spoofAppVersion[0],
            secondary: spoofAppVersion[1],
            tertiary: spoofAppVersion[2],
            quaternary: spoofAppVersion[3]
        } : {
            primary: 10,
            secondary: 15,
            tertiary: 7
        }
    };

    const companionProto = WAProto_1.proto.DeviceProps.encode(companion).finish();

    const registerPayload = {
        ...getClientPayload(config, 'registration'),
        passive: false,
        pull: false,
        devicePairingData: {
            buildHash: appVersionBuf,
            deviceProps: companionProto,
            eRegid: (0, generics_1.encodeBigEndian)(registrationId),
            eKeytype: Defaults_1.KEY_BUNDLE_TYPE,
            eIdent: signedIdentityKey.public,
            eSkeyId: (0, generics_1.encodeBigEndian)(signedPreKey.keyId, 3),
            eSkeyVal: signedPreKey.keyPair.public,
            eSkeySig: signedPreKey.signature,
        },
    };
    return WAProto_1.proto.ClientPayload.fromObject(registerPayload);
};
exports.generateRegistrationNode = generateRegistrationNode;

const configureSuccessfulPairing = (stanza, { advSecretKey, signedIdentityKey, signalIdentities }) => {
    const msgId = stanza.attrs.id;
    const pairSuccessNode = (0, WABinary_1.getBinaryNodeChild)(stanza, 'pair-success');
    const deviceIdentityNode = (0, WABinary_1.getBinaryNodeChild)(pairSuccessNode, 'device-identity');
    const platformNode = (0, WABinary_1.getBinaryNodeChild)(pairSuccessNode, 'platform');
    const deviceNode = (0, WABinary_1.getBinaryNodeChild)(pairSuccessNode, 'device');
    const businessNode = (0, WABinary_1.getBinaryNodeChild)(pairSuccessNode, 'biz');

    if (!deviceIdentityNode || !deviceNode) {
        throw new boom_1.Boom('Missing device-identity or device in pair success node', { data: stanza });
    }

    const bizName = businessNode?.attrs.name;
    const jid = deviceNode.attrs.jid;
    const lid = deviceNode.attrs.lid;

    const { details, hmac, accountType } = WAProto_1.proto.ADVSignedDeviceIdentityHMAC.decode(deviceIdentityNode.content);

    let hmacPrefix = Buffer.from([]);
    if (accountType !== undefined && accountType === WAProto_1.proto.ADVEncryptionType.HOSTED) {
        hmacPrefix = Buffer.from([0x06, 0x05]);
    }

    const advSign = (0, crypto_2.hmacSign)(Buffer.concat([hmacPrefix, details]), Buffer.from(advSecretKey, 'base64'));
    if (Buffer.compare(hmac, advSign) !== 0) {
        throw new boom_1.Boom('Invalid account signature');
    }

    const account = WAProto_1.proto.ADVSignedDeviceIdentity.decode(details);
    const { accountSignatureKey, accountSignature, details: deviceDetails } = account;

    const deviceIdentity = WAProto_1.proto.ADVDeviceIdentity.decode(deviceDetails);

    const accountSignaturePrefix = deviceIdentity.deviceType === WAProto_1.proto.ADVEncryptionType.HOSTED 
        ? Buffer.from([0x06, 0x05])
        : Buffer.from([0x06, 0x00]);
    const accountMsg = Buffer.concat([accountSignaturePrefix, deviceDetails, signedIdentityKey.public]);
    
    if (!crypto_2.Curve.verify(accountSignatureKey, accountMsg, accountSignature)) {
        throw new boom_1.Boom('Failed to verify account signature');
    }

    const deviceMsg = Buffer.concat([
        Buffer.from([0x06, 0x01]),
        deviceDetails,
        signedIdentityKey.public,
        accountSignatureKey
    ]);
    account.deviceSignature = crypto_2.Curve.sign(signedIdentityKey.private, deviceMsg);

    const identity = (0, signal_1.createSignalIdentity)(lid || jid, accountSignatureKey);
    const accountEnc = (0, exports.encodeSignedDeviceIdentity)(account, false);

    const reply = {
        tag: 'iq',
        attrs: {
            to: WABinary_1.S_WHATSAPP_NET,
            type: 'result',
            id: msgId,
        },
        content: [
            {
                tag: 'pair-device-sign',
                attrs: {},
                content: [
                    {
                        tag: 'device-identity',
                        attrs: { 'key-index': deviceIdentity.keyIndex.toString() },
                        content: accountEnc
                    }
                ]
            }
        ]
    };

    const authUpdate = {
        account,
        me: { id: jid, name: bizName, lid },
        signalIdentities: [
            ...(signalIdentities || []),
            identity
        ],
        platform: platformNode?.attrs.name
    };

    return {
        creds: authUpdate,
        reply
    };
};
exports.configureSuccessfulPairing = configureSuccessfulPairing;

const encodeSignedDeviceIdentity = (account, includeSignatureKey) => {
    account = { ...account };
    if (!includeSignatureKey || !account.accountSignatureKey?.length) {
        account.accountSignatureKey = null;
    }
    return WAProto_1.proto.ADVSignedDeviceIdentity
        .encode(account)
        .finish();
};
exports.encodeSignedDeviceIdentity = encodeSignedDeviceIdentity;
