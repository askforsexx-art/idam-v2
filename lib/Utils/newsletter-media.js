"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isSameNewsletterUpload = exports.registerNewsletterMediaHandle = exports.newsletterMediaHandles = void 0;

const newsletterMediaHandles = new WeakMap();
exports.newsletterMediaHandles = newsletterMediaHandles;

const uploadPaths = (payload) => ({
    directPath: 'directPath' in payload ? payload.directPath : undefined,
    url: 'url' in payload ? payload.url : undefined
});

const registerNewsletterMediaHandle = (payload, handle) => {
    newsletterMediaHandles.set(payload, { handle, ...uploadPaths(payload) });
};
exports.registerNewsletterMediaHandle = registerNewsletterMediaHandle;

const isSameNewsletterUpload = (entry, payload) => {
    const { directPath, url } = uploadPaths(payload);
    return (!!(entry.directPath || entry.url) &&
        (entry.directPath ?? undefined) === (directPath ?? undefined) &&
        (entry.url ?? undefined) === (url ?? undefined));
};
exports.isSameNewsletterUpload = isSameNewsletterUpload;
