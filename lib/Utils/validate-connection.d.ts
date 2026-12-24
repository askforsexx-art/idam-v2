import { proto } from '../../WAProto/index.js';
import type { AuthenticationCreds, SignalCreds, SocketConfig } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
export declare const generateLoginNode: (userJid: string, config: SocketConfig) => proto.IClientPayload;
export declare const generateRegistrationNode: ({ registrationId, signedPreKey, signedIdentityKey }: SignalCreds, config: SocketConfig) => proto.ClientPayload;
export declare const configureSuccessfulPairing: (stanza: BinaryNode, { advSecretKey, signedIdentityKey, signalIdentities }: Pick<AuthenticationCreds, "advSecretKey" | "signedIdentityKey" | "signalIdentities">) => {
    creds: Partial<AuthenticationCreds>;
    reply: BinaryNode;
};
export declare const encodeSignedDeviceIdentity: (account: proto.IADVSignedDeviceIdentity, includeSignatureKey: boolean) => Uint8Array<ArrayBufferLike>;
export interface SpoofAndroidProfile {
    profile: string;
    scope: 'login' | 'full';
    full: boolean;
    device: string;
    osVersion: string;
    osBuildNumber: string;
    manufacturer?: string;
    deviceBoard?: string;
    deviceModelType?: string;
    phoneId?: string;
    deviceExpId?: string;
    appVersion?: number[];
    releaseChannel?: string;
}
export declare const SPOOF_PROFILES: Record<string, {
    device: string; osVersion: string; osBuildNumber: string; manufacturer: string;
    deviceBoard: string; deviceModelType: string; phoneId: string; deviceExpId: string; appVersion: number[];
}>;
export declare const getUserAgent: (config: SocketConfig, profile?: SpoofAndroidProfile | null) => proto.IClientPayload['userAgent'];
export declare const resolveSpoofAndroid: (config: SocketConfig, purpose?: 'login' | 'registration' | 'pairing') => SpoofAndroidProfile | null;

