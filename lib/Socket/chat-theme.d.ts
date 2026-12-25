export declare const attachChatTheme: (sock: any, deps?: any) => {
    setChatTheme: (jid: string, theme: string | any, options?: any) => Promise<any>;
    setChatThemeColor: (jid: string, colorOptions?: any, options?: any) => Promise<any>;
    clearChatTheme: (jid: string, options?: any) => Promise<any>;
    setChatWallpaper: (jid: string, image: any, options?: any) => Promise<any>;
    updateMemberLabel: (jid: string, memberLabel: string, options?: any) => Promise<any>;
};
export declare const makeChatThemeSocket: (config: any) => any;
