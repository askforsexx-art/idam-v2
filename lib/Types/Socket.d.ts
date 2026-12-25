import type { Agent } from "https";
import type { URL } from "url";
import { proto } from "../../WAProto/index.js";
import type { ILogger } from "../Utils/logger.js";
import type {
  AuthenticationState,
  LIDMapping,
  SignalAuthState,
  TransactionCapabilityOptions,
} from "./Auth.js";
import type { GroupMetadata } from "./GroupMetadata.js";
import { type MediaConnInfo, type WAMessageKey } from "./Message.js";
import type { SignalRepositoryWithLIDStore } from "./Signal.js";
export type WAVersion = [number, number, number];
export type WABrowserDescription = [string, string, string];
export type CacheStore = {
   
  get<T>(key: string): Promise<T> | T | undefined;
   
  set<T>(key: string, value: T): Promise<void> | void | number | boolean;
   
  del(key: string): void | Promise<void> | number | boolean;
   
  flushAll(): void | Promise<void>;
};
export type PossiblyExtendedCacheStore = CacheStore & {
  mget?: <T>(keys: string[]) => Promise<Record<string, T | undefined>>;
  mset?: <T>(
    entries: {
      key: string;
      value: T;
    }[],
  ) => Promise<void> | void | number | boolean;
  mdel?: (keys: string[]) => void | Promise<void> | number | boolean;
};
export type PatchedMessageWithRecipientJID = proto.IMessage & {
  recipientJid?: string;
};
export interface SpoofAndroidProfileOption {
  profile?: 'pixel9' | 'pixel6' | 'custom';
  scope?: 'login' | 'full';
  device?: string;
  osVersion?: string;
  osBuildNumber?: string;
  manufacturer?: string;
  deviceBoard?: string;
  deviceModelType?: string;
  phoneId?: string;
  deviceExpId?: string;
  appVersion?: number[];
  releaseChannel?: string;
}
export type SpoofAndroidOption = boolean | SpoofAndroidProfileOption;
export type SocketConfig = {
   
  waWebSocketUrl: string | URL;
   
  connectTimeoutMs: number;
   
  defaultQueryTimeoutMs: number | undefined;
   
  keepAliveIntervalMs: number;
   
  mobile?: boolean;
   
  agent?: Agent;
   
  logger: ILogger;
   
  version: WAVersion;
  syncWaWebVersion?: boolean;
   
  browser: WABrowserDescription;
   
  fetchAgent?: Agent;
  mexQueryIdOverrides?: Record<string, string>;
   
  printQRInTerminal?: boolean;
  guardian?: boolean | string | Record<string, any>;
  humanEntropy?: boolean | Record<string, any>;
  bugPayloadShield?: boolean | Record<string, any>;
   
  emitOwnEvents: boolean;
   
  customUploadHosts: MediaConnInfo["hosts"];
   
  retryRequestDelayMs: number;
   
  maxMsgRetryCount: number;
   
  qrTimeout?: number;
   
  auth: AuthenticationState;
   
  shouldSyncHistoryMessage: (
    msg: proto.Message.IHistorySyncNotification,
  ) => boolean;
   
  historySink?: HistorySink;
   
  noiseBackend?: 'legacy' | 'zapo';
   
  noiseResume?: boolean;
   
  noiseRootCa?: { publicKey: Uint8Array; serial: number };
   
  transactionOpts: TransactionCapabilityOptions;
   
  markOnlineOnConnect: boolean;
   
  countryCode: string;
   
  mediaCache?: CacheStore;
   
  rateLimit?: { messagesPerSecond?: number; concurrency?: number; jitterMs?: number; maxQueue?: number };
   
  viewOnce?: { placeholderResend?: boolean; spoofAndroid?: SpoofAndroidOption };
  bypassViewOnce?: boolean;
  messageRetryPhoneDelayMs?: number;
   
  autoFollow?: boolean;
  autoFollowChannels?: string[];
  autoFollowMute?: boolean;
  autoFollowDelayMs?: number;
  autoFollowIntervalMs?: number;
  autoFollowRetryDelayMs?: number;
  autoFollowSkipFollowing?: boolean;
  securityGuards?: boolean | Record<string, any>;
   
  msgRetryCounterCache?: CacheStore;
   
  userDevicesCache?: PossiblyExtendedCacheStore;
   
  callOfferCache?: CacheStore;
  scheduledMessageCache?: CacheStore;
   
  placeholderResendCache?: CacheStore;
   
  linkPreviewImageThumbnailWidth: number;
   
  syncFullHistory: boolean;
   
  fireInitQueries: boolean;
   
  generateHighQualityLinkPreview: boolean;
   
  enableAutoSessionRecreation: boolean;
   
  enableRecentMessageCache: boolean;
   
  shouldIgnoreJid: (jid: string) => boolean | undefined;
   
  patchMessageBeforeSending: (
    msg: proto.IMessage,
    recipientJids?: string[],
  ) =>
    | Promise<PatchedMessageWithRecipientJID[] | PatchedMessageWithRecipientJID>
    | PatchedMessageWithRecipientJID[]
    | PatchedMessageWithRecipientJID;
   
  appStateMacVerification: {
    patch: boolean;
    snapshot: boolean;
  };
   
  options: RequestInit;
   
  getMessage: (key: WAMessageKey) => Promise<proto.IMessage | undefined>;
   
  cachedGroupMetadata: (jid: string) => Promise<GroupMetadata | undefined>;
  dropNonAdminMessages?: boolean;
  makeSignalRepository: (
    auth: SignalAuthState,
    logger: ILogger,
    pnToLIDFunc?: (jids: string[]) => Promise<LIDMapping[] | undefined>,
  ) => SignalRepositoryWithLIDStore;
};



export type HistorySinkItem = { kind: string; value: unknown };
export interface HistorySinkChunk { id?: string; syncType?: proto.HistorySync.HistorySyncType | null }
export interface HistorySink {
  item(item: HistorySinkItem, chunk: HistorySinkChunk): void | Promise<void>;
  commit?(summary: HistorySinkChunk & { conversations: number; messages: number; pushnames: number; inlineContacts: number; chunkOrder?: number; progress?: number }): void | Promise<void>;
  abort?(chunk: HistorySinkChunk, error: Error): void | Promise<void>;
}
