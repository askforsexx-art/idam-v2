'use strict';
// Ported from cv3inx worker-pool (MIT) — ESM->CJS transpile for IDAM's CommonJS build (batch J-11).
Object.defineProperty(exports, "__esModule", { value: true });
exports.POOL_SIZE = exports.WorkerPool = exports.getCryptoPool = void 0;
const worker_threads_1 = require("worker_threads");
const os_1 = require("os");
const url_1 = require("url");
const path_1 = require("path");
const POOL_SIZE = Math.max(2, Math.floor(((0, os_1.cpus)().length || 4) / 2));
exports.POOL_SIZE = POOL_SIZE;
// __filename/__dirname are native in CJS

class WorkerPool {
    #workers = [];
    #queue = [];
    #busy = new WeakSet();
    #nextId = 1;
    #destroyed = false;
    constructor(workerPath, size = POOL_SIZE) {
        for (let i = 0; i < size; i++) {
            const w = new worker_threads_1.Worker(workerPath);
            w.on('message', ({ id, result, error }) => {
                const entry = this.#queue.find(q => q.id === id);
                if (!entry)
                    return;
                this.#queue = this.#queue.filter(q => q.id !== id);
                this.#busy.delete(w);
                if (error)
                    entry.reject(new Error(error));
                else
                    entry.resolve(result);
                this.#drain();
            });
            w.on('error', (err) => {
                this.#queue.forEach(q => q.reject(err));
                this.#queue = [];
            });
            this.#workers.push(w);
        }
    }
    run(task) {
        if (this.#destroyed)
            throw new Error('WorkerPool destroyed');
        return new Promise((resolve, reject) => {
            const id = this.#nextId++;
            this.#queue.push({ id, task, resolve, reject });
            this.#drain();
        });
    }
    #drain() {
        const available = this.#workers.find(w => !this.#busy.has(w));
        const next = this.#queue.find(q => !q.started);
        if (!available || !next)
            return;
        next.started = true;
        this.#busy.add(available);
        available.postMessage({ id: next.id, task: next.task });
    }
    destroy() {
        this.#destroyed = true;
        this.#queue = [];
        for (const w of this.#workers) {
            try {
                w.terminate();
            }
            catch { }
        }
        this.#workers = [];
    }
}
exports.WorkerPool = WorkerPool;
let defaultPool = null;
const getCryptoPool = () => {
    if (!defaultPool) {
        defaultPool = new WorkerPool((0, path_1.join)(__dirname, 'crypto-worker.js'));
    }
    return defaultPool;
};
exports.getCryptoPool = getCryptoPool;
