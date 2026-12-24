"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

class IDAMRich {
    constructor(sock, options = {}) {
        if (!sock || typeof sock.createAIRich !== 'function') {
            throw new Error('IDAMRich requires a socket prepared with makeHelper(sock)');
        }
        this.sock = sock;
        this.builder = sock.createAIRich(options);
    }
    static create(sock, options) {
        return new IDAMRich(sock, options);
    }
    delegate(name, args) {
        const fn = this.builder?.[name];
        if (typeof fn !== 'function') throw new Error(`rich builder method not available: ${name}`);
        fn.apply(this.builder, args);
        return this;
    }
    setTitle(title) { return this.delegate('setTitle', [title]); }
    setFooter(footer) { return this.delegate('setFooter', [footer]); }
    setContextInfo(obj) { return this.delegate('setContextInfo', [obj]); }
    addPayload(obj) { return this.delegate('addPayload', [obj]); }
    addText(text, opts) { return this.delegate('addText', opts === undefined ? [text] : [text, opts]); }
    addCode(language, code) { return this.delegate('addCode', [language, code]); }
    addTable(table) { return this.delegate('addTable', [table]); }
    addSource(sources) { return this.delegate('addSource', [sources]); }
    addImage(imageUrl) { return this.delegate('addImage', [imageUrl]); }
    addVideo(videoUrl) { return this.delegate('addVideo', [videoUrl]); }
    addReels(items) { return this.delegate('addReels', [items]); }
    addProduct(data) { return this.delegate('addProduct', [data]); }
    addPost(data) { return this.delegate('addPost', [data]); }
    addTip(text) { return this.delegate('addTip', [text]); }
    addSuggest(suggestion) { return this.delegate('addSuggest', [suggestion]); }
    addList(items) {
        const lines = (Array.isArray(items) ? items : []).map(item => typeof item === 'string' ? item : (item?.text || JSON.stringify(item)));
        return this.addText(lines.map(line => `- ${line}`).join('\n'));
    }
    addLink(label, url) {
        return this.addText(`[${label}](${url})`);
    }
    toBuilder() {
        return this.builder;
    }
    async send(jid, opts = {}) {
        if (typeof this.sock.sendAIRich !== 'function') throw new Error('socket sendAIRich is not available; prepare the socket with makeHelper(sock)');
        return this.sock.sendAIRich(jid, this.builder, opts);
    }
}
const RichResponseBuilder = IDAMRich;

exports.IDAMRich = IDAMRich;
exports.RichResponseBuilder = RichResponseBuilder;
