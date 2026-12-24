export declare const FACEBOOK_GRAPHQL_ENDPOINT: string;
export declare const WHATSAPP_CATALOG_GRAPHQL_ENDPOINT: string;
export declare const WHATSAPP_CATALOG_GRAPHQL_ACCESS_TOKEN: string;
export type BusinessAccessToken = { token: string; actorId: string };
export type FacebookGraphQLError = { code?: number; message?: string };
export declare const isFacebookGraphQLAuthError: (error: unknown) => boolean;
export declare const makeSilentNonceRequest: () => any;
export declare const makeAccessTokenRequest: (nonce: string) => any;
export declare const parseAccessTokenResponse: (node: any) => BusinessAccessToken;
export type BusinessGraphQLClient = {
    getAccessToken: () => Promise<BusinessAccessToken>;
    invalidateAccessToken: (token: BusinessAccessToken) => void;
    executeCatalogMutation: <T>(docId: string, input: Record<string, unknown>) => Promise<T>;
    executeCatalogOwnerQuery: <T>(docId: string, request: Record<string, unknown>) => Promise<T>;
    executeCatalogQuery: <T>(docId: string, request: Record<string, unknown>) => Promise<T>;
};
export declare const makeBusinessGraphQLClient: (deps: { query: (node: any, timeoutMs?: number) => Promise<any>; ws: any; getMeId: () => string | undefined; logger: any; config: any }) => BusinessGraphQLClient;
