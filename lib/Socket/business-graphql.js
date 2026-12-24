"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeBusinessGraphQLClient = exports.parseAccessTokenResponse = exports.makeAccessTokenRequest = exports.makeSilentNonceRequest = exports.isFacebookGraphQLAuthError = exports.WHATSAPP_CATALOG_GRAPHQL_ACCESS_TOKEN = exports.WHATSAPP_CATALOG_GRAPHQL_ENDPOINT = exports.FACEBOOK_GRAPHQL_ENDPOINT = void 0;
const boom_1 = require("@hapi/boom");
const Defaults_1 = require("../Defaults");
const http_request_1 = require("../Utils/http-request");
const WABinary_1 = require("../WABinary");

const FACEBOOK_GRAPHQL_ENDPOINT = 'https://graph.facebook.com/graphql';
exports.FACEBOOK_GRAPHQL_ENDPOINT = FACEBOOK_GRAPHQL_ENDPOINT;
const WHATSAPP_CATALOG_GRAPHQL_ENDPOINT = 'https://graph.whatsapp.com/graphql/catalog';
exports.WHATSAPP_CATALOG_GRAPHQL_ENDPOINT = WHATSAPP_CATALOG_GRAPHQL_ENDPOINT;
const WHATSAPP_CATALOG_GRAPHQL_ACCESS_TOKEN = 'WA|787118555984857|7bb1544a3599aa180ac9a3f7688ba243';
exports.WHATSAPP_CATALOG_GRAPHQL_ACCESS_TOKEN = WHATSAPP_CATALOG_GRAPHQL_ACCESS_TOKEN;

const NONCE_TIMEOUT_MS = 30000;
const INVALID_ACCESS_TOKEN = 190;
const GENERIC_FAILURE = 400;

const isFacebookGraphQLAuthError = (error) => {
    if (!(error instanceof boom_1.Boom) || !error.data) return false;
    const { httpStatus, errors } = error.data;
    if (httpStatus === 401 || httpStatus === 403) return true;
    return !!errors?.some(err => err.code === INVALID_ACCESS_TOKEN || err.code === GENERIC_FAILURE);
};
exports.isFacebookGraphQLAuthError = isFacebookGraphQLAuthError;

const makeSilentNonceRequest = () => ({
    tag: 'iq',
    attrs: { to: WABinary_1.S_WHATSAPP_NET, type: 'get', xmlns: 'fb:thrift_iq', smax_id: '118' }
});
exports.makeSilentNonceRequest = makeSilentNonceRequest;

const makeAccessTokenRequest = (nonce) => ({
    tag: 'iq',
    attrs: { to: WABinary_1.S_WHATSAPP_NET, type: 'get', xmlns: 'fb:thrift_iq', smax_id: '104' },
    content: [{ tag: 'parameters', attrs: {}, content: [{ tag: 'code', attrs: {}, content: nonce }] }]
});
exports.makeAccessTokenRequest = makeAccessTokenRequest;

const nodeText = (node) => {
    const content = node?.content;
    if (typeof content === 'string') return content;
    return content instanceof Uint8Array ? Buffer.from(content).toString('utf-8') : undefined;
};

const parseAccessTokenResponse = (node) => {
    const token = nodeText((0, WABinary_1.getBinaryNodeChild)(node, 'access_token'));
    const actorId = (0, WABinary_1.getBinaryNodeChild)(node, 'business_person')?.attrs.id;
    if (!token || !actorId) {
        throw new boom_1.Boom('Business access token response is missing access_token or business_person', { statusCode: 500 });
    }
    return { token, actorId };
};
exports.parseAccessTokenResponse = parseAccessTokenResponse;

const makeBusinessGraphQLClient = ({ query, ws, getMeId, logger, config }) => {
    let cachedToken;
    let pendingToken;
    let nonceWaiter;
    ws.on('CB:notification,type:business,wa_ad_account_nonce', (node) => {
        const nonce = nodeText((0, WABinary_1.getBinaryNodeChild)(node, 'wa_ad_account_nonce'));
        if (!nonce) {
            logger.debug('received a business token nonce without asking for it');
            return;
        }
        if (!nonceWaiter) {
            logger.debug('received a business token nonce without asking for it');
            return;
        }
        nonceWaiter(nonce);
        nonceWaiter = undefined;
    });
    const fetchNonce = async () => {
        let timer;
        const pushed = new Promise((resolve, reject) => {
            nonceWaiter = resolve;
            timer = setTimeout(() => reject(new boom_1.Boom('Timed out waiting for the business token nonce', { statusCode: 408 })), NONCE_TIMEOUT_MS);
        });
        pushed.catch(() => { });
        try {
            const result = await query(makeSilentNonceRequest());
            const status = (0, WABinary_1.getBinaryNodeChild)(result, 'result')?.attrs.status;
            if (status === 'RecoveryRequired') {
                throw new boom_1.Boom('Business access token recovery is required on the primary device', {
                    statusCode: 403,
                    data: { email: (0, WABinary_1.getBinaryNodeChild)(result, 'result')?.attrs.email }
                });
            }
            if (status !== 'Success') {
                throw new boom_1.Boom('Unexpected business nonce response', { statusCode: 500, data: result });
            }
            return await pushed;
        }
        finally {
            clearTimeout(timer);
            nonceWaiter = undefined;
        }
    };
    const acquireToken = async () => {
        for (let attempt = 0;; attempt++) {
            const nonce = await fetchNonce();
            try {
                return parseAccessTokenResponse(await query(makeAccessTokenRequest(nonce)));
            }
            catch (error) {
                if (attempt === 0 && error instanceof boom_1.Boom && error.data === 432) {
                    logger.debug('business token nonce rejected, requesting a new one');
                    continue;
                }
                throw error;
            }
        }
    };
    const getAccessToken = async () => {
        if (cachedToken) return cachedToken;
        pendingToken ??= acquireToken()
            .then(token => {
                cachedToken = token;
                return token;
            })
            .finally(() => {
                pendingToken = undefined;
            });
        return pendingToken;
    };
    const invalidateAccessToken = (token) => {
        if (cachedToken?.token === token.token) {
            cachedToken = undefined;
        }
    };
    const sendGraphQL = async (docId, accessToken, variables, { endpoint = FACEBOOK_GRAPHQL_ENDPOINT, localeKey = 'locale', includeDeviceId = true } = {}) => {
        const headers = {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Origin: Defaults_1.DEFAULT_ORIGIN,
            Referer: `${Defaults_1.DEFAULT_ORIGIN}/`
        };
        if (includeDeviceId) {
            const device = (0, WABinary_1.jidDecode)(getMeId())?.device;
            if (device) {
                headers['X-WA-Device-ID'] = String(device);
            }
        }
        const dispatcher = config.options?.dispatcher;
        const response = await (0, http_request_1.httpFetch)(endpoint, {
            method: 'POST',
            headers,
            body: JSON.stringify({ access_token: accessToken, doc_id: docId, variables, [localeKey]: 'en_US' }),
            ...(dispatcher ? { dispatcher } : { agent: config.fetchAgent ?? config.options?.agent }),
            signal: AbortSignal.timeout(60000)
        });
        let body;
        try {
            body = await response.json();
        }
        catch {
            body = undefined;
        }
        const errors = [...(body?.errors ?? []), ...(body?.error ? [body.error] : [])];
        if (!response.ok || errors.length) {
            const message = errors.map(err => err.message || `code ${err.code}`).join(', ') || response.statusText;
            throw new boom_1.Boom(`GraphQL server error: ${message}`, {
                statusCode: response.status >= 400 ? response.status : 400,
                data: { httpStatus: response.status, errors }
            });
        }
        if (body?.data === undefined || body.data === null) {
            throw new boom_1.Boom('GraphQL response is missing data', { statusCode: 500, data: body });
        }
        return body.data;
    };
    const withAccessTokenRetry = async (docId, run) => {
        for (let attempt = 0;; attempt++) {
            const token = await getAccessToken();
            try {
                return await run(token);
            }
            catch (error) {
                if (isFacebookGraphQLAuthError(error)) {
                    invalidateAccessToken(token);
                    if (attempt === 0) {
                        logger.debug({ docId }, 'business access token rejected, fetching a new one');
                        continue;
                    }
                }
                throw error;
            }
        }
    };
    const executeCatalogMutation = async (docId, input) => withAccessTokenRetry(docId, token => sendGraphQL(docId, token.token, { input: { ...input, actor_id: token.actorId } }));
    const executeCatalogOwnerQuery = async (docId, request) => withAccessTokenRetry(docId, token => sendGraphQL(docId, token.token, { request }));
    const executeCatalogQuery = async (docId, request) => sendGraphQL(docId, WHATSAPP_CATALOG_GRAPHQL_ACCESS_TOKEN, { request }, { endpoint: WHATSAPP_CATALOG_GRAPHQL_ENDPOINT, localeKey: 'lang', includeDeviceId: false });
    return {
        getAccessToken,
        invalidateAccessToken,
        executeCatalogMutation,
        executeCatalogOwnerQuery,
        executeCatalogQuery
    };
};
exports.makeBusinessGraphQLClient = makeBusinessGraphQLClient;
