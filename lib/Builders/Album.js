"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Album = void 0;
const shared_js_1 = require("./shared.js");







class Album extends shared_js_1.BaseBuilder {
    #client;
     
    constructor(client) {
        super();
        if (!client)
            throw new Error('Socket is required');
        this.#client = client;
        this._items = [];
        this._delayMs;
    }
     
    addImage(path, { caption, ...options } = {}) {
        if (!path)
            throw new Error('Url or buffer needed');
        const image = Buffer.isBuffer(path) ? path : { url: path };
        this._items.push({ image, ...(caption !== undefined && { caption }), ...options });
        return this;
    }
     
    addVideo(path, { caption, ...options } = {}) {
        if (!path)
            throw new Error('Url or buffer needed');
        const video = Buffer.isBuffer(path) ? path : { url: path };
        this._items.push({ video, ...(caption !== undefined && { caption }), ...options });
        return this;
    }
     
    addItems(items) {
        if (!Array.isArray(items) || !items.length)
            throw new TypeError('addItems(items) requires a non-empty array');
        items.forEach((item) => this._items.push(item));
        return this;
    }
     
    clearItems() {
        this._items = [];
        return this;
    }
     
    setDelay(ms) {
        if (typeof ms !== 'number' || ms < 0)
            throw new TypeError('setDelay(ms) requires a non-negative number');
        this._delayMs = ms;
        return this;
    }
     
    build() {
        if (this._items.length < 2)
            throw new Error('Album requires at least 2 items (use addImage()/addVideo(), images+videos combined)');
        return { album: this._items };
    }
     
    async send(jid, options = {}) {
        return this.#client.sendMessage(jid, this.build(), { ...(this._delayMs !== undefined && { delayMs: this._delayMs }), ...options });
    }
}
exports.Album = Album;
