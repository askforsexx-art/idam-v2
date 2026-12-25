// Ported from Pasqua (MIT) for IDAM-Baileys. Batch J-13 leftover integration.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.USyncSidelistProtocol = void 0;
const index_js_1 = require("../../WABinary/index.js");
class USyncSidelistProtocol {
    constructor(useLidAddressing = true) {
        this.name = 'sidelist';
        // When true, sends addressing_mode="lid" — required for interop/LID-mode contacts
        this.useLidAddressing = useLidAddressing;
    }
    getQueryElement() {
        const attrs = {};
        if (this.useLidAddressing)
            attrs.addressing_mode = 'lid';
        return { tag: 'sidelist', attrs };
    }
    getUserElement(user) {
        if (user.sidelistDelete) {
            return { tag: 'sidelist', attrs: { type: 'delete' } };
        }
        return null;
    }
    parser(node) {
        if (node.tag !== 'sidelist' && node.tag !== 'side_list')
            return null;
        (0, index_js_1.assertNodeErrorFree)(node);
        // Returns minimal parsed data; the full side_list is parsed in USyncQuery
        return { type: node.attrs?.type ?? null };
    }
}
exports.USyncSidelistProtocol = USyncSidelistProtocol;
