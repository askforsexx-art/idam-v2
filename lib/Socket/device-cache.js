"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.matchesDeviceRoster = exports.deviceCacheKey = void 0;
const WABinary_1 = require("../WABinary");

const deviceCacheKey = ({ user, server }) => WABinary_1.jidEncode(user, server === 'hosted.lid' ? 'lid' : server === 'hosted' || server === 'c.us' ? 's.whatsapp.net' : server);
exports.deviceCacheKey = deviceCacheKey;

const matchesDeviceRoster = (key, devices) => Array.isArray(devices) && devices.every(device => device && deviceCacheKey(device) === key);
exports.matchesDeviceRoster = matchesDeviceRoster;
