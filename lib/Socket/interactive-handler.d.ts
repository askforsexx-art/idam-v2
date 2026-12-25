declare class Baron {
    constructor(waUploadToServer: any, relayMessageFn: any, config: any, sock: any);
    detectType(content: any): string | null;
    handlePayment(content: any, quoted?: any): Promise<any>;
    handleProduct(content: any, _jid: string, quoted?: any): Promise<any>;
    handleInteractive(content: any, _jid: string, quoted?: any): Promise<any>;
    handleInteractiveButtons(content: any, _jid: string, quoted?: any): Promise<any>;
    handleAlbum(content: any, jid: string, quoted?: any): Promise<any>;
    handleEvent(content: any, jid: string, quoted?: any): Promise<any>;
    handlePollResult(content: any, jid: string, quoted?: any): Promise<any>;
    handleGroupStory(content: any, jid: string, quoted?: any): Promise<any>;
    sendStatusWhatsApp(content: any, jids?: string[]): Promise<any>;
}
export { Baron };
