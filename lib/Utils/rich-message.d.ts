import { proto } from '../../WAProto/index.js';
 
export declare function generateRichMessage(rich: {
    [key: string]: any;
}): Promise<proto.IMessage>;
