import type { proto } from '../../WAProto/index.js';
import type { MessageIdKey } from '../Types/Message.js';

export interface ViewOnceMediaInfo {
    type: 'image' | 'video' | 'ptv' | 'audio';
    media: proto.IMessage['imageMessage'] | proto.IMessage['videoMessage'] | proto.IMessage['ptvMessage'] | proto.IMessage['audioMessage'];
}

export interface ViewOnceInfo {
    type: 'image' | 'video' | 'ptv' | 'audio';
    body: ViewOnceMediaInfo['media'];
    hasMedia: boolean;
    mediaType: 'image' | 'video' | 'ptv' | 'audio';
    mimetype?: string;
    caption?: string;
}

export interface ReadViewOnceOptions {
    store?: {
        loadMessage?: (jid: string, id: string) => Promise<proto.IWebMessageInfo | null | undefined> | proto.IWebMessageInfo | null | undefined;
        loadMessageById?: (id: string) => Promise<proto.IWebMessageInfo | null | undefined> | proto.IWebMessageInfo | null | undefined;
    };
    key?: MessageIdKey;
    /** event-wait timeout in ms (default 30000) */
    timeoutMs?: number;
    /** legacy Elaina polling knobs (kept for compat) */
    tries?: number;
    intervalMs?: number;
    logger?: any;
    downloadOptions?: any;
}

export interface ReadViewOnceResult extends ViewOnceInfo {
    buffer: Buffer | null;
    message?: proto.IWebMessageInfo;
}

export interface ViewOnceDelivery {
    key: MessageIdKey;
    chatJid: string;
    sender: string;
    type: 'image' | 'video' | 'ptv' | 'audio';
    buffer: Buffer;
    mimetype?: string;
    caption?: string;
    message: proto.IWebMessageInfo;
    via: 'direct' | 'sender-copy';
}

export interface HandleViewOnceOptions {
    onViewOnce: (delivery: ViewOnceDelivery) => void | Promise<void>;
    onError?: (error: Error, message?: proto.IWebMessageInfo) => void;
    senderCopyWindowMs?: number;
    senderCopyWaitMs?: number;
    senderCopyCacheMs?: number;
    includeOwn?: boolean;
}

export interface ViewOnceHandler {
    stop: () => void;
    getSenderCopy: (senderJid: string, type?: string) => { message: proto.IWebMessageInfo; type: string; ts: number; buffer?: Buffer } | null;
    downloadSenderCopy: (senderJid: string, type?: string) => Promise<{ buffer: Buffer; type: string; mimetype?: string; message: proto.IWebMessageInfo } | null>;
}

export declare const getViewOnceMedia: (content: proto.IMessageContent | null | undefined) => ViewOnceMediaInfo | null;
export declare const extractViewOnceMedia: typeof getViewOnceMedia;
export declare const downloadViewOnceMessage: (sock: any, message: proto.IWebMessageInfo) => Promise<Buffer | null>;
export declare const viewOnceInfo: (raw: any) => ViewOnceInfo | null;
export declare const isViewOnceContent: (content: any) => boolean;
export declare const readViewOnce: (conn: any, quoted: proto.IWebMessageInfo, options?: ReadViewOnceOptions) => Promise<ReadViewOnceResult | null>;
export declare const handleViewOnce: (sock: any, options: HandleViewOnceOptions) => ViewOnceHandler;
