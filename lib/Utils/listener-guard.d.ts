export type ListenerGuard = { wrap: (listener: any) => any; unwrap: (listener: any) => any };
export declare const makeListenerGuard: (onError: (err: any) => void) => ListenerGuard;
export declare const guardEventEmitter: (emitter: any, onError: (err: any) => void) => ListenerGuard;
