
declare class Luxu {
    constructor(utils: any, waUploadToServer: any, relayMessageFn: any);
    detectType(content: any): string | null;
    handleInteractive(content: any, jid: string, quoted?: any): Promise<any>;
    handleAlbum(content: any, jid: string, quoted?: any): Promise<any>;
    handlePayment(content: any, quoted?: any): Promise<any>;
    handleProduct(content: any, jid: string, quoted?: any): Promise<any>;
    handleEvent(content: any, jid: string, quoted?: any): Promise<any>;
    handlePollResult(content: any, jid: string, quoted?: any): Promise<any>;
    handleStMention(content: any, jid: string, quoted?: any): Promise<any>;
    handleOrderMessage(content: any, jid: string, quoted?: any): Promise<any>;
    handleGroupStory(content: any, jid: string, quoted?: any): Promise<any>;
    newsletterAction(sock: any, jid: string, action: string): Promise<any>;
    newsletterFollow(sock: any, jid: string): Promise<any>;
    newsletterUnfollow(sock: any, jid: string): Promise<any>;
    newsletterMute(sock: any, jid: string): Promise<any>;
    newsletterUnmute(sock: any, jid: string): Promise<any>;
    newsletterMultipleFollow(sock: any, jids: string | string[]): Promise<any[]>;
    cekIDSaluran(sock: any, url: string): Promise<any>;
    newsletterFetchAllSubscribe(sock: any): Promise<any>;
    newsletterSubscribers(sock: any, jid: string): Promise<any>;
    newsletterReactMessage(sock: any, jid: string, serverId: string, emoji: string): Promise<any>;
}
export = Luxu;
