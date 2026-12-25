// Ported from itsliaaa (MIT) for IDAM-Baileys. Batch J-13 leftover integration.
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PreKeyError = exports.MessageCounterError = exports.SessionError = exports.UntrustedIdentityKeyError = exports.SignalError = exports.SessionRecord = exports.SessionCipher = exports.SessionBuilder = exports.ProtocolAddress = exports.keyhelper = exports.curve = exports.crypto = void 0;
exports.crypto = __importStar(require("./crypto.js"));
exports.curve = __importStar(require("./curve.js"));
const internals_js_1 = require("./internals.js");
exports.keyhelper = { generateIdentityKeyPair: internals_js_1.generateIdentityKeyPair, generateRegistrationId: internals_js_1.generateRegistrationId, generateSignedPreKey: internals_js_1.generateSignedPreKey, generatePreKey: internals_js_1.generatePreKey };
var internals_js_2 = require("./internals.js");
Object.defineProperty(exports, "ProtocolAddress", { enumerable: true, get: function () { return __importDefault(internals_js_2).default; } });
var session_builder_js_1 = require("./session-builder.js");
Object.defineProperty(exports, "SessionBuilder", { enumerable: true, get: function () { return __importDefault(session_builder_js_1).default; } });
var session_cipher_js_1 = require("./session-cipher.js");
Object.defineProperty(exports, "SessionCipher", { enumerable: true, get: function () { return __importDefault(session_cipher_js_1).default; } });
var session_record_js_1 = require("./session-record.js");
Object.defineProperty(exports, "SessionRecord", { enumerable: true, get: function () { return __importDefault(session_record_js_1).default; } });
var internals_js_3 = require("./internals.js");
Object.defineProperty(exports, "SignalError", { enumerable: true, get: function () { return internals_js_3.SignalError; } });
Object.defineProperty(exports, "UntrustedIdentityKeyError", { enumerable: true, get: function () { return internals_js_3.UntrustedIdentityKeyError; } });
Object.defineProperty(exports, "SessionError", { enumerable: true, get: function () { return internals_js_3.SessionError; } });
Object.defineProperty(exports, "MessageCounterError", { enumerable: true, get: function () { return internals_js_3.MessageCounterError; } });
Object.defineProperty(exports, "PreKeyError", { enumerable: true, get: function () { return internals_js_3.PreKeyError; } });
