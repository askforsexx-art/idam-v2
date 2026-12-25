export declare const PAYMENT_LIMITS: Readonly<{ noteMaxLength: number; keyIdMaxLength: number; transactionDataMaxLength: number; defaultExpirySeconds: number; maxExpirySeconds: number }>;
export declare const buildRequestPaymentMessage: (options: any, now?: number) => any;
export declare const buildSendPaymentMessage: (options: any) => any;
export declare const buildDeclinePaymentRequestMessage: (key: any) => any;
export declare const buildCancelPaymentRequestMessage: (key: any) => any;
export declare const buildPaymentInviteMessage: (invite?: any) => any;
export declare const bindPaymentSuite: (sock: any, options?: any) => { requestPayment: (jid: string, request: any) => Promise<any>; sendPayment: (jid: string, payment: any) => Promise<any>; declinePaymentRequest: (jid: string, requestKey: any) => Promise<any>; cancelPaymentRequest: (jid: string, requestKey: any) => Promise<any>; sendPaymentInvite: (jid: string, invite?: any) => Promise<any>; PAYMENT_LIMITS: typeof PAYMENT_LIMITS };
