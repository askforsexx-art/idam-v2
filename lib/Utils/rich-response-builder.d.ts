export declare class IDAMRich {
    constructor(sock: any, options?: Record<string, any>);
    static create(sock: any, options?: Record<string, any>): IDAMRich;
    setTitle(title: string): this;
    setFooter(footer: string): this;
    setContextInfo(obj: Record<string, any>): this;
    addPayload(obj: Record<string, any>): this;
    addText(text: string, opts?: Record<string, any>): this;
    addCode(language: string, code: string): this;
    addTable(table: any): this;
    addSource(sources?: any[]): this;
    addImage(imageUrl: string | string[]): this;
    addVideo(videoUrl: string | string[]): this;
    addReels(items: any[]): this;
    addProduct(data: any): this;
    addPost(data: any): this;
    addTip(text: string): this;
    addSuggest(suggestion: string | string[]): this;
    addList(items: Array<string | { text: string }>): this;
    addLink(label: string, url: string): this;
    toBuilder(): any;
    send(jid: string, opts?: Record<string, any>): Promise<any>;
}
export declare const RichResponseBuilder: typeof IDAMRich;
