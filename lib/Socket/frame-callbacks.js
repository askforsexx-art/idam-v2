'use strict';
// Ported from xbaileys Socket/frame-callbacks (MIT) — ESM->CJS transpile for IDAM's CommonJS build (batch J-11).
Object.defineProperty(exports, "__esModule", { value: true });
exports.emitFrameCallbacks = void 0;
const index_js_1 = require("../Defaults/index");
const emitFrameCallbacks = (ws, frame) => {
    let anyTriggered = ws.emit('frame', frame);
    if (frame instanceof Uint8Array) {
        return anyTriggered;
    }
    const msgId = frame.attrs?.id;
    anyTriggered = ws.emit(`${index_js_1.DEF_TAG_PREFIX}${msgId}`, frame) || anyTriggered;
    const l0 = frame.tag;
    const l1 = frame.attrs || {};
    const l2 = Array.isArray(frame.content) ? frame.content[0]?.tag : '';
    for (const key of Object.keys(l1)) {
        anyTriggered = ws.emit(`${index_js_1.DEF_CALLBACK_PREFIX}${l0},${key}:${l1[key]},${l2}`, frame) || anyTriggered;
        anyTriggered = ws.emit(`${index_js_1.DEF_CALLBACK_PREFIX}${l0},${key}:${l1[key]}`, frame) || anyTriggered;
        anyTriggered = ws.emit(`${index_js_1.DEF_CALLBACK_PREFIX}${l0},${key}`, frame) || anyTriggered;
    }
    anyTriggered = ws.emit(`${index_js_1.DEF_CALLBACK_PREFIX}${l0},,${l2}`, frame) || anyTriggered;
    if (l0 === 'status') {
        anyTriggered = ws.emit('CB:status', frame) || anyTriggered;
    }
    else {
        anyTriggered = ws.emit(`${index_js_1.DEF_CALLBACK_PREFIX}${l0}`, frame) || anyTriggered;
    }
    return anyTriggered;
};
exports.emitFrameCallbacks = emitFrameCallbacks;
