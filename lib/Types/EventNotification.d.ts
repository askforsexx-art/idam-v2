export type SharableEventStatus = 'active' | 'canceled' | 'suspended' | 'unknown';
export type SharableEventRsvpStatus = 'going' | 'maybe' | 'notGoing' | 'noResponse';
export type SharableEventDeleteReason = 'deletedByHost' | 'expired';
export type SharableEventReminderType = 'eventStarted' | 'eventStartingSoon';
export type SharableEventLocation = {
    name?: string;
    address?: string;
    webUrl?: string;
    latitude?: number;
    longitude?: number;
};
export type SharableEventCallLink = {
    token?: string;
    mediaType?: 'audio' | 'video';
    waitingRoomEnabled?: boolean;
};
export type SharableEventCoverImage = {
    handle?: string;
    url?: string;
    isPreset?: boolean;
};
export type SharableEventMetadata = {
    eventId: string;
    name?: string;
    description?: string;
    status?: SharableEventStatus;
    startTimestamp?: number;
    endTimestamp?: number;
    reminderTimestamp?: number;
    createdTimestamp?: number;
    updatedTimestampUsec?: number;
    maxAdditionalGuests?: number;
    creatorLid?: string;
    location?: SharableEventLocation;
    callLink?: SharableEventCallLink;
    coverImage?: SharableEventCoverImage;
};
export type SharableEventNotification = ({ type: 'invite' } & SharableEventMetadata) | ({ type: 'update' } & SharableEventMetadata) | {
    type: 'rsvp';
    eventId: string;
    name?: string;
    creatorLid?: string;
    inviteeLid?: string;
    rsvpStatus?: SharableEventRsvpStatus;
} | {
    type: 'delete';
    eventId: string;
    name?: string;
    creatorLid?: string;
    deleteReason?: SharableEventDeleteReason;
} | {
    type: 'reminder';
    eventId: string;
    name?: string;
    status?: SharableEventStatus;
    startTimestamp?: number;
    reminderType?: SharableEventReminderType;
} | {
    type: 'invite-remove';
    eventId: string;
    name?: string;
    removedLid?: string;
    actorLid?: string;
};
