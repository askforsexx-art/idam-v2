"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.headersForRedirect = exports.toHeaderRecord = void 0;

const toHeaderRecord = (headers) => {
    const entries = [];
    new Headers(headers).forEach((value, name) => entries.push([name, value]));
    return Object.fromEntries(entries);
};
exports.toHeaderRecord = toHeaderRecord;

const CREDENTIAL_HEADERS = ['authorization', 'cookie', 'proxy-authorization'];

const headersForRedirect = (headers, from, to) => {
    const next = new Headers(headers);
    if (new URL(from).origin !== new URL(to).origin) {
        CREDENTIAL_HEADERS.forEach(name => next.delete(name));
    }
    return next;
};
exports.headersForRedirect = headersForRedirect;
