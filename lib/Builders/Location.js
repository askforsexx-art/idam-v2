"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Location = void 0;
const shared_js_1 = require("./shared.js");
const index_js_1 = require("../../WAProto/index.js");








class Location extends shared_js_1.BaseBuilder {
    #client;
     
    constructor(client) {
        super();
        if (!client)
            throw new Error('Socket is required');
        this.#client = client;
        this._lat;
        this._lng;
        this._name;
        this._address;
        this._url;
        this._thumbnail;
        this._live = false;
        this._accuracy;
        this._speed;
        this._degrees;
        this._caption;
        this._sequence;
        this._timeOffset;
    }
     
    setCoordinates(lat, lng) {
        if (typeof lat !== 'number' || typeof lng !== 'number')
            throw new TypeError('setCoordinates(lat, lng) requires two numbers');
        this._lat = lat;
        this._lng = lng;
        return this;
    }
     
    setName(name) {
        this._name = name;
        return this;
    }
     
    setAddress(address) {
        this._address = address;
        return this;
    }
     
    setUrl(url) {
        this._url = url;
        return this;
    }
     
    setThumbnail(buffer) {
        this._thumbnail = buffer;
        return this;
    }
     
    setLive(isLive = true) {
        this._live = isLive;
        return this;
    }
     
    setAccuracy(meters) {
        this._accuracy = meters;
        return this;
    }
     
    setSpeed(mps) {
        this._speed = mps;
        return this;
    }
     
    setDegrees(degreesClockwiseFromMagneticNorth) {
        this._degrees = degreesClockwiseFromMagneticNorth;
        return this;
    }
     
    setCaption(text) {
        this._caption = text;
        return this;
    }
     
    setSequence(n) {
        this._sequence = n;
        return this;
    }
     
    setTimeOffset(n) {
        this._timeOffset = n;
        return this;
    }
     
    build() {
        if (typeof this._lat !== 'number' || typeof this._lng !== 'number') {
            throw new Error('Location requires setCoordinates(lat, lng)');
        }
        if (!this._live) {
            return {
                location: {
                    degreesLatitude: this._lat,
                    degreesLongitude: this._lng,
                    ...(this._name !== undefined && { name: this._name }),
                    ...(this._address !== undefined && { address: this._address }),
                    ...(this._url !== undefined && { url: this._url }),
                    ...(this._thumbnail !== undefined && { jpegThumbnail: this._thumbnail }),
                },
            };
        }
        return {
            raw: true,
            liveLocationMessage: index_js_1.proto.Message.LiveLocationMessage.create({
                degreesLatitude: this._lat,
                degreesLongitude: this._lng,
                ...(this._accuracy !== undefined && { accuracyInMeters: this._accuracy }),
                ...(this._speed !== undefined && { speedInMps: this._speed }),
                ...(this._degrees !== undefined && { degreesClockwiseFromMagneticNorth: this._degrees }),
                ...(this._caption !== undefined && { caption: this._caption }),
                ...(this._sequence !== undefined && { sequenceNumber: this._sequence }),
                ...(this._timeOffset !== undefined && { timeOffset: this._timeOffset }),
                ...(this._thumbnail !== undefined && { jpegThumbnail: this._thumbnail }),
            }),
        };
    }
     
    async send(jid, options = {}) {
        return this.#client.sendMessage(jid, this.build(), options);
    }
}
exports.Location = Location;
