import type { Contact } from './Contact.js';
import type { WAMessageAddressingMode } from './Message.js';
export type GroupParticipant = Contact & {
    jid?: string;
    isAdmin?: boolean;
    isSuperAdmin?: boolean;
    admin?: 'admin' | 'superadmin' | null;
};
export type ParticipantAction = 'add' | 'remove' | 'promote' | 'demote' | 'modify';
export type RequestJoinAction = 'created' | 'revoked' | 'rejected';
export type RequestJoinMethod = 'invite_link' | 'linked_group_join' | 'non_admin_add' | undefined;
export interface GroupMetadata {
    id: string;
    notify?: string;
     
    addressingMode?: WAMessageAddressingMode;
    owner: string | undefined;
    ownerUsername?: string;
    ownerPn?: string | undefined;
    owner_country_code?: string | undefined;
    subject: string;
     
    subjectOwner?: string;
    subjectOwnerUsername?: string;
    subjectOwnerPn?: string;
     
    subjectTime?: number;
    creation?: number;
    desc?: string;
    descOwner?: string;
    descOwnerUsername?: string;
    descOwnerPn?: string;
    descId?: string;
    descTime?: number;
     
    linkedParent?: string;
     
    restrict?: boolean;
     
    announce?: boolean;
     
    memberShareGroupHistoryMode?: 'admin_share' | 'all_member_share';
    memberAddMode?: boolean;
     
    joinApprovalMode?: boolean;
     
    isCommunity?: boolean;
     
    isCommunityAnnounce?: boolean;
     
    size?: number;
    participants: GroupParticipant[];
    ephemeralDuration?: number;
    inviteCode?: string;
     
    author?: string;
    authorPn?: string;
    authorUsername?: string;
    allowAdminReports?: boolean;
    suspended?: boolean;
}
export interface WAGroupCreateResponse {
    status: number;
    gid?: string;
    participants?: [{
        [key: string]: {};
    }];
}
export interface GroupModificationResponse {
    status: number;
    participants?: {
        [key: string]: {};
    };
}


export interface GroupAdminReport {
    messageId: string;
    reporters: {
        jid: string;
        timestamp: number;
    }[];
}
