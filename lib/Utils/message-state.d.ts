import type { proto } from '../../WAProto/index.js';
import type { Contact, WAMessage, WAMessageKey } from '../Types/index.js';
export type ParentUpdate = { key: WAMessageKey; actor: string; id: string; senderTimestampMs: number };
export type KeepUpdate = ParentUpdate & { action: 'keep' | 'undo'; authorVeto: boolean };
export type PinUpdate = ParentUpdate & { action: 'pin' | 'unpin'; duration: number; expiresAt?: number };
export declare const WEB_PIN_DURATION = 604800;
export declare function getKeepUpdate(message: WAMessage, me: Pick<Contact, 'id' | 'lid'>, previous?: KeepUpdate): KeepUpdate | undefined;
export declare function getPinUpdate(message: WAMessage, me: Pick<Contact, 'id' | 'lid'>, previous?: PinUpdate): PinUpdate | undefined;
