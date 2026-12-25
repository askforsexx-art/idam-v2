export declare const printBanner: () => void;
export type WaVersionSource = 'live' | 'pinned' | 'bundled';
export declare const printWaVersionNotice: ({ version, source }: {
    version: number[];
    source: WaVersionSource;
}) => void;
