'use strict';
// Ported from cv3inx crypto-worker (MIT) — ESM->CJS transpile for IDAM's CommonJS build (batch J-11).
Object.defineProperty(exports, "__esModule", { value: true });
const worker_threads_1 = require("worker_threads");
worker_threads_1.parentPort.on('message', async ({ id, task }) => {
    try {
        let result;
        switch (task.type) {
            case 'jsonParse':
                result = JSON.parse(task.payload);
                break;
            case 'jsonStringify':
                result = JSON.stringify(task.payload, task.replacer || null);
                break;
            default:
                throw new Error(`Unknown task type: ${task.type}`);
        }
        worker_threads_1.parentPort.postMessage({ id, result });
    }
    catch (e) {
        worker_threads_1.parentPort.postMessage({ id, error: e.message });
    }
});
