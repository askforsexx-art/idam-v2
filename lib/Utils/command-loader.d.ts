
export interface CommandModule { name: string; aliases?: string[]; description?: string; execute(ctx: any): Promise<void> | void; }
export declare const createCommandHandler: (sock: any, opts: { commandsDir: string; prefix?: string }) => { commands: Map<string, CommandModule>; reload?: () => Promise<void>; [k: string]: any };
