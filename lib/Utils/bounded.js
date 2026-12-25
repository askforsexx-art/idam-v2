'use strict';
// Ported from xbaileys internal/bounded (MIT) — ESM->CJS transpile for IDAM's CommonJS build (batch J-11).
Object.defineProperty(exports, "__esModule", { value: true });
exports.trimObjectToLimit = exports.setBoundedObjectEntry = exports.setBoundedMapEntry = exports.resolvePositive = void 0;
const resolvePositive = (value, fallback, name = 'value') => {
    if (value === undefined || value === null) {
        return fallback;
    }
    const number = Number(value);
    if (!Number.isInteger(number) || number <= 0) {
        throw new Error(`${name} must be a positive integer`);
    }
    return number;
};
exports.resolvePositive = resolvePositive;
const setBoundedMapEntry = (map, key, value, maxEntries, onEvict) => {
    map.delete(key);
    map.set(key, value);
    while (maxEntries > 0 && map.size > maxEntries) {
        const oldest = map.entries().next().value;
        if (!oldest) {
            break;
        }
        map.delete(oldest[0]);
        onEvict?.(oldest[0], oldest[1]);
    }
};
exports.setBoundedMapEntry = setBoundedMapEntry;
const setBoundedObjectEntry = (object, key, value, maxEntries, onEvict) => {
    if (!(key in object)) {
        while (maxEntries > 0 && Object.keys(object).length >= maxEntries) {
            const oldest = Object.keys(object)[0];
            const oldValue = object[oldest];
            delete object[oldest];
            onEvict?.(oldest, oldValue);
        }
    }
    object[key] = value;
};
exports.setBoundedObjectEntry = setBoundedObjectEntry;
const trimObjectToLimit = (object, maxEntries, onEvict) => {
    while (maxEntries > 0 && Object.keys(object).length > maxEntries) {
        const oldest = Object.keys(object)[0];
        const oldValue = object[oldest];
        delete object[oldest];
        onEvict?.(oldest, oldValue);
    }
};
exports.trimObjectToLimit = trimObjectToLimit;
