export declare const decodeChannelStatus: (node: any) => any;
export declare const attachChannelStatus: (sock: any, deps?: any) => { sendChannelStatus: (jid: string, content: any, options?: any) => Promise<any>; decodeChannelStatus: (node: any) => any };
export declare const makeChannelStatusSocket: (config: any, deps?: any) => any;
