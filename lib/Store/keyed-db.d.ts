
declare class KeyedDB<T = any> {
    constructor(compareFn: (a: any, b: any) => number, idGetter: (item: T) => string);
    readonly length: number;
    get(id: string): T | undefined;
    upsert(item: T): void;
    remove(id: string): void;
    all(): T[];
    toJSON(): any;
    fromJSON?(data: any): void;
}
export = KeyedDB;
