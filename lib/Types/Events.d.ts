import type { Boom } from '@hapi/boom';
import { proto } from '../../WAProto/index.js';
import type { AuthenticationCreds, LIDMapping } from './Auth.js';
import type { WACallEvent } from './Call.js';
import type { Chat, ChatUpdate, PresenceData } from './Chat.js';
import type { Contact } from './Contact.js';
import type { GroupMetadata, GroupParticipant, ParticipantAction, RequestJoinAction, RequestJoinMethod } from './GroupMetadata.js';
import type { Label } from './Label.js';
import type { LabelAssociation } from './LabelAssociation.js';
import type { MessageUpsertType, MessageUserReceiptUpdate, WAMessage, WAMessageKey, WAMessageUpdate } from './Message.js';
import type { SharableEventNotification } from './EventNotification.js';
import type { BusinessAgentUpdate, ChatAssignmentUpdate } from './BusinessAgent.js';
import type { ConnectionState } from './State.js';
export type BaileysEventMap = {
     
    'connection.update': Partial<ConnectionState>;
     
    'creds.update': Partial<AuthenticationCreds>;
     
    'messaging-history.set': {
        chats: Chat[];
        contacts: Contact[];
        messages: WAMessage[];
        statuses?: WAMessage[];
        lidPnMappings?: LIDMapping[];
        isLatest?: boolean;
        progress?: number | null;
        syncType?: proto.HistorySync.HistorySyncType | null;
        peerDataRequestSessionId?: string | null;
    };
     
    'chats.upsert': Chat[];
     
    'chats.update': ChatUpdate[];
    'lid-mapping.update': LIDMapping;
     
    'chats.delete': string[];
     
    'presence.update': {
        id: string;
        presences: {
            [participant: string]: PresenceData;
        };
    };
    'contacts.upsert': Contact[];
    'contacts.update': Partial<Contact>[];
    'messages.delete': {
        keys: WAMessageKey[];
    } | {
        jid: string;
        all: true;
    };
    'messages.update': WAMessageUpdate[];
    'polls.vote': {
        pollId: string;
        pollCreationMessageKey: WAMessageKey;
        pollUpdateMessageKey: WAMessageKey;
        voterJid: string;
        vote: any;
        senderTimestampMs?: number;
    };
    'messages.media-update': {
        key: WAMessageKey;
        media?: {
            ciphertext: Uint8Array;
            iv: Uint8Array;
        };
        error?: Boom;
    }[];
     
    'spam.detected': { message: import("./Message.js").WAMessage; jid: string; sender: string; score: number; verdict: 'suspicious' | 'spam'; signals: { id: string; weight: number; detail: string }[] };
    'messages.upsert': {
        messages: WAMessage[];
        type: MessageUpsertType;
        requestId?: string;
    };

    'event.notification': SharableEventNotification;

    'agent.update': BusinessAgentUpdate;

    'chat-assignment.update': ChatAssignmentUpdate;
     
    'messages.reaction': {
        key: WAMessageKey;
        reaction: proto.IReaction;
    }[];
    'message-receipt.update': MessageUserReceiptUpdate[];
    'groups.upsert': GroupMetadata[];
    'groups.update': Partial<GroupMetadata>[];
    'messages.distribution-mismatch': {
        key: WAMessageKey;
    };
    'community.owner.update': {
        id: string;
        oldOwner?: string;
        newOwner: string;
        timestamp: number;
    };
    'status-mute.update': {
        id: string;
        idAlt?: string;
        muted: boolean;
    };
     
    'group-participants.update': {
        id: string;
        author: string;
        authorPn?: string;
        participants: GroupParticipant[];
        action: ParticipantAction;
    };
    'group.join-request': {
        id: string;
        author: string;
        authorPn?: string;
        participant: string;
        participantPn?: string;
        action: RequestJoinAction;
        method: RequestJoinMethod;
    };
    'group.member-tag.update': {
        groupId: string;
        participant: string;
        participantAlt?: string;
        label: string;
        messageTimestamp?: number;
    };
     
    'CB.account-restricted': {
        type: 'reachout_timelock' | 'new_chat_limit';
        code: number;
        jid?: string;
        messageId?: string;
        raw: Record<string, string | undefined>;
    };
     
    'CB.tc-token-revoked': {
        jid: string;
    };
    'blocklist.set': {
        blocklist: string[];
    };
    'blocklist.update': {
        blocklist: string[];
        type: 'add' | 'remove';
    };
     
    call: WACallEvent[];
    'labels.edit': Label;
    'labels.association': {
        association: LabelAssociation;
        type: 'add' | 'remove';
    };
     
    'newsletter.reaction': {
        id: string;
        server_id: string;
        reaction: {
            code?: string;
            count?: number;
            removed?: boolean;
        };
    };
    'newsletter.view': {
        id: string;
        server_id: string;
        count: number;
    };
    'newsletter.status': {
        id: string;
        channelJid: string;
        type: string;
        serverId?: string;
        messageTimestamp: number;
        offline: boolean;
        text?: string;
        backgroundArgb?: number;
        font?: number;
        message: any;
    };
    'history-sync.completion': {
        key: any;
    };
    'account.health': {
        risk: 'low' | 'medium' | 'high' | 'critical';
        score: number;
        reasons: string[];
        recommendation: string;
        stats: any;
        from?: string;
    };
    'guardian.paused': {
        reason: string;
        health?: any;
    };
    'guardian.resumed': {
        health?: any;
    };
    'bugPayload.detected': {
        message: any;
        score: number;
        reasons: string[];
        key: any;
    };
    'newsletter-participants.update': {
        id: string;
        author: string;
        user: string;
        new_role: string;
        action: string;
    };
    'newsletter-settings.update': {
        id: string;
        update: any;
    };
     
    'chats.lock': {
        id: string;
        locked: boolean;
    };
    'settings.update': {
        setting: 'unarchiveChats';
        value: boolean;
    } | {
        setting: 'locale';
        value: string;
    } | {
        setting: 'disableLinkPreviews';
        value: proto.SyncActionValue.IPrivacySettingDisableLinkPreviewsAction;
    } | {
        setting: 'timeFormat';
        value: proto.SyncActionValue.ITimeFormatAction;
    } | {
        setting: 'privacySettingRelayAllCalls';
        value: proto.SyncActionValue.IPrivacySettingRelayAllCalls;
    } | {
        setting: 'statusPrivacy';
        value: proto.SyncActionValue.IStatusPrivacyAction;
    } | {
        setting: 'notificationActivitySetting';
        value: proto.SyncActionValue.NotificationActivitySettingAction.NotificationActivitySetting;
    } | {
        setting: 'channelsPersonalisedRecommendation';
        value: proto.SyncActionValue.IPrivacySettingChannelsPersonalisedRecommendationAction;
    };
};
export type BufferedEventData = {
    historySets: {
        chats: {
            [jid: string]: Chat;
        };
        contacts: {
            [jid: string]: Contact;
        };
        messages: {
            [uqId: string]: WAMessage;
        };
        empty: boolean;
        isLatest: boolean;
        progress?: number | null;
        syncType?: proto.HistorySync.HistorySyncType;
        peerDataRequestSessionId?: string;
    };
    chatUpserts: {
        [jid: string]: Chat;
    };
    chatUpdates: {
        [jid: string]: ChatUpdate;
    };
    chatDeletes: Set<string>;
    contactUpserts: {
        [jid: string]: Contact;
    };
    contactUpdates: {
        [jid: string]: Partial<Contact>;
    };
    messageUpserts: {
        [key: string]: {
            type: MessageUpsertType;
            message: WAMessage;
        };
    };
    messageUpdates: {
        [key: string]: WAMessageUpdate;
    };
    messageDeletes: {
        [key: string]: WAMessageKey;
    };
    messageReactions: {
        [key: string]: {
            key: WAMessageKey;
            reactions: proto.IReaction[];
        };
    };
    messageReceipts: {
        [key: string]: {
            key: WAMessageKey;
            userReceipt: proto.IUserReceipt[];
        };
    };
    groupUpdates: {
        [jid: string]: Partial<GroupMetadata>;
    };
};
export type BaileysEvent = keyof BaileysEventMap;
export interface BaileysEventEmitter {
    on<T extends keyof BaileysEventMap>(event: T, listener: (arg: BaileysEventMap[T]) => void): void;
    off<T extends keyof BaileysEventMap>(event: T, listener: (arg: BaileysEventMap[T]) => void): void;
    removeAllListeners<T extends keyof BaileysEventMap>(event: T): void;
    emit<T extends keyof BaileysEventMap>(event: T, arg: BaileysEventMap[T]): boolean;
}

