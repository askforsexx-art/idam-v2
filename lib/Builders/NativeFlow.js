"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NativeFlow = void 0;
const shared_js_1 = require("./shared.js");







class NativeFlow extends shared_js_1.BaseBuilder {
    #client;
     
    constructor(client) {
        super();
        if (!client)
            throw new Error('Socket is required');
        this.#client = client;
        this._buttons = [];
        this._text;
        this._caption;
        this._title;
        this._subtitle;
        this._footer;
        this._audioFooter;
        this._thumbnail;
        this._media;
        this._offer;
        this._optionTitle;
        this._optionText;
        this._bizJid;
        this._shopSurface;
    }
     
    setText(text) {
        if (typeof text !== 'string' || !text)
            throw new TypeError('setText(text) requires a non-empty string');
        this._text = text;
        return this;
    }
     
    setCaption(caption) {
        if (typeof caption !== 'string' || !caption)
            throw new TypeError('setCaption(caption) requires a non-empty string');
        this._caption = caption;
        return this;
    }
     
    setHeader(title = '', subtitle = '') {
        this._title = title;
        this._subtitle = subtitle;
        return this;
    }
     
    setFooter(text) {
        this._footer = text;
        return this;
    }
     
    setAudioFooter(path) {
        if (!path)
            throw new Error('Url or buffer needed');
        this._audioFooter = path;
        return this;
    }
     
    setThumbnail(buffer) {
        this._thumbnail = buffer;
        return this;
    }
     
    setImage(path, options = {}) {
        if (!path)
            throw new Error('Url or buffer needed');
        this._media = Buffer.isBuffer(path) ? { image: path, ...options } : { image: { url: path }, ...options };
        return this;
    }
     
    setVideo(path, options = {}) {
        if (!path)
            throw new Error('Url or buffer needed');
        this._media = Buffer.isBuffer(path) ? { video: path, ...options } : { video: { url: path }, ...options };
        return this;
    }
     
    setDocument(path, options = {}) {
        if (!path)
            throw new Error('Url or buffer needed');
        this._media = Buffer.isBuffer(path) ? { document: path, ...options } : { document: { url: path }, ...options };
        return this;
    }
     
    setMedia(obj) {
        if (typeof obj !== 'object' || obj === null || Array.isArray(obj))
            throw new TypeError('Media must be a plain object');
        this._media = obj;
        return this;
    }
     
    clearButtons() {
        this._buttons = [];
        return this;
    }
     
    addQuickReply(displayText, id = shared_js_1.crypto.randomUUID(), { icon } = {}) {
        if (typeof displayText !== 'string' || !displayText)
            throw new TypeError('addQuickReply(displayText, id) requires a non-empty displayText');
        this._buttons.push({ text: displayText, id, icon });
        return this;
    }
     
    addUrl(displayText, url, { useWebview = false, icon } = {}) {
        if (typeof url !== 'string' || !url)
            throw new TypeError('addUrl(displayText, url) requires a non-empty url');
        this._buttons.push({ text: displayText, url, useWebview, icon });
        return this;
    }
     
    addCopy(displayText, copyCode, { icon } = {}) {
        if (typeof copyCode !== 'string' || !copyCode)
            throw new TypeError('addCopy(displayText, copyCode) requires a non-empty copyCode');
        this._buttons.push({ text: displayText, copy: copyCode, icon });
        return this;
    }
     
    addCall(displayText, phoneNumber, { icon } = {}) {
        if (typeof phoneNumber !== 'string' || !phoneNumber)
            throw new TypeError('addCall(displayText, phoneNumber) requires a non-empty phoneNumber');
        this._buttons.push({ text: displayText, call: phoneNumber, icon });
        return this;
    }
    




    addSingleSelect(title, sections) {
        if (typeof title !== 'string' || !title)
            throw new TypeError('addSingleSelect(title, sections) requires a non-empty title');
        if (!Array.isArray(sections) || !sections.length)
            throw new TypeError('addSingleSelect(title, sections) requires a non-empty sections array');
        this._buttons.push({ text: title, sections });
        return this;
    }
     
    addRawButton(obj) {
        if (typeof obj !== 'object' || obj === null)
            throw new TypeError('addRawButton(obj) requires a plain object');
        this._buttons.push(obj);
        return this;
    }
     
    setOffer({ text, url, code, expiration } = {}) {
        this._offer = { text, url, code, expiration };
        return this;
    }
     
    setOptionsMenu(buttonText, title = '📄 Select Options') {
        if (typeof buttonText !== 'string' || !buttonText)
            throw new TypeError('setOptionsMenu(buttonText) requires a non-empty string');
        this._optionText = buttonText;
        this._optionTitle = title;
        return this;
    }
     
    setBizJid(jid) {
        this._bizJid = jid;
        return this;
    }
     
    setShopSurface(surface) {
        this._shopSurface = surface;
        return this;
    }
     
    build() {
        if (!this._text && !this._caption)
            throw new Error('NativeFlow requires setText() or setCaption()');
        if (!this._buttons.length)
            throw new Error('NativeFlow requires at least one button (addUrl()/addCopy()/addCall()/addQuickReply()/addSingleSelect())');
        if (this._caption && this._media === undefined && !this._title && !this._subtitle) {
            throw new Error('setCaption() requires setHeader() and/or a media header (setImage()/setVideo()/setDocument())');
        }
        return {
            ...(this._media || {}),
            ...(this._text ? { text: this._text } : { caption: this._caption, title: this._title, subtitle: this._subtitle }),
            ...(this._footer !== undefined && { footer: this._footer }),
            ...(this._audioFooter !== undefined && { audioFooter: this._audioFooter }),
            ...(this._thumbnail !== undefined && { thumbnail: this._thumbnail }),
            ...(this._offer && { offerText: this._offer.text, offerUrl: this._offer.url, offerCode: this._offer.code, offerExpiration: this._offer.expiration }),
            ...(this._optionText !== undefined && { optionText: this._optionText, optionTitle: this._optionTitle }),
            ...(this._bizJid !== undefined && { bizJid: this._bizJid }),
            ...(this._shopSurface !== undefined && { shopSurface: this._shopSurface }),
            nativeFlow: this._buttons,
        };
    }
     
    async send(jid, options = {}) {
        return this.#client.sendMessage(jid, this.build(), options);
    }
}
exports.NativeFlow = NativeFlow;
