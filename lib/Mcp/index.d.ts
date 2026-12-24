export interface McpServerOptions {
     
    allowSend?: boolean;
     
    allowedJids?: string[];
     
    maxSendsPerMinute?: number;
     
    bufferMessages?: number;
     
    tools?: string[];
    serverInfo?: { name?: string; version?: string };
}
export interface McpHttpOptions {
    port?: number;
    host?: string;
     
    token: string;
    path?: string;
    allowedOrigins?: string[];
}
export interface McpServer {
    handle(message: unknown): Promise<unknown | null>;
    handleRaw(text: string): Promise<unknown | null>;
    serveStdio(opts?: { input?: NodeJS.ReadableStream; output?: NodeJS.WritableStream }): Promise<{ close(): void }>;
    serveHttp(opts: McpHttpOptions): Promise<{ server: import('node:http').Server; port: number; close(): Promise<void> }>;
    listTools(): Array<{ name: string; title: string; description: string; inputSchema: object; annotations: object }>;
    close(): void;
}
export declare const makeMcpServer: (sock: any, options?: McpServerOptions) => McpServer;
export default makeMcpServer;
