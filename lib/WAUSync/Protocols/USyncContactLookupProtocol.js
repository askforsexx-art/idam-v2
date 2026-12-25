"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.USyncContactLookupProtocol = void 0;
const index_js_1 = require("../../WABinary/index.js");
const USyncUser_js_1 = require("../USyncUser.js");
const USyncContactProtocol_js_1 = require("./USyncContactProtocol.js");
class USyncContactLookupProtocol {
    constructor() {
        this.name = 'contact';
        this.contact = new USyncContactProtocol_js_1.USyncContactProtocol('lid');
    }
    getQueryElement() {
        return this.contact.getQueryElement();
    }
    getUserElement(user) {
        return this.contact.getUserElement(user);
    }
    parser(node) {
        const error = (0, index_js_1.getBinaryNodeChild)(node, 'error');
        if (error) {
            return { error: { code: +error.attrs.code, text: error.attrs.text } };
        }
        return { type: node.attrs.type, ...(node.attrs.username ? { username: node.attrs.username } : {}) };
    }
}
exports.USyncContactLookupProtocol = USyncContactLookupProtocol;
