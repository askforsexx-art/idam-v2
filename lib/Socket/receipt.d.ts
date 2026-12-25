import type { proto } from '../../WAProto/index.js';
import type { MessageUserReceiptUpdate } from '../Types/index.js';
import type { BinaryNode } from '../WABinary/index.js';
export declare function receiptTimestampField(status: proto.WebMessageInfo.Status | undefined): 'receiptTimestamp' | 'readTimestamp' | 'playedTimestamp' | undefined;
export declare function aggregateReceipts(remoteJid: string, participants: BinaryNode, outerType?: string): { updates: MessageUserReceiptUpdate[]; usernames: { id: string; username: string }[] };
