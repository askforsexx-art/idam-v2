'use strict';
// Ported from cv3inx async-utils (MIT) — ESM->CJS transpile for IDAM's CommonJS build (batch J-11).
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetYieldCounter = exports.yieldEvery = void 0;
let yieldCounter = 0;
const yieldEvery = async (n = 50) => {
    if (++yieldCounter % n === 0) {
        await new Promise(r => setImmediate(r));
    }
};
exports.yieldEvery = yieldEvery;
const resetYieldCounter = () => { yieldCounter = 0; };
exports.resetYieldCounter = resetYieldCounter;
