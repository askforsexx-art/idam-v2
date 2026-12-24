import type { SharableEventNotification } from '../Types/EventNotification';
export type { SharableEventNotification };
export declare const parseSharableEventNotification: (opName: string, data: Record<string, unknown>) => SharableEventNotification | undefined;
