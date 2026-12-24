"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapYielding = void 0;

const DEFAULT_CONCURRENCY = 25;
const DEFAULT_SLICE_MS = 10;

const mapYielding = async (items, worker, { concurrency = DEFAULT_CONCURRENCY, sliceMs = DEFAULT_SLICE_MS } = {}) => {
    const results = new Array(items.length);
    let next = 0;
    let sliceStart = performance.now();
    let turn;
    const run = async () => {
        while (next < items.length) {
            if (!turn && performance.now() - sliceStart >= Math.max(1, sliceMs)) {
                turn = new Promise(resolve => {
                    setImmediate(() => {
                        turn = undefined;
                        sliceStart = performance.now();
                        resolve();
                    });
                });
            }
            if (turn) {
                await turn;
                continue;
            }
            const index = next++;
            results[index] = await worker(items[index]);
        }
    };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, items.length)) }, run));
    return results;
};
exports.mapYielding = mapYielding;
