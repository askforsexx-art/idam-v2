"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ButtonV2 = void 0;
const shared_js_1 = require("./shared.js");
class ButtonV2 extends shared_js_1.BaseBuilder {
    #client;
     
    constructor(client) {
        super();
        if (!client) {
            throw new Error('Socket is required');
        }
        this.#client = client;
        this._image;
        this._headerImage;
        this._data;
        this._buttons = [];
    }
     
    addButton(displayText = '', buttonId = shared_js_1.crypto.randomUUID()) {
        if (!displayText)
            throw new TypeError('addButton(displayText) requires a non-empty label');
        this._buttons.push({
            buttonId,
            buttonText: { displayText },
            type: 1,
        });
        return this;
    }
     
    addRawButton(obj) {
        if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
            throw new TypeError('Buttons must be a plain object');
        }
        this._buttons.push(obj);
        return this;
    }
     
    setThumbnail(path) {
        if (!path)
            throw new Error('Url or buffer needed');
        this._image = path;
        return this;
    }
     
    setImage(path, options = {}) {
        if (!path)
            throw new Error('Url or buffer needed');
        Buffer.isBuffer(path) ? (this._headerImage = path) : (this._headerImage = { url: path, ...options });
        return this;
    }
     
    setMedia(obj) {
        if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
            throw new TypeError('Media must be a plain object');
        }
        this._data = obj;
        return this;
    }
     
    button(displayText, buttonId) {
        return this.addButton(displayText, buttonId);
    }
    





    row(cb) {
        const r = new shared_js_1.RowBuilder();
        cb(r);
        r.buttons.forEach((b) => this._buttons.push(b));
        return this;
    }
    
    
    
    
    
    
     
    async build(jid, { viewOnce = true, ...options } = {}) {
        
        
        
        
        const _thumbnail = !this._data && !this._headerImage && this._image
            ? await shared_js_1.Toolkit.resize(Buffer.isBuffer(this._image) ? this._image : await shared_js_1.Toolkit.fetchBuffer(this._image, {}, { silent: true }), 300, 300)
            : null;
        let header;
        if (this._data) {
            header = this._data;
        }
        else if (this._headerImage) {
            header = {
                headerType: 4,
                ...(await (0, shared_js_1.prepareWAMessageMedia)({ image: this._headerImage }, { upload: this.#client.waUploadToServer }))
            };
        }
        else {
            header = {
                headerType: 6,
                locationMessage: {
                    degreesLatitude: 0,
                    degreesLongitude: 0,
                    name: this._title,
                    address: this._subtitle,
                    jpegThumbnail: _thumbnail,
                },
            };
        }
        const msg = (0, shared_js_1.generateWAMessageFromContent)(jid, {
            ...this._extraPayload,
            buttonsMessage: {
                contentText: this._body,
                footerText: this._footer,
                ...header,
                viewOnce,
                contextInfo: this._contextInfo,
                buttons: [...this._buttons],
            },
        }, { ...options });
        return msg;
    }
     
    async send(jid, { ...options } = {}) {
        if (this._buttons.length < 1)
            throw new Error('ButtonV2 requires at least one button');
        const msg = await this.build(jid, options);
        await this.#client.relayMessage(msg.key.remoteJid, msg.message, {
            messageId: msg.key.id,
            additionalNodes: [
                {
                    tag: 'biz',
                    attrs: {},
                    content: [
                        {
                            tag: 'interactive',
                            attrs: { type: 'native_flow', v: '1' },
                            content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }],
                        },
                    ],
                },
            ],
            ...options,
        });
        return msg;
    }
}
exports.ButtonV2 = ButtonV2;
