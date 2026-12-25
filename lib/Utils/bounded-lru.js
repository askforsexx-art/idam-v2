'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeBoundedLRU = void 0;
const { LRUCache } = require('lru-cache');
const countEntry = () => 1;
const makeBoundedLRU = (maxEntries, options) => new LRUCache({ ...options, maxSize: maxEntries, sizeCalculation: countEntry });
exports.makeBoundedLRU = makeBoundedLRU;
