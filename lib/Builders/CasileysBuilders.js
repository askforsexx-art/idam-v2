"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CasileysBuilders = void 0;
const AIRich_js_1 = require("./AIRich.js");
const Button_js_1 = require("./Button.js");
const ButtonV2_js_1 = require("./ButtonV2.js");
const ButtonV3_js_1 = require("./ButtonV3.js");
const Carousel_js_1 = require("./Carousel.js");
const Poll_js_1 = require("./Poll.js");
const A2UI_js_1 = require("./A2UI.js");
const NativeFlow_js_1 = require("./NativeFlow.js");
const Location_js_1 = require("./Location.js");
const Contact_js_1 = require("./Contact.js");
const Album_js_1 = require("./Album.js");
const LinkPreview_js_1 = require("./LinkPreview.js");






class CasileysBuilders {
    constructor(client) {
        if (!client) {
            throw new TypeError('CasileysBuilders(client) requires an active Baileys socket/client');
        }
        this.client = (0, LinkPreview_js_1.bindLinkPreview)(client);
    }
    
    airich() {
        return new AIRich_js_1.AIRich(this.client);
    }
    
    button() {
        return new Button_js_1.Button(this.client);
    }
    buttonV2() {
        return new ButtonV2_js_1.ButtonV2(this.client);
    }
    buttonV3() {
        return new ButtonV3_js_1.ButtonV3(this.client);
    }
    
    carousel() {
        return new Carousel_js_1.Carousel(this.client);
    }
    
    poll() {
        return new Poll_js_1.Poll(this.client);
    }
    
    nativeFlow() {
        return new NativeFlow_js_1.NativeFlow(this.client);
    }
    location() {
        return new Location_js_1.Location(this.client);
    }
    contact() {
        return new Contact_js_1.Contact(this.client);
    }
    album() {
        return new Album_js_1.Album(this.client);
    }
    
    a2ui() {
        return new A2UI_js_1.A2UI();
    }
    


    AIRich() {
        return this.airich();
    }
    Button() {
        return this.button();
    }
    Carousel() {
        return this.carousel();
    }
    Poll() {
        return this.poll();
    }
    NativeFlow() {
        return this.nativeFlow();
    }
    Location() {
        return this.location();
    }
    Contact() {
        return this.contact();
    }
    Album() {
        return this.album();
    }
    A2UI() {
        return this.a2ui();
    }
}
exports.CasileysBuilders = CasileysBuilders;
