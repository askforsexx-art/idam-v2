"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.httpFetch = exports.requestWithDispatcher = exports.requestWithAgent = exports.assertUsableAgent = exports.assertUsableDispatcher = exports.getCustomGlobalDispatcher = exports.isFetchDispatcher = exports.REDIRECT_STATUSES = void 0;
const boom_1 = require("@hapi/boom");
const { Readable } = require('stream');
const headers_1 = require("./headers");

const MAX_REDIRECTS = 20;
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
exports.REDIRECT_STATUSES = REDIRECT_STATUSES;
const NULL_BODY_STATUSES = new Set([204, 205, 304]);

const isFetchDispatcher = (agent) => typeof agent?.dispatch === 'function';
exports.isFetchDispatcher = isFetchDispatcher;

const isBun = () => typeof process !== 'undefined' && process.versions?.bun !== undefined;

const getCustomGlobalDispatcher = () => {
    const candidates = [globalThis[Symbol.for('undici.globalDispatcher.1')]];
    if (isBun()) {
        const { getBuiltinModule } = process;
        candidates.push(getBuiltinModule?.('undici')?.getGlobalDispatcher?.());
    }
    return candidates.find(dispatcher => dispatcher && !['Agent', 'Dispatcher'].includes(dispatcher.constructor?.name));
};
exports.getCustomGlobalDispatcher = getCustomGlobalDispatcher;

function assertUsableDispatcher(dispatcher) {
    if (!isFetchDispatcher(dispatcher) || typeof dispatcher.request !== 'function') {
        throw new boom_1.Boom("Bun's built-in undici ignores dispatchers, so this request would skip your proxy. Pass a Node agent instead, such as HttpsProxyAgent or SocksProxyAgent, as `fetchAgent` or `options.agent`.", { statusCode: 501 });
    }
}
exports.assertUsableDispatcher = assertUsableDispatcher;

const assertUsableAgent = (agent) => {
    if (isBun() && agent && typeof agent.addRequest !== 'function') {
        assertUsableDispatcher(agent);
    }
};
exports.assertUsableAgent = assertUsableAgent;

const requestWithAgent = async (url, agent, { method, headers, body, signal }) => {
    assertUsableAgent(agent);
    const httpModule = url.protocol === 'https:' ? require('https') : require('http');
    return new Promise((resolve, reject) => {
        let settled = false;
        let responseRef;
        const request = httpModule.request(url, { method, headers, agent, signal }, response => {
            settled = true;
            responseRef = response;
            response.on('close', () => {
                if (!response.complete) {
                    request.destroy();
                }
            });
            resolve(response);
        });
        request.on('error', err => {
            if (!settled) {
                settled = true;
                reject(err);
            }
            else if (responseRef && !responseRef.destroyed) {
                responseRef.destroy(err);
            }
        });
        request.on('close', () => {
            if (!settled) {
                settled = true;
                reject(new boom_1.Boom('Request closed without a response', { statusCode: 502 }));
            }
        });
        if (body instanceof Readable) {
            body.on('error', err => request.destroy(err));
            request.on('close', () => body.destroy());
            body.pipe(request);
        }
        else {
            request.end(body);
        }
    });
};
exports.requestWithAgent = requestWithAgent;

const requestWithDispatcher = async (url, dispatcher, { method, headers, body, signal, idleTimeoutMs }) => {
    assertUsableDispatcher(dispatcher);
    const response = await dispatcher.request({
        origin: url.origin,
        path: url.pathname + url.search,
        method,
        headers,
        body,
        signal,
        headersTimeout: idleTimeoutMs,
        bodyTimeout: idleTimeoutMs
    });
    return { status: response.statusCode, headers: response.headers, body: response.body };
};
exports.requestWithDispatcher = requestWithDispatcher;

const toResponse = ({ status, headers, body }, url) => {
    const responseHeaders = new Headers();
    for (const [name, value] of Object.entries(headers)) {
        for (const item of Array.isArray(value) ? value : [value]) {
            if (item !== undefined) {
                responseHeaders.append(name, item);
            }
        }
    }
    if (NULL_BODY_STATUSES.has(status)) {
        body.resume();
    }
    const response = new Response(NULL_BODY_STATUSES.has(status) ? null : Readable.toWeb(body), {
        status,
        headers: responseHeaders
    });
    Object.defineProperty(response, 'url', { value: url.toString() });
    return response;
};

const httpFetch = async (input, { agent, dispatcher: givenDispatcher, ...init } = {}) => {
    const nodeAgent = agent && !isFetchDispatcher(agent) ? agent : undefined;
    const dispatcher = givenDispatcher ?? (nodeAgent ? undefined : agent);
    const bunDispatcher = !nodeAgent && isBun() ? (dispatcher ?? getCustomGlobalDispatcher()) : undefined;
    if (!nodeAgent && !bunDispatcher) {
        return fetch(input.toString(), { ...init, ...(dispatcher ? { dispatcher } : {}) });
    }
    let current = new URL(input.toString());
    const { origin } = current;
    let headers = new Headers(init.headers);
    let method = init.method?.toUpperCase() ?? 'GET';
    let body = init.body ?? undefined;
    for (let redirects = 0;; redirects++) {
        const request = {
            method,
            headers: (0, headers_1.toHeaderRecord)(headers),
            body,
            signal: init.signal ?? undefined
        };
        let response;
        if (nodeAgent) {
            const message = await requestWithAgent(current, nodeAgent, request);
            response = { status: message.statusCode ?? 0, headers: message.headers, body: message };
        }
        else {
            response = await requestWithDispatcher(current, bunDispatcher, request);
        }
        const locationHeader = response.headers.location;
        const location = Array.isArray(locationHeader) ? locationHeader[0] : locationHeader;
        if (init.redirect === 'manual' || !REDIRECT_STATUSES.has(response.status) || !location) {
            return toResponse(response, current);
        }
        response.body.resume();
        if (init.redirect === 'error') {
            throw new boom_1.Boom(`Unexpected redirect from ${origin}`, { statusCode: 400 });
        }
        if (redirects >= MAX_REDIRECTS) {
            throw new boom_1.Boom(`Too many redirects fetching ${origin}`, { statusCode: 400 });
        }
        const next = new URL(location, current);
        headers = (0, headers_1.headersForRedirect)(headers, current, next);
        current = next;
        const becomesGet = response.status === 303 || (method === 'POST' && [301, 302].includes(response.status));
        if (becomesGet && method !== 'HEAD') {
            method = 'GET';
            body = undefined;
            headers.delete('content-type');
            headers.delete('content-length');
        }
    }
};
exports.httpFetch = httpFetch;
