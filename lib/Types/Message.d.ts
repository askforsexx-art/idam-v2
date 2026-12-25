import type { Readable } from "stream";
import type { URL } from "url";
import { proto } from "../../WAProto/index.js";
import type { MediaType } from "../Defaults/index.js";
import type { BinaryNode } from "../WABinary/index.js";
import type { GroupMetadata } from "./GroupMetadata.js";
import type { CacheStore } from "./Socket.js";
export { proto as WAProto };
export type WAMessage = proto.IWebMessageInfo & {
  isGroupStatus?: boolean;
  key: WAMessageKey;
  messageStubParameters?: any;
  category?: string;
  retryCount?: number;
};
export type WAMessageContent = proto.IMessage;
export type WAContactMessage = proto.Message.IContactMessage;
export type WAContactsArrayMessage = proto.Message.IContactsArrayMessage;
export type WAMessageKey = proto.IMessageKey & {
  remoteJidAlt?: string;
  participantAlt?: string;
  server_id?: string;
  addressingMode?: string;
  isViewOnce?: boolean;
};
export type WATextMessage = proto.Message.IExtendedTextMessage;
export type WAContextInfo = proto.IContextInfo;
export type WALocationMessage = proto.Message.ILocationMessage;
export type WAGenericMediaMessage =
  | proto.Message.IVideoMessage
  | proto.Message.IImageMessage
  | proto.Message.IAudioMessage
  | proto.Message.IDocumentMessage
  | proto.Message.IStickerMessage;
export declare const WAMessageStubType: typeof proto.WebMessageInfo.StubType;
export declare const WAMessageStatus: typeof proto.WebMessageInfo.Status;
import type { ILogger } from "../Utils/logger.js";
export type WAMediaPayloadURL = {
  url: URL | string;
};
export type WAMediaPayloadStream = {
  stream: Readable;
};
export type WAMediaUpload = Buffer | WAMediaPayloadStream | WAMediaPayloadURL;
 
export type MessageType = keyof proto.Message;
export declare enum WAMessageAddressingMode {
  PN = "pn",
  LID = "lid",
}
export type MessageWithContextInfo =
  | "imageMessage"
  | "contactMessage"
  | "locationMessage"
  | "extendedTextMessage"
  | "documentMessage"
  | "audioMessage"
  | "videoMessage"
  | "call"
  | "contactsArrayMessage"
  | "liveLocationMessage"
  | "templateMessage"
  | "stickerMessage"
  | "groupInviteMessage"
  | "templateButtonReplyMessage"
  | "productMessage"
  | "listMessage"
  | "orderMessage"
  | "listResponseMessage"
  | "buttonsMessage"
  | "buttonsResponseMessage"
  | "interactiveMessage"
  | "interactiveResponseMessage"
  | "pollCreationMessage"
  | "requestPhoneNumberMessage"
  | "messageHistoryBundle"
  | "eventMessage"
  | "newsletterAdminInviteMessage"
  | "albumMessage"
  | "stickerPackMessage"
  | "pollResultSnapshotMessage"
  | "messageHistoryNotice";
export type DownloadableMessage = {
  mediaKey?: Uint8Array | null;
  directPath?: string | null;
  url?: string | null;
};
export type MessageReceiptType =
  | "read"
  | "read-self"
  | "hist_sync"
  | "peer_msg"
  | "sender"
  | "inactive"
  | "played"
  | undefined;
export type MediaConnInfo = {
  auth: string;
  ttl: number;
  hosts: {
    hostname: string;
    maxContentLengthBytes: number;
  }[];
  fetchDate: Date;
};
export interface WAUrlInfo {
  "canonical-url": string;
  "matched-text": string;
  title: string;
  description?: string;
  jpegThumbnail?: Buffer;
  highQualityThumbnail?: proto.Message.IImageMessage;
  originalThumbnailUrl?: string;
}
type Mentionable = {
   
  mentions?: string[];
   
  mentionAll?: boolean;
};
type Contextable = {
   
  contextInfo?: proto.IContextInfo;
};
type ViewOnce = {
  viewOnce?: boolean;
  viewOnceVersion?: 'auto' | 'inline' | 'v1' | 'v2' | 'v2Extension';
  viewOnceV2?: boolean;
  viewOnceV2Extension?: boolean;
  requestPayment?: { amount?: number | string; currency?: string; expiry?: number; from?: string; background?: any; note?: string; media?: any; contextInfo?: any };
  splitPayment?: { splitId: string; total?: number | string; currency?: string; description?: string; requesterJid?: string; participants: Array<{ jid: string; amount?: number | string; currency?: string; status?: number }>; createdAt?: number };
  paymentReminder?: { reminderId: string; instanceId?: string; description?: string; frequency?: number; status?: number; amount?: number | string; currency?: string; payeeVpa?: string; payeeJid?: string; payerJid?: string };
};
type Editable = {
  edit?: WAMessageKey;
};
type WithDimensions = {
  width?: number;
  height?: number;
};
export type PollMessageOptions = {
  name: string;
  selectableCount?: number;
  values: string[];
   
  messageSecret?: Uint8Array;
  toAnnouncementGroup?: boolean;
};
export type EventMessageOptions = {
  name: string;
  description?: string;
  startDate: Date;
  endDate?: Date;
  location?: WALocationMessage;
  call?: "audio" | "video";
  isCancelled?: boolean;
  isScheduleCall?: boolean;
  extraGuestsAllowed?: boolean;
  messageSecret?: Uint8Array<ArrayBufferLike>;
};
type SharePhoneNumber = {
  sharePhoneNumber: boolean;
};
type RequestPhoneNumber = {
  requestPhoneNumber: boolean;
};
export type AnyMediaMessageContent = (
  | ({
      image: WAMediaUpload;
      caption?: string;
      jpegThumbnail?: string;
    } & Mentionable &
      Contextable &
      WithDimensions)
  | ({
      video: WAMediaUpload;
      caption?: string;
      gifPlayback?: boolean;
      jpegThumbnail?: string;
       
      ptv?: boolean;
    } & Mentionable &
      Contextable &
      WithDimensions)
  | {
      audio: WAMediaUpload;
       
      ptt?: boolean;
       
      seconds?: number;
    }
  | ({
      sticker: WAMediaUpload;
      isAnimated?: boolean;
    } & WithDimensions)
  | ({
      document: WAMediaUpload;
      mimetype: string;
      fileName?: string;
      caption?: string;
    } & Contextable)
) & {
  mimetype?: string;
} & Editable;
export type ButtonReplyInfo = {
  displayText: string;
  id: string;
  index: number;
};
export type GroupInviteInfo = {
  inviteCode: string;
  inviteExpiration: number;
  text: string;
  jid: string;
  subject: string;
};
export type WASendableProduct = Omit<
  proto.Message.ProductMessage.IProductSnapshot,
  "productImage"
> & {
  productImage: WAMediaUpload;
};
export type StickerPackItem =
  | WAMediaUpload
  | {
      sticker?: WAMediaUpload;
    requestLocation?: boolean;
    buttonsFormat?: 'interactive' | 'buttons';
      data?: WAMediaUpload;
      emojis?: string[];
      accessibilityLabel?: string;
    };
export type StickerPackOptions = StickerPackContent;
export type StickerPackContent = {
  name: string;
  publisher?: string;
  description?: string;
  packId?: string;
  stickers: StickerPackItem[];
  cover?: WAMediaUpload;
};
export interface LimitedTimeOfferOptions {
    text: string;
    url?: string;
    copyCode?: string;
    expirationTime?: number | Date;
}
export type AnyRegularMessageContent = (
  | ({
      text: string;
      linkPreview?: WAUrlInfo | null;
    } & Mentionable &
      Contextable &
      Editable)
  | AnyMediaMessageContent
  | {
      event: EventMessageOptions;
    }
  | ({
      poll: PollMessageOptions;
    } & Mentionable &
      Contextable &
      Editable)
  | {
      contacts: {
        displayName?: string;
        contacts: proto.Message.IContactMessage[];
      };
    }
  | {
      location: WALocationMessage;
    }
  | {
      react: proto.Message.IReactionMessage;
    }
  | {
      buttonReply: ButtonReplyInfo;
      type: "template" | "plain";
    }
  | {
      groupInvite: GroupInviteInfo;
    }
  | {
      listReply: Omit<proto.Message.IListResponseMessage, "contextInfo">;
    }
  | {
      pin: WAMessageKey;
      type: proto.PinInChat.Type;
       
      time?: 86400 | 604800 | 2592000;
    }
  | {
      product: WASendableProduct;
      businessOwnerJid?: string;
      body?: string;
      footer?: string;
    }
  | ({
      stickerPack: StickerPackContent;
    } & Mentionable &
      Contextable)
  | SharePhoneNumber
  | RequestPhoneNumber
) &
  ViewOnce &
  { limitedTimeOffer?: LimitedTimeOfferOptions; copyButtonFormat?: 'auto' | 'offer' | 'wrapped' | 'interactive'; sound?: WAMediaUpload };
export interface PollVoteOptions {
    key: WAMessageKey;
    selectedOptions: (string | Uint8Array)[];
    messageSecret?: Uint8Array;
}
export interface EventResponseOptions {
    key: WAMessageKey;
    response: 'going' | 'notGoing' | 'maybe';
    extraGuestCount?: number;
    messageSecret?: Uint8Array;
}
export interface EventEditOptions {
    key: WAMessageKey;
    name: string;
    description?: string;
    startDate: Date;
    endDate?: Date;
    location?: any;
    joinLink?: string;
    isCancelled?: boolean;
    isScheduleCall?: boolean;
    extraGuestsAllowed?: boolean;
    reminderOffsetSec?: number;
    call?: 'audio' | 'video';
    messageSecret?: Uint8Array;
}
export interface PollAddOptionOptions {
    key: WAMessageKey;
    optionName: string;
    messageSecret?: Uint8Array;
}
export type AnyMessageContent =
  | AnyRegularMessageContent
  | { pollVote: PollVoteOptions }
  | { eventResponse: EventResponseOptions }
  | { eventEdit: EventEditOptions }
  | { addPollOption: PollAddOptionOptions }
   
  | {
       
      richMessage: { [key: string]: any; editrich?: { delay?: number; [key: string]: any } };
       
      carousel?: Array<{ title?: string; body?: string; footer?: string; image?: string; buttons?: Array<{ name?: string; buttonParamsJson?: string; id?: string; buttonId?: string; displayText?: string; buttonText?: string; [key: string]: any }> }>;
    }
  | {
       
      rawMessage: proto.IMessage;
    }
  | {
      photoPoll: {
        name: string;
        values: { name: string; image: WAMediaUpload }[];
        selectableCount?: number;
        messageSecret?: Uint8Array;
      };
    }
  | {
      buttonLocation: {
        text: string;
        footer?: string;
        title?: string;
        address?: string;
        thumbnail: string | Uint8Array;
        buttons: { id: string; text: string; type?: "single_select"; params?: { [key: string]: any } }[];
      };
    }
  | {
      forward: WAMessage;
      force?: boolean;
    }
  | {
       
      delete: WAMessageKey;
    }
  | {
      disappearingMessagesInChat: boolean | number;
    }
  | {
      limitSharing: boolean;
    };
export type GroupMetadataParticipants = Pick<GroupMetadata, "participants">;
type MinimalRelayOptions = {
   
  messageId?: string;
   
  useCachedGroupMetadata?: boolean;
};
export type MessageRelayOptions = MinimalRelayOptions & {
   
  participant?: {
    jid: string;
    count: number;
  };
   
  additionalAttributes?: {
    [_: string]: string;
  };
  additionalNodes?: BinaryNode[];
   
  useUserDevicesCache?: boolean;
   
  statusJidList?: string[];
     
    onTarget?: boolean;
   
  ai?: boolean;
};
 
export type MetaStepInput = {
  title?: string;
  body?: string;
   
  disabled?: boolean;
   
  status?: "UNKNOWN" | "PLANNED" | "EXECUTING" | "FINISHED" | number;
  reasoning?: boolean;
  sections?: { title?: string; body?: string }[];
  sources?: { title?: string; url?: string }[];
   
  description?: string;
   
  text?: string;
};
 
export type MetaStepHandle = {
  key: WAMessageKey;
  message: WAMessage;
  steps: any[];
   
  update: () => Promise<MetaStepEditResult>;
   
  step: (next: MetaStepInput, options?: { keepPrevious?: boolean }) => Promise<MetaStepEditResult>;
   
  done: (last?: string | MetaStepInput) => Promise<MetaStepEditResult>;
   
  finish: (last?: string | MetaStepInput) => Promise<MetaStepEditResult>;
};
 
export type MetaStepEditResult = {
  key: WAMessageKey;
   
  editId: string;
  message: proto.IMessage;
};
 
export type PrivateRelayOptions = MinimalRelayOptions & {
  additionalAttributes?: { [_: string]: string };
  additionalNodes?: BinaryNode[];
  ai?: boolean;
  useUserDevicesCache?: boolean;
   
  statusJidList?: string[];
   
  mode?: "include" | "exclude";
   
  target?: string[];
  targetMe?: boolean;
   
  hideDecryptFail?: boolean;
  deviceMode?: "all" | "primary" | "secondary";
};
export type MiscMessageGenerationOptions = MinimalRelayOptions & {
   
  timestamp?: Date;
   
  quoted?: WAMessage;
   
  ephemeralExpiration?: number | string;
   
  mediaUploadTimeoutMs?: number;
   
  statusJidList?: string[];
   
  backgroundColor?: string;
   
  font?: number;
   
  broadcast?: boolean;
  scheduledTimestamp?: Date | number;
};
export type MessageGenerationOptionsFromContent =
  MiscMessageGenerationOptions & {
    userJid: string;
  };
export type WAMediaUploadFunction = (
  encFilePath: string,
  opts: {
    fileEncSha256B64: string;
    mediaType: MediaType;
    newsletter?: boolean;
    timeoutMs?: number;
  },
) => Promise<{
  mediaUrl: string;
  directPath: string;
  meta_hmac?: string;
  ts?: number;
  fbid?: number;
}>;
export type MediaGenerationOptions = {
  logger?: ILogger;
  mediaTypeOverride?: MediaType;
  upload: WAMediaUploadFunction;
   
  mediaCache?: CacheStore;
  mediaUploadTimeoutMs?: number;
  options?: RequestInit;
  backgroundColor?: string;
  font?: number;
};
export type MessageContentGenerationOptions = MediaGenerationOptions & {
  getUrlInfo?: (text: string) => Promise<WAUrlInfo | undefined>;
  getProfilePicUrl?: (
    jid: string,
    type: "image" | "preview",
  ) => Promise<string | undefined>;
  getCallLink?: (
    type: "audio" | "video",
    event?: {
      startTime: number;
    },
  ) => Promise<string | undefined>;
  jid?: string;
};
export type MessageGenerationOptions = MessageContentGenerationOptions &
  MessageGenerationOptionsFromContent;
 
export type MessageUpsertType = "append" | "notify";
export type MessageUserReceipt = proto.IUserReceipt;
export type WAMessageUpdate = {
  update: Partial<WAMessage>;
  key: WAMessageKey;
};
export type WAMessageCursor =
  | {
      before: WAMessageKey | undefined;
    }
  | {
      after: WAMessageKey | undefined;
    };
export type MessageUserReceiptUpdate = {
  key: WAMessageKey;
  receipt: MessageUserReceipt;
};
export type MediaDecryptionKeyInfo = {
  iv: Uint8Array;
  cipherKey: Uint8Array;
  macKey?: Uint8Array;
};
export type MinimalMessage = Pick<WAMessage, "key" | "messageTimestamp">;


