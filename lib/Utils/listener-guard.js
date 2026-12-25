"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeListenerGuard = exports.guardEventEmitter = void 0;






const makeListenerGuard = (onError) => {
    const wrappers = new WeakMap();
    return {
        wrap(listener) {
            if (typeof listener !== 'function') return listener;
            const existing = wrappers.get(listener);
            if (existing) return existing;
            const wrapper = function (...args) {
                let result;
                try {
                    result = listener.apply(this, args);
                } catch (err) {
                    onError(err);
                    return;
                }
                if (result && typeof result.catch === 'function') result.catch(onError);
                return result;
            };
            wrappers.set(listener, wrapper);
            return wrapper;
        },
        unwrap(listener) {
            if (typeof listener !== 'function') return listener;
            return wrappers.get(listener) || listener;
        }
    };
};
exports.makeListenerGuard = makeListenerGuard;

 
const guardEventEmitter = (emitter, onError) => {
    const guard = makeListenerGuard(onError);
    for (const method of ['on', 'addListener']) {
        if (typeof emitter[method] !== 'function') continue;
        const original = emitter[method].bind(emitter);
        emitter[method] = (event, listener) => original(event, guard.wrap(listener));
    }
    if (typeof emitter.once === 'function') {
        const originalOnce = emitter.once.bind(emitter);
        emitter.once = (event, listener) => originalOnce(event, guard.wrap(listener));
    }
    if (typeof emitter.off === 'function') {
        const originalOff = emitter.off.bind(emitter);
        emitter.off = (event, listener) => originalOff(event, guard.unwrap(listener));
    }
    if (typeof emitter.removeListener === 'function' && emitter.removeListener !== emitter.off) {
        const originalRemove = emitter.removeListener.bind(emitter);
        emitter.removeListener = (event, listener) => originalRemove(event, guard.unwrap(listener));
    }
    return guard;
};
exports.guardEventEmitter = guardEventEmitter;
