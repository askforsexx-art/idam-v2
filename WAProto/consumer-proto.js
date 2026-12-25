/*eslint-disable block-scoped-var, id-length, no-control-regex, no-magic-numbers, no-mixed-operators, no-prototype-builtins, no-redeclare, no-shadow, no-var, sort-vars, default-case, jsdoc/require-param*/
"use strict";

var $protobuf = require("protobufjs/minimal");

// Common aliases
var $Reader = $protobuf.Reader, $Writer = $protobuf.Writer, $util = $protobuf.util;
var $Object = $util.global.Object, $undefined = $util.global.undefined, $Error = $util.global.Error, $RangeError = $util.global.RangeError, $TypeError = $util.global.TypeError, $Boolean = $util.global.Boolean, $Array = $util.global.Array, $String = $util.global.String, $parseInt = $util.global.parseInt, $BigInt = $util.global.BigInt, $Number = $util.global.Number, $isFinite = $util.global.isFinite;

// Exported root namespace
var $root = $protobuf.roots["default"] || ($protobuf.roots["default"] = {});

$root.proto = (function() {

    /**
     * Namespace proto.
     * @exports proto
     * @namespace
     */
    var proto = $root.proto || {}; // J-11: merge into existing namespace instead of replacing it

    proto.ConsumerApplication = (function() {

        /**
         * Properties of a ConsumerApplication.
         * @typedef {Object} proto.ConsumerApplication.$Properties
         * @property {proto.ConsumerApplication.Payload.$Properties|null} [payload] ConsumerApplication payload
         * @property {proto.ConsumerApplication.Metadata.$Properties|null} [metadata] ConsumerApplication metadata
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a ConsumerApplication.
         * @memberof proto
         * @interface IConsumerApplication
         * @augments proto.ConsumerApplication.$Properties
         * @deprecated Use proto.ConsumerApplication.$Properties instead.
         */

        /**
         * Shape of a ConsumerApplication.
         * @typedef {{
         *   payload?: proto.ConsumerApplication.Payload.$Shape|null;
         *   metadata?: proto.ConsumerApplication.Metadata.$Shape|null;
         *   $unknowns?: Array.<Uint8Array>;
         * }} proto.ConsumerApplication.$Shape
         */

        /**
         * Constructs a new ConsumerApplication.
         * @memberof proto
         * @classdesc Represents a ConsumerApplication.
         * @constructor
         * @param {proto.ConsumerApplication.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        var ConsumerApplication = function (properties) {
            if (properties)
                for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * ConsumerApplication payload.
         * @member {proto.ConsumerApplication.Payload.$Properties|null|undefined} payload
         * @memberof proto.ConsumerApplication
         * @instance
         */
        ConsumerApplication.prototype.payload = null;

        /**
         * ConsumerApplication metadata.
         * @member {proto.ConsumerApplication.Metadata.$Properties|null|undefined} metadata
         * @memberof proto.ConsumerApplication
         * @instance
         */
        ConsumerApplication.prototype.metadata = null;

        // OneOf field names bound to virtual getters and setters
        var $oneOfFields;

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(ConsumerApplication.prototype, "_payload", {
            get: $util.oneOfGetter($oneOfFields = ["payload"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(ConsumerApplication.prototype, "_metadata", {
            get: $util.oneOfGetter($oneOfFields = ["metadata"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new ConsumerApplication instance using the specified properties.
         * @function create
         * @memberof proto.ConsumerApplication
         * @static
         * @param {proto.ConsumerApplication.$Properties=} [properties] Properties to set
         * @returns {proto.ConsumerApplication} ConsumerApplication instance
         * @type {{
         *   (properties: proto.ConsumerApplication.$Shape): proto.ConsumerApplication & proto.ConsumerApplication.$Shape;
         *   (properties?: proto.ConsumerApplication.$Properties): proto.ConsumerApplication;
         * }}
         */
        ConsumerApplication.create = function(properties) {
            return new ConsumerApplication(properties);
        };

        /**
         * Encodes the specified ConsumerApplication message. Does not implicitly {@link proto.ConsumerApplication.verify|verify} messages.
         * @function encode
         * @memberof proto.ConsumerApplication
         * @static
         * @param {proto.ConsumerApplication.$Properties} message ConsumerApplication message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ConsumerApplication.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.payload != null && $Object.hasOwnProperty.call(message, "payload"))
                $root.proto.ConsumerApplication.Payload.encode(message.payload, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
            if (message.metadata != null && $Object.hasOwnProperty.call(message, "metadata"))
                $root.proto.ConsumerApplication.Metadata.encode(message.metadata, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (var i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified ConsumerApplication message, length delimited. Does not implicitly {@link proto.ConsumerApplication.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.ConsumerApplication
         * @static
         * @param {proto.ConsumerApplication.$Properties} message ConsumerApplication message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ConsumerApplication.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a ConsumerApplication message from the specified reader or buffer.
         * @function decode
         * @memberof proto.ConsumerApplication
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {proto.ConsumerApplication & proto.ConsumerApplication.$Shape} ConsumerApplication
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ConsumerApplication.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            var end, message;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.proto.ConsumerApplication();
            while (reader.pos < end) {
                var start = reader.pos;
                var tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                var wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        message.payload = $root.proto.ConsumerApplication.Payload.decode(reader, reader.size(), $undefined, _depth + 1, message.payload);
                        message._payload = "payload";
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        message.metadata = $root.proto.ConsumerApplication.Metadata.decode(reader, reader.size(), $undefined, _depth + 1, message.metadata);
                        message._metadata = "metadata";
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a ConsumerApplication message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.ConsumerApplication
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.ConsumerApplication & proto.ConsumerApplication.$Shape} ConsumerApplication
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ConsumerApplication.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a ConsumerApplication message.
         * @function verify
         * @memberof proto.ConsumerApplication
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ConsumerApplication.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            var properties = {};
            if (message.payload != null && $Object.hasOwnProperty.call(message, "payload")) {
                properties._payload = 1;
                {
                    var error = $root.proto.ConsumerApplication.Payload.verify(message.payload, _depth + 1);
                    if (error)
                        return "payload." + error;
                }
            }
            if (message.metadata != null && $Object.hasOwnProperty.call(message, "metadata")) {
                properties._metadata = 1;
                {
                    var error = $root.proto.ConsumerApplication.Metadata.verify(message.metadata, _depth + 1);
                    if (error)
                        return "metadata." + error;
                }
            }
            return null;
        };

        /**
         * Creates a ConsumerApplication message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.ConsumerApplication
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {proto.ConsumerApplication} ConsumerApplication
         */
        ConsumerApplication.fromObject = function (object, _depth) {
            if (object instanceof $root.proto.ConsumerApplication)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".proto.ConsumerApplication: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            var message = new $root.proto.ConsumerApplication();
            if (object.payload != null) {
                if (!$util.isObject(object.payload))
                    throw $TypeError(".proto.ConsumerApplication.payload: object expected");
                message.payload = $root.proto.ConsumerApplication.Payload.fromObject(object.payload, _depth + 1);
            }
            if (object.metadata != null) {
                if (!$util.isObject(object.metadata))
                    throw $TypeError(".proto.ConsumerApplication.metadata: object expected");
                message.metadata = $root.proto.ConsumerApplication.Metadata.fromObject(object.metadata, _depth + 1);
            }
            return message;
        };

        /**
         * Creates a plain object from a ConsumerApplication message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.ConsumerApplication
         * @static
         * @param {proto.ConsumerApplication} message ConsumerApplication
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ConsumerApplication.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            var object = {};
            if (message.payload != null && $Object.hasOwnProperty.call(message, "payload"))
                object.payload = $root.proto.ConsumerApplication.Payload.toObject(message.payload, options, _depth + 1);
            if (message.metadata != null && $Object.hasOwnProperty.call(message, "metadata"))
                object.metadata = $root.proto.ConsumerApplication.Metadata.toObject(message.metadata, options, _depth + 1);
            return object;
        };

        /**
         * Converts this ConsumerApplication to JSON.
         * @function toJSON
         * @memberof proto.ConsumerApplication
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ConsumerApplication.prototype.toJSON = function() {
            return ConsumerApplication.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for ConsumerApplication
         * @function getTypeUrl
         * @memberof proto.ConsumerApplication
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        ConsumerApplication.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/proto.ConsumerApplication";
        };

        ConsumerApplication.ApplicationData = (function() {

            /**
             * Properties of an ApplicationData.
             * @typedef {Object} proto.ConsumerApplication.ApplicationData.$Properties
             * @property {proto.ConsumerApplication.RevokeMessage.$Properties|null} [revoke] ApplicationData revoke
             * @property {"revoke"} [applicationContent] ApplicationData applicationContent
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of an ApplicationData.
             * @memberof proto.ConsumerApplication
             * @interface IApplicationData
             * @augments proto.ConsumerApplication.ApplicationData.$Properties
             * @deprecated Use proto.ConsumerApplication.ApplicationData.$Properties instead.
             */

            /**
             * Narrowed shape of an ApplicationData.
             * @typedef {{
             *   revoke?: proto.ConsumerApplication.RevokeMessage.$Shape|null;
             *   $unknowns?: Array.<Uint8Array>;
             * } & (
             *   ({ applicationContent?: undefined; revoke?: null }|{ applicationContent?: "revoke"; revoke: proto.ConsumerApplication.RevokeMessage.$Shape })
             * )} proto.ConsumerApplication.ApplicationData.$Shape
             */

            /**
             * Constructs a new ApplicationData.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents an ApplicationData.
             * @constructor
             * @param {proto.ConsumerApplication.ApplicationData.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var ApplicationData = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * ApplicationData revoke.
             * @member {proto.ConsumerApplication.RevokeMessage.$Properties|null|undefined} revoke
             * @memberof proto.ConsumerApplication.ApplicationData
             * @instance
             */
            ApplicationData.prototype.revoke = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            /**
             * ApplicationData applicationContent.
             * @member {"revoke"|undefined} applicationContent
             * @memberof proto.ConsumerApplication.ApplicationData
             * @instance
             */
            $Object.defineProperty(ApplicationData.prototype, "applicationContent", {
                get: $util.oneOfGetter($oneOfFields = ["revoke"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new ApplicationData instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.ApplicationData
             * @static
             * @param {proto.ConsumerApplication.ApplicationData.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.ApplicationData} ApplicationData instance
             * @type {{
             *   (properties: proto.ConsumerApplication.ApplicationData.$Shape): proto.ConsumerApplication.ApplicationData & proto.ConsumerApplication.ApplicationData.$Shape;
             *   (properties?: proto.ConsumerApplication.ApplicationData.$Properties): proto.ConsumerApplication.ApplicationData;
             * }}
             */
            ApplicationData.create = function(properties) {
                return new ApplicationData(properties);
            };

            /**
             * Encodes the specified ApplicationData message. Does not implicitly {@link proto.ConsumerApplication.ApplicationData.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.ApplicationData
             * @static
             * @param {proto.ConsumerApplication.ApplicationData.$Properties} message ApplicationData message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ApplicationData.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.revoke != null && $Object.hasOwnProperty.call(message, "revoke"))
                    $root.proto.ConsumerApplication.RevokeMessage.encode(message.revoke, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified ApplicationData message, length delimited. Does not implicitly {@link proto.ConsumerApplication.ApplicationData.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.ApplicationData
             * @static
             * @param {proto.ConsumerApplication.ApplicationData.$Properties} message ApplicationData message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ApplicationData.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes an ApplicationData message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.ApplicationData
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.ApplicationData & proto.ConsumerApplication.ApplicationData.$Shape} ApplicationData
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ApplicationData.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.ApplicationData();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.revoke = $root.proto.ConsumerApplication.RevokeMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.revoke);
                            message.applicationContent = "revoke";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes an ApplicationData message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.ApplicationData
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.ApplicationData & proto.ConsumerApplication.ApplicationData.$Shape} ApplicationData
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ApplicationData.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies an ApplicationData message.
             * @function verify
             * @memberof proto.ConsumerApplication.ApplicationData
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            ApplicationData.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.revoke != null && $Object.hasOwnProperty.call(message, "revoke")) {
                    properties.applicationContent = 1;
                    {
                        var error = $root.proto.ConsumerApplication.RevokeMessage.verify(message.revoke, _depth + 1);
                        if (error)
                            return "revoke." + error;
                    }
                }
                return null;
            };

            /**
             * Creates an ApplicationData message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.ApplicationData
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.ApplicationData} ApplicationData
             */
            ApplicationData.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.ApplicationData)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.ApplicationData: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.ApplicationData();
                if (object.revoke != null) {
                    if (!$util.isObject(object.revoke))
                        throw $TypeError(".proto.ConsumerApplication.ApplicationData.revoke: object expected");
                    message.revoke = $root.proto.ConsumerApplication.RevokeMessage.fromObject(object.revoke, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from an ApplicationData message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.ApplicationData
             * @static
             * @param {proto.ConsumerApplication.ApplicationData} message ApplicationData
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            ApplicationData.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.revoke != null && $Object.hasOwnProperty.call(message, "revoke")) {
                    object.revoke = $root.proto.ConsumerApplication.RevokeMessage.toObject(message.revoke, options, _depth + 1);
                    if (options.oneofs)
                        object.applicationContent = "revoke";
                }
                return object;
            };

            /**
             * Converts this ApplicationData to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.ApplicationData
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            ApplicationData.prototype.toJSON = function() {
                return ApplicationData.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for ApplicationData
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.ApplicationData
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            ApplicationData.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.ApplicationData";
            };

            return ApplicationData;
        })();

        ConsumerApplication.AudioMessage = (function() {

            /**
             * Properties of an AudioMessage.
             * @typedef {Object} proto.ConsumerApplication.AudioMessage.$Properties
             * @property {proto.SubProtocol.$Properties|null} [audio] AudioMessage audio
             * @property {boolean|null} [ptt] AudioMessage ptt
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of an AudioMessage.
             * @memberof proto.ConsumerApplication
             * @interface IAudioMessage
             * @augments proto.ConsumerApplication.AudioMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.AudioMessage.$Properties instead.
             */

            /**
             * Shape of an AudioMessage.
             * @typedef {proto.ConsumerApplication.AudioMessage.$Properties} proto.ConsumerApplication.AudioMessage.$Shape
             */

            /**
             * Constructs a new AudioMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents an AudioMessage.
             * @constructor
             * @param {proto.ConsumerApplication.AudioMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var AudioMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * AudioMessage audio.
             * @member {proto.SubProtocol.$Properties|null|undefined} audio
             * @memberof proto.ConsumerApplication.AudioMessage
             * @instance
             */
            AudioMessage.prototype.audio = null;

            /**
             * AudioMessage ptt.
             * @member {boolean|null|undefined} ptt
             * @memberof proto.ConsumerApplication.AudioMessage
             * @instance
             */
            AudioMessage.prototype.ptt = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(AudioMessage.prototype, "_audio", {
                get: $util.oneOfGetter($oneOfFields = ["audio"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(AudioMessage.prototype, "_ptt", {
                get: $util.oneOfGetter($oneOfFields = ["ptt"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new AudioMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.AudioMessage
             * @static
             * @param {proto.ConsumerApplication.AudioMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.AudioMessage} AudioMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.AudioMessage.$Shape): proto.ConsumerApplication.AudioMessage & proto.ConsumerApplication.AudioMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.AudioMessage.$Properties): proto.ConsumerApplication.AudioMessage;
             * }}
             */
            AudioMessage.create = function(properties) {
                return new AudioMessage(properties);
            };

            /**
             * Encodes the specified AudioMessage message. Does not implicitly {@link proto.ConsumerApplication.AudioMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.AudioMessage
             * @static
             * @param {proto.ConsumerApplication.AudioMessage.$Properties} message AudioMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            AudioMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.audio != null && $Object.hasOwnProperty.call(message, "audio"))
                    $root.proto.SubProtocol.encode(message.audio, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.ptt != null && $Object.hasOwnProperty.call(message, "ptt"))
                    writer.uint32(/* id 2, wireType 0 =*/16).bool(message.ptt);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified AudioMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.AudioMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.AudioMessage
             * @static
             * @param {proto.ConsumerApplication.AudioMessage.$Properties} message AudioMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            AudioMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes an AudioMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.AudioMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.AudioMessage & proto.ConsumerApplication.AudioMessage.$Shape} AudioMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            AudioMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.AudioMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.audio = $root.proto.SubProtocol.decode(reader, reader.size(), $undefined, _depth + 1, message.audio);
                            message._audio = "audio";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 0)
                                break;
                            message.ptt = reader.bool();
                            message._ptt = "ptt";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes an AudioMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.AudioMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.AudioMessage & proto.ConsumerApplication.AudioMessage.$Shape} AudioMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            AudioMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies an AudioMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.AudioMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            AudioMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.audio != null && $Object.hasOwnProperty.call(message, "audio")) {
                    properties._audio = 1;
                    {
                        var error = $root.proto.SubProtocol.verify(message.audio, _depth + 1);
                        if (error)
                            return "audio." + error;
                    }
                }
                if (message.ptt != null && $Object.hasOwnProperty.call(message, "ptt")) {
                    properties._ptt = 1;
                    if (typeof message.ptt !== "boolean")
                        return "ptt: boolean expected";
                }
                return null;
            };

            /**
             * Creates an AudioMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.AudioMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.AudioMessage} AudioMessage
             */
            AudioMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.AudioMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.AudioMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.AudioMessage();
                if (object.audio != null) {
                    if (!$util.isObject(object.audio))
                        throw $TypeError(".proto.ConsumerApplication.AudioMessage.audio: object expected");
                    message.audio = $root.proto.SubProtocol.fromObject(object.audio, _depth + 1);
                }
                if (object.ptt != null)
                    message.ptt = $Boolean(object.ptt);
                return message;
            };

            /**
             * Creates a plain object from an AudioMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.AudioMessage
             * @static
             * @param {proto.ConsumerApplication.AudioMessage} message AudioMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            AudioMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.audio != null && $Object.hasOwnProperty.call(message, "audio"))
                    object.audio = $root.proto.SubProtocol.toObject(message.audio, options, _depth + 1);
                if (message.ptt != null && $Object.hasOwnProperty.call(message, "ptt"))
                    object.ptt = message.ptt;
                return object;
            };

            /**
             * Converts this AudioMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.AudioMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            AudioMessage.prototype.toJSON = function() {
                return AudioMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for AudioMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.AudioMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            AudioMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.AudioMessage";
            };

            return AudioMessage;
        })();

        ConsumerApplication.ContactMessage = (function() {

            /**
             * Properties of a ContactMessage.
             * @typedef {Object} proto.ConsumerApplication.ContactMessage.$Properties
             * @property {proto.SubProtocol.$Properties|null} [contact] ContactMessage contact
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a ContactMessage.
             * @memberof proto.ConsumerApplication
             * @interface IContactMessage
             * @augments proto.ConsumerApplication.ContactMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.ContactMessage.$Properties instead.
             */

            /**
             * Shape of a ContactMessage.
             * @typedef {proto.ConsumerApplication.ContactMessage.$Properties} proto.ConsumerApplication.ContactMessage.$Shape
             */

            /**
             * Constructs a new ContactMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a ContactMessage.
             * @constructor
             * @param {proto.ConsumerApplication.ContactMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var ContactMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * ContactMessage contact.
             * @member {proto.SubProtocol.$Properties|null|undefined} contact
             * @memberof proto.ConsumerApplication.ContactMessage
             * @instance
             */
            ContactMessage.prototype.contact = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ContactMessage.prototype, "_contact", {
                get: $util.oneOfGetter($oneOfFields = ["contact"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new ContactMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.ContactMessage
             * @static
             * @param {proto.ConsumerApplication.ContactMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.ContactMessage} ContactMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.ContactMessage.$Shape): proto.ConsumerApplication.ContactMessage & proto.ConsumerApplication.ContactMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.ContactMessage.$Properties): proto.ConsumerApplication.ContactMessage;
             * }}
             */
            ContactMessage.create = function(properties) {
                return new ContactMessage(properties);
            };

            /**
             * Encodes the specified ContactMessage message. Does not implicitly {@link proto.ConsumerApplication.ContactMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.ContactMessage
             * @static
             * @param {proto.ConsumerApplication.ContactMessage.$Properties} message ContactMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ContactMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.contact != null && $Object.hasOwnProperty.call(message, "contact"))
                    $root.proto.SubProtocol.encode(message.contact, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified ContactMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.ContactMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.ContactMessage
             * @static
             * @param {proto.ConsumerApplication.ContactMessage.$Properties} message ContactMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ContactMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a ContactMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.ContactMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.ContactMessage & proto.ConsumerApplication.ContactMessage.$Shape} ContactMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ContactMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.ContactMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.contact = $root.proto.SubProtocol.decode(reader, reader.size(), $undefined, _depth + 1, message.contact);
                            message._contact = "contact";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a ContactMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.ContactMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.ContactMessage & proto.ConsumerApplication.ContactMessage.$Shape} ContactMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ContactMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a ContactMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.ContactMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            ContactMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.contact != null && $Object.hasOwnProperty.call(message, "contact")) {
                    properties._contact = 1;
                    {
                        var error = $root.proto.SubProtocol.verify(message.contact, _depth + 1);
                        if (error)
                            return "contact." + error;
                    }
                }
                return null;
            };

            /**
             * Creates a ContactMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.ContactMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.ContactMessage} ContactMessage
             */
            ContactMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.ContactMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.ContactMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.ContactMessage();
                if (object.contact != null) {
                    if (!$util.isObject(object.contact))
                        throw $TypeError(".proto.ConsumerApplication.ContactMessage.contact: object expected");
                    message.contact = $root.proto.SubProtocol.fromObject(object.contact, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from a ContactMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.ContactMessage
             * @static
             * @param {proto.ConsumerApplication.ContactMessage} message ContactMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            ContactMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.contact != null && $Object.hasOwnProperty.call(message, "contact"))
                    object.contact = $root.proto.SubProtocol.toObject(message.contact, options, _depth + 1);
                return object;
            };

            /**
             * Converts this ContactMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.ContactMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            ContactMessage.prototype.toJSON = function() {
                return ContactMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for ContactMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.ContactMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            ContactMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.ContactMessage";
            };

            return ContactMessage;
        })();

        ConsumerApplication.ContactsArrayMessage = (function() {

            /**
             * Properties of a ContactsArrayMessage.
             * @typedef {Object} proto.ConsumerApplication.ContactsArrayMessage.$Properties
             * @property {string|null} [displayName] ContactsArrayMessage displayName
             * @property {Array.<proto.ConsumerApplication.ContactMessage.$Properties>|null} [contacts] ContactsArrayMessage contacts
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a ContactsArrayMessage.
             * @memberof proto.ConsumerApplication
             * @interface IContactsArrayMessage
             * @augments proto.ConsumerApplication.ContactsArrayMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.ContactsArrayMessage.$Properties instead.
             */

            /**
             * Shape of a ContactsArrayMessage.
             * @typedef {proto.ConsumerApplication.ContactsArrayMessage.$Properties} proto.ConsumerApplication.ContactsArrayMessage.$Shape
             */

            /**
             * Constructs a new ContactsArrayMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a ContactsArrayMessage.
             * @constructor
             * @param {proto.ConsumerApplication.ContactsArrayMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var ContactsArrayMessage = function (properties) {
                this.contacts = [];
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * ContactsArrayMessage displayName.
             * @member {string|null|undefined} displayName
             * @memberof proto.ConsumerApplication.ContactsArrayMessage
             * @instance
             */
            ContactsArrayMessage.prototype.displayName = null;

            /**
             * ContactsArrayMessage contacts.
             * @member {Array.<proto.ConsumerApplication.ContactMessage.$Properties>} contacts
             * @memberof proto.ConsumerApplication.ContactsArrayMessage
             * @instance
             */
            ContactsArrayMessage.prototype.contacts = $util.emptyArray;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ContactsArrayMessage.prototype, "_displayName", {
                get: $util.oneOfGetter($oneOfFields = ["displayName"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new ContactsArrayMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.ContactsArrayMessage
             * @static
             * @param {proto.ConsumerApplication.ContactsArrayMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.ContactsArrayMessage} ContactsArrayMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.ContactsArrayMessage.$Shape): proto.ConsumerApplication.ContactsArrayMessage & proto.ConsumerApplication.ContactsArrayMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.ContactsArrayMessage.$Properties): proto.ConsumerApplication.ContactsArrayMessage;
             * }}
             */
            ContactsArrayMessage.create = function(properties) {
                return new ContactsArrayMessage(properties);
            };

            /**
             * Encodes the specified ContactsArrayMessage message. Does not implicitly {@link proto.ConsumerApplication.ContactsArrayMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.ContactsArrayMessage
             * @static
             * @param {proto.ConsumerApplication.ContactsArrayMessage.$Properties} message ContactsArrayMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ContactsArrayMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.displayName != null && $Object.hasOwnProperty.call(message, "displayName"))
                    writer.uint32(/* id 1, wireType 2 =*/10).string(message.displayName);
                if (message.contacts != null && message.contacts.length)
                    for (var i = 0; i < message.contacts.length; ++i)
                        $root.proto.ConsumerApplication.ContactMessage.encode(message.contacts[i], writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified ContactsArrayMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.ContactsArrayMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.ContactsArrayMessage
             * @static
             * @param {proto.ConsumerApplication.ContactsArrayMessage.$Properties} message ContactsArrayMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ContactsArrayMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a ContactsArrayMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.ContactsArrayMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.ContactsArrayMessage & proto.ConsumerApplication.ContactsArrayMessage.$Shape} ContactsArrayMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ContactsArrayMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.ContactsArrayMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.displayName = reader.stringVerify();
                            message._displayName = "displayName";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            if (!(message.contacts && message.contacts.length))
                                message.contacts = [];
                            message.contacts.push($root.proto.ConsumerApplication.ContactMessage.decode(reader, reader.size(), $undefined, _depth + 1));
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a ContactsArrayMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.ContactsArrayMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.ContactsArrayMessage & proto.ConsumerApplication.ContactsArrayMessage.$Shape} ContactsArrayMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ContactsArrayMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a ContactsArrayMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.ContactsArrayMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            ContactsArrayMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.displayName != null && $Object.hasOwnProperty.call(message, "displayName")) {
                    properties._displayName = 1;
                    if (!$util.isString(message.displayName))
                        return "displayName: string expected";
                }
                if (message.contacts != null && $Object.hasOwnProperty.call(message, "contacts")) {
                    if (!$Array.isArray(message.contacts))
                        return "contacts: array expected";
                    for (var i = 0; i < message.contacts.length; ++i) {
                        var error = $root.proto.ConsumerApplication.ContactMessage.verify(message.contacts[i], _depth + 1);
                        if (error)
                            return "contacts." + error;
                    }
                }
                return null;
            };

            /**
             * Creates a ContactsArrayMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.ContactsArrayMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.ContactsArrayMessage} ContactsArrayMessage
             */
            ContactsArrayMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.ContactsArrayMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.ContactsArrayMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.ContactsArrayMessage();
                if (object.displayName != null)
                    message.displayName = $String(object.displayName);
                if (object.contacts) {
                    if (!$Array.isArray(object.contacts))
                        throw $TypeError(".proto.ConsumerApplication.ContactsArrayMessage.contacts: array expected");
                    message.contacts = $Array(object.contacts.length);
                    for (var i = 0; i < object.contacts.length; ++i) {
                        if (!$util.isObject(object.contacts[i]))
                            throw $TypeError(".proto.ConsumerApplication.ContactsArrayMessage.contacts: object expected");
                        message.contacts[i] = $root.proto.ConsumerApplication.ContactMessage.fromObject(object.contacts[i], _depth + 1);
                    }
                }
                return message;
            };

            /**
             * Creates a plain object from a ContactsArrayMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.ContactsArrayMessage
             * @static
             * @param {proto.ConsumerApplication.ContactsArrayMessage} message ContactsArrayMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            ContactsArrayMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (options.arrays || options.defaults)
                    object.contacts = [];
                if (message.displayName != null && $Object.hasOwnProperty.call(message, "displayName"))
                    object.displayName = message.displayName;
                if (message.contacts && message.contacts.length) {
                    object.contacts = $Array(message.contacts.length);
                    for (var j = 0; j < message.contacts.length; ++j)
                        object.contacts[j] = $root.proto.ConsumerApplication.ContactMessage.toObject(message.contacts[j], options, _depth + 1);
                }
                return object;
            };

            /**
             * Converts this ContactsArrayMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.ContactsArrayMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            ContactsArrayMessage.prototype.toJSON = function() {
                return ContactsArrayMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for ContactsArrayMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.ContactsArrayMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            ContactsArrayMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.ContactsArrayMessage";
            };

            return ContactsArrayMessage;
        })();

        ConsumerApplication.Content = (function() {

            /**
             * Properties of a Content.
             * @typedef {Object} proto.ConsumerApplication.Content.$Properties
             * @property {proto.MessageText.$Properties|null} [messageText] Content messageText
             * @property {proto.ConsumerApplication.ImageMessage.$Properties|null} [imageMessage] Content imageMessage
             * @property {proto.ConsumerApplication.ContactMessage.$Properties|null} [contactMessage] Content contactMessage
             * @property {proto.ConsumerApplication.LocationMessage.$Properties|null} [locationMessage] Content locationMessage
             * @property {proto.ConsumerApplication.ExtendedTextMessage.$Properties|null} [extendedTextMessage] Content extendedTextMessage
             * @property {proto.ConsumerApplication.StatusTextMesage.$Properties|null} [statusTextMessage] Content statusTextMessage
             * @property {proto.ConsumerApplication.DocumentMessage.$Properties|null} [documentMessage] Content documentMessage
             * @property {proto.ConsumerApplication.AudioMessage.$Properties|null} [audioMessage] Content audioMessage
             * @property {proto.ConsumerApplication.VideoMessage.$Properties|null} [videoMessage] Content videoMessage
             * @property {proto.ConsumerApplication.ContactsArrayMessage.$Properties|null} [contactsArrayMessage] Content contactsArrayMessage
             * @property {proto.ConsumerApplication.LiveLocationMessage.$Properties|null} [liveLocationMessage] Content liveLocationMessage
             * @property {proto.ConsumerApplication.StickerMessage.$Properties|null} [stickerMessage] Content stickerMessage
             * @property {proto.ConsumerApplication.GroupInviteMessage.$Properties|null} [groupInviteMessage] Content groupInviteMessage
             * @property {proto.ConsumerApplication.ViewOnceMessage.$Properties|null} [viewOnceMessage] Content viewOnceMessage
             * @property {proto.ConsumerApplication.ReactionMessage.$Properties|null} [reactionMessage] Content reactionMessage
             * @property {proto.ConsumerApplication.PollCreationMessage.$Properties|null} [pollCreationMessage] Content pollCreationMessage
             * @property {proto.ConsumerApplication.PollUpdateMessage.$Properties|null} [pollUpdateMessage] Content pollUpdateMessage
             * @property {proto.ConsumerApplication.EditMessage.$Properties|null} [editMessage] Content editMessage
             * @property {"messageText"|"imageMessage"|"contactMessage"|"locationMessage"|"extendedTextMessage"|"statusTextMessage"|"documentMessage"|"audioMessage"|"videoMessage"|"contactsArrayMessage"|"liveLocationMessage"|"stickerMessage"|"groupInviteMessage"|"viewOnceMessage"|"reactionMessage"|"pollCreationMessage"|"pollUpdateMessage"|"editMessage"} [content] Content content
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a Content.
             * @memberof proto.ConsumerApplication
             * @interface IContent
             * @augments proto.ConsumerApplication.Content.$Properties
             * @deprecated Use proto.ConsumerApplication.Content.$Properties instead.
             */

            /**
             * Narrowed shape of a Content.
             * @typedef {{
             *   messageText?: proto.MessageText.$Shape|null;
             *   imageMessage?: proto.ConsumerApplication.ImageMessage.$Shape|null;
             *   contactMessage?: proto.ConsumerApplication.ContactMessage.$Shape|null;
             *   locationMessage?: proto.ConsumerApplication.LocationMessage.$Shape|null;
             *   extendedTextMessage?: proto.ConsumerApplication.ExtendedTextMessage.$Shape|null;
             *   statusTextMessage?: proto.ConsumerApplication.StatusTextMesage.$Shape|null;
             *   documentMessage?: proto.ConsumerApplication.DocumentMessage.$Shape|null;
             *   audioMessage?: proto.ConsumerApplication.AudioMessage.$Shape|null;
             *   videoMessage?: proto.ConsumerApplication.VideoMessage.$Shape|null;
             *   contactsArrayMessage?: proto.ConsumerApplication.ContactsArrayMessage.$Shape|null;
             *   liveLocationMessage?: proto.ConsumerApplication.LiveLocationMessage.$Shape|null;
             *   stickerMessage?: proto.ConsumerApplication.StickerMessage.$Shape|null;
             *   groupInviteMessage?: proto.ConsumerApplication.GroupInviteMessage.$Shape|null;
             *   viewOnceMessage?: proto.ConsumerApplication.ViewOnceMessage.$Shape|null;
             *   reactionMessage?: proto.ConsumerApplication.ReactionMessage.$Shape|null;
             *   pollCreationMessage?: proto.ConsumerApplication.PollCreationMessage.$Shape|null;
             *   pollUpdateMessage?: proto.ConsumerApplication.PollUpdateMessage.$Shape|null;
             *   editMessage?: proto.ConsumerApplication.EditMessage.$Shape|null;
             *   $unknowns?: Array.<Uint8Array>;
             * } & (
             *   ({ content?: undefined; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "messageText"; messageText: proto.MessageText.$Shape; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "imageMessage"; messageText?: null; imageMessage: proto.ConsumerApplication.ImageMessage.$Shape; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "contactMessage"; messageText?: null; imageMessage?: null; contactMessage: proto.ConsumerApplication.ContactMessage.$Shape; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "locationMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage: proto.ConsumerApplication.LocationMessage.$Shape; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "extendedTextMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage: proto.ConsumerApplication.ExtendedTextMessage.$Shape; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "statusTextMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage: proto.ConsumerApplication.StatusTextMesage.$Shape; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "documentMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage: proto.ConsumerApplication.DocumentMessage.$Shape; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "audioMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage: proto.ConsumerApplication.AudioMessage.$Shape; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "videoMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage: proto.ConsumerApplication.VideoMessage.$Shape; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "contactsArrayMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage: proto.ConsumerApplication.ContactsArrayMessage.$Shape; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "liveLocationMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage: proto.ConsumerApplication.LiveLocationMessage.$Shape; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "stickerMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage: proto.ConsumerApplication.StickerMessage.$Shape; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "groupInviteMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage: proto.ConsumerApplication.GroupInviteMessage.$Shape; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "viewOnceMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage: proto.ConsumerApplication.ViewOnceMessage.$Shape; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "reactionMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage: proto.ConsumerApplication.ReactionMessage.$Shape; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage?: null }|{ content?: "pollCreationMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage: proto.ConsumerApplication.PollCreationMessage.$Shape; pollUpdateMessage?: null; editMessage?: null }|{ content?: "pollUpdateMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage: proto.ConsumerApplication.PollUpdateMessage.$Shape; editMessage?: null }|{ content?: "editMessage"; messageText?: null; imageMessage?: null; contactMessage?: null; locationMessage?: null; extendedTextMessage?: null; statusTextMessage?: null; documentMessage?: null; audioMessage?: null; videoMessage?: null; contactsArrayMessage?: null; liveLocationMessage?: null; stickerMessage?: null; groupInviteMessage?: null; viewOnceMessage?: null; reactionMessage?: null; pollCreationMessage?: null; pollUpdateMessage?: null; editMessage: proto.ConsumerApplication.EditMessage.$Shape })
             * )} proto.ConsumerApplication.Content.$Shape
             */

            /**
             * Constructs a new Content.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a Content.
             * @constructor
             * @param {proto.ConsumerApplication.Content.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var Content = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * Content messageText.
             * @member {proto.MessageText.$Properties|null|undefined} messageText
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.messageText = null;

            /**
             * Content imageMessage.
             * @member {proto.ConsumerApplication.ImageMessage.$Properties|null|undefined} imageMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.imageMessage = null;

            /**
             * Content contactMessage.
             * @member {proto.ConsumerApplication.ContactMessage.$Properties|null|undefined} contactMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.contactMessage = null;

            /**
             * Content locationMessage.
             * @member {proto.ConsumerApplication.LocationMessage.$Properties|null|undefined} locationMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.locationMessage = null;

            /**
             * Content extendedTextMessage.
             * @member {proto.ConsumerApplication.ExtendedTextMessage.$Properties|null|undefined} extendedTextMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.extendedTextMessage = null;

            /**
             * Content statusTextMessage.
             * @member {proto.ConsumerApplication.StatusTextMesage.$Properties|null|undefined} statusTextMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.statusTextMessage = null;

            /**
             * Content documentMessage.
             * @member {proto.ConsumerApplication.DocumentMessage.$Properties|null|undefined} documentMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.documentMessage = null;

            /**
             * Content audioMessage.
             * @member {proto.ConsumerApplication.AudioMessage.$Properties|null|undefined} audioMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.audioMessage = null;

            /**
             * Content videoMessage.
             * @member {proto.ConsumerApplication.VideoMessage.$Properties|null|undefined} videoMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.videoMessage = null;

            /**
             * Content contactsArrayMessage.
             * @member {proto.ConsumerApplication.ContactsArrayMessage.$Properties|null|undefined} contactsArrayMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.contactsArrayMessage = null;

            /**
             * Content liveLocationMessage.
             * @member {proto.ConsumerApplication.LiveLocationMessage.$Properties|null|undefined} liveLocationMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.liveLocationMessage = null;

            /**
             * Content stickerMessage.
             * @member {proto.ConsumerApplication.StickerMessage.$Properties|null|undefined} stickerMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.stickerMessage = null;

            /**
             * Content groupInviteMessage.
             * @member {proto.ConsumerApplication.GroupInviteMessage.$Properties|null|undefined} groupInviteMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.groupInviteMessage = null;

            /**
             * Content viewOnceMessage.
             * @member {proto.ConsumerApplication.ViewOnceMessage.$Properties|null|undefined} viewOnceMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.viewOnceMessage = null;

            /**
             * Content reactionMessage.
             * @member {proto.ConsumerApplication.ReactionMessage.$Properties|null|undefined} reactionMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.reactionMessage = null;

            /**
             * Content pollCreationMessage.
             * @member {proto.ConsumerApplication.PollCreationMessage.$Properties|null|undefined} pollCreationMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.pollCreationMessage = null;

            /**
             * Content pollUpdateMessage.
             * @member {proto.ConsumerApplication.PollUpdateMessage.$Properties|null|undefined} pollUpdateMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.pollUpdateMessage = null;

            /**
             * Content editMessage.
             * @member {proto.ConsumerApplication.EditMessage.$Properties|null|undefined} editMessage
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            Content.prototype.editMessage = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            /**
             * Content content.
             * @member {"messageText"|"imageMessage"|"contactMessage"|"locationMessage"|"extendedTextMessage"|"statusTextMessage"|"documentMessage"|"audioMessage"|"videoMessage"|"contactsArrayMessage"|"liveLocationMessage"|"stickerMessage"|"groupInviteMessage"|"viewOnceMessage"|"reactionMessage"|"pollCreationMessage"|"pollUpdateMessage"|"editMessage"|undefined} content
             * @memberof proto.ConsumerApplication.Content
             * @instance
             */
            $Object.defineProperty(Content.prototype, "content", {
                get: $util.oneOfGetter($oneOfFields = ["messageText", "imageMessage", "contactMessage", "locationMessage", "extendedTextMessage", "statusTextMessage", "documentMessage", "audioMessage", "videoMessage", "contactsArrayMessage", "liveLocationMessage", "stickerMessage", "groupInviteMessage", "viewOnceMessage", "reactionMessage", "pollCreationMessage", "pollUpdateMessage", "editMessage"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new Content instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.Content
             * @static
             * @param {proto.ConsumerApplication.Content.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.Content} Content instance
             * @type {{
             *   (properties: proto.ConsumerApplication.Content.$Shape): proto.ConsumerApplication.Content & proto.ConsumerApplication.Content.$Shape;
             *   (properties?: proto.ConsumerApplication.Content.$Properties): proto.ConsumerApplication.Content;
             * }}
             */
            Content.create = function(properties) {
                return new Content(properties);
            };

            /**
             * Encodes the specified Content message. Does not implicitly {@link proto.ConsumerApplication.Content.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.Content
             * @static
             * @param {proto.ConsumerApplication.Content.$Properties} message Content message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Content.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.messageText != null && $Object.hasOwnProperty.call(message, "messageText"))
                    $root.proto.MessageText.encode(message.messageText, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.imageMessage != null && $Object.hasOwnProperty.call(message, "imageMessage"))
                    $root.proto.ConsumerApplication.ImageMessage.encode(message.imageMessage, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
                if (message.contactMessage != null && $Object.hasOwnProperty.call(message, "contactMessage"))
                    $root.proto.ConsumerApplication.ContactMessage.encode(message.contactMessage, writer.uint32(/* id 3, wireType 2 =*/26).fork(), _depth + 1).ldelim();
                if (message.locationMessage != null && $Object.hasOwnProperty.call(message, "locationMessage"))
                    $root.proto.ConsumerApplication.LocationMessage.encode(message.locationMessage, writer.uint32(/* id 4, wireType 2 =*/34).fork(), _depth + 1).ldelim();
                if (message.extendedTextMessage != null && $Object.hasOwnProperty.call(message, "extendedTextMessage"))
                    $root.proto.ConsumerApplication.ExtendedTextMessage.encode(message.extendedTextMessage, writer.uint32(/* id 5, wireType 2 =*/42).fork(), _depth + 1).ldelim();
                if (message.statusTextMessage != null && $Object.hasOwnProperty.call(message, "statusTextMessage"))
                    $root.proto.ConsumerApplication.StatusTextMesage.encode(message.statusTextMessage, writer.uint32(/* id 6, wireType 2 =*/50).fork(), _depth + 1).ldelim();
                if (message.documentMessage != null && $Object.hasOwnProperty.call(message, "documentMessage"))
                    $root.proto.ConsumerApplication.DocumentMessage.encode(message.documentMessage, writer.uint32(/* id 7, wireType 2 =*/58).fork(), _depth + 1).ldelim();
                if (message.audioMessage != null && $Object.hasOwnProperty.call(message, "audioMessage"))
                    $root.proto.ConsumerApplication.AudioMessage.encode(message.audioMessage, writer.uint32(/* id 8, wireType 2 =*/66).fork(), _depth + 1).ldelim();
                if (message.videoMessage != null && $Object.hasOwnProperty.call(message, "videoMessage"))
                    $root.proto.ConsumerApplication.VideoMessage.encode(message.videoMessage, writer.uint32(/* id 9, wireType 2 =*/74).fork(), _depth + 1).ldelim();
                if (message.contactsArrayMessage != null && $Object.hasOwnProperty.call(message, "contactsArrayMessage"))
                    $root.proto.ConsumerApplication.ContactsArrayMessage.encode(message.contactsArrayMessage, writer.uint32(/* id 10, wireType 2 =*/82).fork(), _depth + 1).ldelim();
                if (message.liveLocationMessage != null && $Object.hasOwnProperty.call(message, "liveLocationMessage"))
                    $root.proto.ConsumerApplication.LiveLocationMessage.encode(message.liveLocationMessage, writer.uint32(/* id 11, wireType 2 =*/90).fork(), _depth + 1).ldelim();
                if (message.stickerMessage != null && $Object.hasOwnProperty.call(message, "stickerMessage"))
                    $root.proto.ConsumerApplication.StickerMessage.encode(message.stickerMessage, writer.uint32(/* id 12, wireType 2 =*/98).fork(), _depth + 1).ldelim();
                if (message.groupInviteMessage != null && $Object.hasOwnProperty.call(message, "groupInviteMessage"))
                    $root.proto.ConsumerApplication.GroupInviteMessage.encode(message.groupInviteMessage, writer.uint32(/* id 13, wireType 2 =*/106).fork(), _depth + 1).ldelim();
                if (message.viewOnceMessage != null && $Object.hasOwnProperty.call(message, "viewOnceMessage"))
                    $root.proto.ConsumerApplication.ViewOnceMessage.encode(message.viewOnceMessage, writer.uint32(/* id 14, wireType 2 =*/114).fork(), _depth + 1).ldelim();
                if (message.reactionMessage != null && $Object.hasOwnProperty.call(message, "reactionMessage"))
                    $root.proto.ConsumerApplication.ReactionMessage.encode(message.reactionMessage, writer.uint32(/* id 16, wireType 2 =*/130).fork(), _depth + 1).ldelim();
                if (message.pollCreationMessage != null && $Object.hasOwnProperty.call(message, "pollCreationMessage"))
                    $root.proto.ConsumerApplication.PollCreationMessage.encode(message.pollCreationMessage, writer.uint32(/* id 17, wireType 2 =*/138).fork(), _depth + 1).ldelim();
                if (message.pollUpdateMessage != null && $Object.hasOwnProperty.call(message, "pollUpdateMessage"))
                    $root.proto.ConsumerApplication.PollUpdateMessage.encode(message.pollUpdateMessage, writer.uint32(/* id 18, wireType 2 =*/146).fork(), _depth + 1).ldelim();
                if (message.editMessage != null && $Object.hasOwnProperty.call(message, "editMessage"))
                    $root.proto.ConsumerApplication.EditMessage.encode(message.editMessage, writer.uint32(/* id 19, wireType 2 =*/154).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified Content message, length delimited. Does not implicitly {@link proto.ConsumerApplication.Content.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.Content
             * @static
             * @param {proto.ConsumerApplication.Content.$Properties} message Content message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Content.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a Content message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.Content
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.Content & proto.ConsumerApplication.Content.$Shape} Content
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Content.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.Content();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.messageText = $root.proto.MessageText.decode(reader, reader.size(), $undefined, _depth + 1, message.messageText);
                            message.content = "messageText";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.imageMessage = $root.proto.ConsumerApplication.ImageMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.imageMessage);
                            message.content = "imageMessage";
                            continue;
                        }
                    case 3: {
                            if (wireType !== 2)
                                break;
                            message.contactMessage = $root.proto.ConsumerApplication.ContactMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.contactMessage);
                            message.content = "contactMessage";
                            continue;
                        }
                    case 4: {
                            if (wireType !== 2)
                                break;
                            message.locationMessage = $root.proto.ConsumerApplication.LocationMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.locationMessage);
                            message.content = "locationMessage";
                            continue;
                        }
                    case 5: {
                            if (wireType !== 2)
                                break;
                            message.extendedTextMessage = $root.proto.ConsumerApplication.ExtendedTextMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.extendedTextMessage);
                            message.content = "extendedTextMessage";
                            continue;
                        }
                    case 6: {
                            if (wireType !== 2)
                                break;
                            message.statusTextMessage = $root.proto.ConsumerApplication.StatusTextMesage.decode(reader, reader.size(), $undefined, _depth + 1, message.statusTextMessage);
                            message.content = "statusTextMessage";
                            continue;
                        }
                    case 7: {
                            if (wireType !== 2)
                                break;
                            message.documentMessage = $root.proto.ConsumerApplication.DocumentMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.documentMessage);
                            message.content = "documentMessage";
                            continue;
                        }
                    case 8: {
                            if (wireType !== 2)
                                break;
                            message.audioMessage = $root.proto.ConsumerApplication.AudioMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.audioMessage);
                            message.content = "audioMessage";
                            continue;
                        }
                    case 9: {
                            if (wireType !== 2)
                                break;
                            message.videoMessage = $root.proto.ConsumerApplication.VideoMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.videoMessage);
                            message.content = "videoMessage";
                            continue;
                        }
                    case 10: {
                            if (wireType !== 2)
                                break;
                            message.contactsArrayMessage = $root.proto.ConsumerApplication.ContactsArrayMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.contactsArrayMessage);
                            message.content = "contactsArrayMessage";
                            continue;
                        }
                    case 11: {
                            if (wireType !== 2)
                                break;
                            message.liveLocationMessage = $root.proto.ConsumerApplication.LiveLocationMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.liveLocationMessage);
                            message.content = "liveLocationMessage";
                            continue;
                        }
                    case 12: {
                            if (wireType !== 2)
                                break;
                            message.stickerMessage = $root.proto.ConsumerApplication.StickerMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.stickerMessage);
                            message.content = "stickerMessage";
                            continue;
                        }
                    case 13: {
                            if (wireType !== 2)
                                break;
                            message.groupInviteMessage = $root.proto.ConsumerApplication.GroupInviteMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.groupInviteMessage);
                            message.content = "groupInviteMessage";
                            continue;
                        }
                    case 14: {
                            if (wireType !== 2)
                                break;
                            message.viewOnceMessage = $root.proto.ConsumerApplication.ViewOnceMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.viewOnceMessage);
                            message.content = "viewOnceMessage";
                            continue;
                        }
                    case 16: {
                            if (wireType !== 2)
                                break;
                            message.reactionMessage = $root.proto.ConsumerApplication.ReactionMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.reactionMessage);
                            message.content = "reactionMessage";
                            continue;
                        }
                    case 17: {
                            if (wireType !== 2)
                                break;
                            message.pollCreationMessage = $root.proto.ConsumerApplication.PollCreationMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.pollCreationMessage);
                            message.content = "pollCreationMessage";
                            continue;
                        }
                    case 18: {
                            if (wireType !== 2)
                                break;
                            message.pollUpdateMessage = $root.proto.ConsumerApplication.PollUpdateMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.pollUpdateMessage);
                            message.content = "pollUpdateMessage";
                            continue;
                        }
                    case 19: {
                            if (wireType !== 2)
                                break;
                            message.editMessage = $root.proto.ConsumerApplication.EditMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.editMessage);
                            message.content = "editMessage";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a Content message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.Content
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.Content & proto.ConsumerApplication.Content.$Shape} Content
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Content.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a Content message.
             * @function verify
             * @memberof proto.ConsumerApplication.Content
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            Content.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.messageText != null && $Object.hasOwnProperty.call(message, "messageText")) {
                    properties.content = 1;
                    {
                        var error = $root.proto.MessageText.verify(message.messageText, _depth + 1);
                        if (error)
                            return "messageText." + error;
                    }
                }
                if (message.imageMessage != null && $Object.hasOwnProperty.call(message, "imageMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.ImageMessage.verify(message.imageMessage, _depth + 1);
                        if (error)
                            return "imageMessage." + error;
                    }
                }
                if (message.contactMessage != null && $Object.hasOwnProperty.call(message, "contactMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.ContactMessage.verify(message.contactMessage, _depth + 1);
                        if (error)
                            return "contactMessage." + error;
                    }
                }
                if (message.locationMessage != null && $Object.hasOwnProperty.call(message, "locationMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.LocationMessage.verify(message.locationMessage, _depth + 1);
                        if (error)
                            return "locationMessage." + error;
                    }
                }
                if (message.extendedTextMessage != null && $Object.hasOwnProperty.call(message, "extendedTextMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.ExtendedTextMessage.verify(message.extendedTextMessage, _depth + 1);
                        if (error)
                            return "extendedTextMessage." + error;
                    }
                }
                if (message.statusTextMessage != null && $Object.hasOwnProperty.call(message, "statusTextMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.StatusTextMesage.verify(message.statusTextMessage, _depth + 1);
                        if (error)
                            return "statusTextMessage." + error;
                    }
                }
                if (message.documentMessage != null && $Object.hasOwnProperty.call(message, "documentMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.DocumentMessage.verify(message.documentMessage, _depth + 1);
                        if (error)
                            return "documentMessage." + error;
                    }
                }
                if (message.audioMessage != null && $Object.hasOwnProperty.call(message, "audioMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.AudioMessage.verify(message.audioMessage, _depth + 1);
                        if (error)
                            return "audioMessage." + error;
                    }
                }
                if (message.videoMessage != null && $Object.hasOwnProperty.call(message, "videoMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.VideoMessage.verify(message.videoMessage, _depth + 1);
                        if (error)
                            return "videoMessage." + error;
                    }
                }
                if (message.contactsArrayMessage != null && $Object.hasOwnProperty.call(message, "contactsArrayMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.ContactsArrayMessage.verify(message.contactsArrayMessage, _depth + 1);
                        if (error)
                            return "contactsArrayMessage." + error;
                    }
                }
                if (message.liveLocationMessage != null && $Object.hasOwnProperty.call(message, "liveLocationMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.LiveLocationMessage.verify(message.liveLocationMessage, _depth + 1);
                        if (error)
                            return "liveLocationMessage." + error;
                    }
                }
                if (message.stickerMessage != null && $Object.hasOwnProperty.call(message, "stickerMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.StickerMessage.verify(message.stickerMessage, _depth + 1);
                        if (error)
                            return "stickerMessage." + error;
                    }
                }
                if (message.groupInviteMessage != null && $Object.hasOwnProperty.call(message, "groupInviteMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.GroupInviteMessage.verify(message.groupInviteMessage, _depth + 1);
                        if (error)
                            return "groupInviteMessage." + error;
                    }
                }
                if (message.viewOnceMessage != null && $Object.hasOwnProperty.call(message, "viewOnceMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.ViewOnceMessage.verify(message.viewOnceMessage, _depth + 1);
                        if (error)
                            return "viewOnceMessage." + error;
                    }
                }
                if (message.reactionMessage != null && $Object.hasOwnProperty.call(message, "reactionMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.ReactionMessage.verify(message.reactionMessage, _depth + 1);
                        if (error)
                            return "reactionMessage." + error;
                    }
                }
                if (message.pollCreationMessage != null && $Object.hasOwnProperty.call(message, "pollCreationMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.PollCreationMessage.verify(message.pollCreationMessage, _depth + 1);
                        if (error)
                            return "pollCreationMessage." + error;
                    }
                }
                if (message.pollUpdateMessage != null && $Object.hasOwnProperty.call(message, "pollUpdateMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.PollUpdateMessage.verify(message.pollUpdateMessage, _depth + 1);
                        if (error)
                            return "pollUpdateMessage." + error;
                    }
                }
                if (message.editMessage != null && $Object.hasOwnProperty.call(message, "editMessage")) {
                    if (properties.content === 1)
                        return "content: multiple values";
                    properties.content = 1;
                    {
                        var error = $root.proto.ConsumerApplication.EditMessage.verify(message.editMessage, _depth + 1);
                        if (error)
                            return "editMessage." + error;
                    }
                }
                return null;
            };

            /**
             * Creates a Content message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.Content
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.Content} Content
             */
            Content.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.Content)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.Content: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.Content();
                if (object.messageText != null) {
                    if (!$util.isObject(object.messageText))
                        throw $TypeError(".proto.ConsumerApplication.Content.messageText: object expected");
                    message.messageText = $root.proto.MessageText.fromObject(object.messageText, _depth + 1);
                }
                if (object.imageMessage != null) {
                    if (!$util.isObject(object.imageMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.imageMessage: object expected");
                    message.imageMessage = $root.proto.ConsumerApplication.ImageMessage.fromObject(object.imageMessage, _depth + 1);
                }
                if (object.contactMessage != null) {
                    if (!$util.isObject(object.contactMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.contactMessage: object expected");
                    message.contactMessage = $root.proto.ConsumerApplication.ContactMessage.fromObject(object.contactMessage, _depth + 1);
                }
                if (object.locationMessage != null) {
                    if (!$util.isObject(object.locationMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.locationMessage: object expected");
                    message.locationMessage = $root.proto.ConsumerApplication.LocationMessage.fromObject(object.locationMessage, _depth + 1);
                }
                if (object.extendedTextMessage != null) {
                    if (!$util.isObject(object.extendedTextMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.extendedTextMessage: object expected");
                    message.extendedTextMessage = $root.proto.ConsumerApplication.ExtendedTextMessage.fromObject(object.extendedTextMessage, _depth + 1);
                }
                if (object.statusTextMessage != null) {
                    if (!$util.isObject(object.statusTextMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.statusTextMessage: object expected");
                    message.statusTextMessage = $root.proto.ConsumerApplication.StatusTextMesage.fromObject(object.statusTextMessage, _depth + 1);
                }
                if (object.documentMessage != null) {
                    if (!$util.isObject(object.documentMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.documentMessage: object expected");
                    message.documentMessage = $root.proto.ConsumerApplication.DocumentMessage.fromObject(object.documentMessage, _depth + 1);
                }
                if (object.audioMessage != null) {
                    if (!$util.isObject(object.audioMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.audioMessage: object expected");
                    message.audioMessage = $root.proto.ConsumerApplication.AudioMessage.fromObject(object.audioMessage, _depth + 1);
                }
                if (object.videoMessage != null) {
                    if (!$util.isObject(object.videoMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.videoMessage: object expected");
                    message.videoMessage = $root.proto.ConsumerApplication.VideoMessage.fromObject(object.videoMessage, _depth + 1);
                }
                if (object.contactsArrayMessage != null) {
                    if (!$util.isObject(object.contactsArrayMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.contactsArrayMessage: object expected");
                    message.contactsArrayMessage = $root.proto.ConsumerApplication.ContactsArrayMessage.fromObject(object.contactsArrayMessage, _depth + 1);
                }
                if (object.liveLocationMessage != null) {
                    if (!$util.isObject(object.liveLocationMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.liveLocationMessage: object expected");
                    message.liveLocationMessage = $root.proto.ConsumerApplication.LiveLocationMessage.fromObject(object.liveLocationMessage, _depth + 1);
                }
                if (object.stickerMessage != null) {
                    if (!$util.isObject(object.stickerMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.stickerMessage: object expected");
                    message.stickerMessage = $root.proto.ConsumerApplication.StickerMessage.fromObject(object.stickerMessage, _depth + 1);
                }
                if (object.groupInviteMessage != null) {
                    if (!$util.isObject(object.groupInviteMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.groupInviteMessage: object expected");
                    message.groupInviteMessage = $root.proto.ConsumerApplication.GroupInviteMessage.fromObject(object.groupInviteMessage, _depth + 1);
                }
                if (object.viewOnceMessage != null) {
                    if (!$util.isObject(object.viewOnceMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.viewOnceMessage: object expected");
                    message.viewOnceMessage = $root.proto.ConsumerApplication.ViewOnceMessage.fromObject(object.viewOnceMessage, _depth + 1);
                }
                if (object.reactionMessage != null) {
                    if (!$util.isObject(object.reactionMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.reactionMessage: object expected");
                    message.reactionMessage = $root.proto.ConsumerApplication.ReactionMessage.fromObject(object.reactionMessage, _depth + 1);
                }
                if (object.pollCreationMessage != null) {
                    if (!$util.isObject(object.pollCreationMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.pollCreationMessage: object expected");
                    message.pollCreationMessage = $root.proto.ConsumerApplication.PollCreationMessage.fromObject(object.pollCreationMessage, _depth + 1);
                }
                if (object.pollUpdateMessage != null) {
                    if (!$util.isObject(object.pollUpdateMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.pollUpdateMessage: object expected");
                    message.pollUpdateMessage = $root.proto.ConsumerApplication.PollUpdateMessage.fromObject(object.pollUpdateMessage, _depth + 1);
                }
                if (object.editMessage != null) {
                    if (!$util.isObject(object.editMessage))
                        throw $TypeError(".proto.ConsumerApplication.Content.editMessage: object expected");
                    message.editMessage = $root.proto.ConsumerApplication.EditMessage.fromObject(object.editMessage, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from a Content message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.Content
             * @static
             * @param {proto.ConsumerApplication.Content} message Content
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            Content.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.messageText != null && $Object.hasOwnProperty.call(message, "messageText")) {
                    object.messageText = $root.proto.MessageText.toObject(message.messageText, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "messageText";
                }
                if (message.imageMessage != null && $Object.hasOwnProperty.call(message, "imageMessage")) {
                    object.imageMessage = $root.proto.ConsumerApplication.ImageMessage.toObject(message.imageMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "imageMessage";
                }
                if (message.contactMessage != null && $Object.hasOwnProperty.call(message, "contactMessage")) {
                    object.contactMessage = $root.proto.ConsumerApplication.ContactMessage.toObject(message.contactMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "contactMessage";
                }
                if (message.locationMessage != null && $Object.hasOwnProperty.call(message, "locationMessage")) {
                    object.locationMessage = $root.proto.ConsumerApplication.LocationMessage.toObject(message.locationMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "locationMessage";
                }
                if (message.extendedTextMessage != null && $Object.hasOwnProperty.call(message, "extendedTextMessage")) {
                    object.extendedTextMessage = $root.proto.ConsumerApplication.ExtendedTextMessage.toObject(message.extendedTextMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "extendedTextMessage";
                }
                if (message.statusTextMessage != null && $Object.hasOwnProperty.call(message, "statusTextMessage")) {
                    object.statusTextMessage = $root.proto.ConsumerApplication.StatusTextMesage.toObject(message.statusTextMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "statusTextMessage";
                }
                if (message.documentMessage != null && $Object.hasOwnProperty.call(message, "documentMessage")) {
                    object.documentMessage = $root.proto.ConsumerApplication.DocumentMessage.toObject(message.documentMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "documentMessage";
                }
                if (message.audioMessage != null && $Object.hasOwnProperty.call(message, "audioMessage")) {
                    object.audioMessage = $root.proto.ConsumerApplication.AudioMessage.toObject(message.audioMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "audioMessage";
                }
                if (message.videoMessage != null && $Object.hasOwnProperty.call(message, "videoMessage")) {
                    object.videoMessage = $root.proto.ConsumerApplication.VideoMessage.toObject(message.videoMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "videoMessage";
                }
                if (message.contactsArrayMessage != null && $Object.hasOwnProperty.call(message, "contactsArrayMessage")) {
                    object.contactsArrayMessage = $root.proto.ConsumerApplication.ContactsArrayMessage.toObject(message.contactsArrayMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "contactsArrayMessage";
                }
                if (message.liveLocationMessage != null && $Object.hasOwnProperty.call(message, "liveLocationMessage")) {
                    object.liveLocationMessage = $root.proto.ConsumerApplication.LiveLocationMessage.toObject(message.liveLocationMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "liveLocationMessage";
                }
                if (message.stickerMessage != null && $Object.hasOwnProperty.call(message, "stickerMessage")) {
                    object.stickerMessage = $root.proto.ConsumerApplication.StickerMessage.toObject(message.stickerMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "stickerMessage";
                }
                if (message.groupInviteMessage != null && $Object.hasOwnProperty.call(message, "groupInviteMessage")) {
                    object.groupInviteMessage = $root.proto.ConsumerApplication.GroupInviteMessage.toObject(message.groupInviteMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "groupInviteMessage";
                }
                if (message.viewOnceMessage != null && $Object.hasOwnProperty.call(message, "viewOnceMessage")) {
                    object.viewOnceMessage = $root.proto.ConsumerApplication.ViewOnceMessage.toObject(message.viewOnceMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "viewOnceMessage";
                }
                if (message.reactionMessage != null && $Object.hasOwnProperty.call(message, "reactionMessage")) {
                    object.reactionMessage = $root.proto.ConsumerApplication.ReactionMessage.toObject(message.reactionMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "reactionMessage";
                }
                if (message.pollCreationMessage != null && $Object.hasOwnProperty.call(message, "pollCreationMessage")) {
                    object.pollCreationMessage = $root.proto.ConsumerApplication.PollCreationMessage.toObject(message.pollCreationMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "pollCreationMessage";
                }
                if (message.pollUpdateMessage != null && $Object.hasOwnProperty.call(message, "pollUpdateMessage")) {
                    object.pollUpdateMessage = $root.proto.ConsumerApplication.PollUpdateMessage.toObject(message.pollUpdateMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "pollUpdateMessage";
                }
                if (message.editMessage != null && $Object.hasOwnProperty.call(message, "editMessage")) {
                    object.editMessage = $root.proto.ConsumerApplication.EditMessage.toObject(message.editMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.content = "editMessage";
                }
                return object;
            };

            /**
             * Converts this Content to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.Content
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            Content.prototype.toJSON = function() {
                return Content.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for Content
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.Content
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            Content.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.Content";
            };

            return Content;
        })();

        ConsumerApplication.DocumentMessage = (function() {

            /**
             * Properties of a DocumentMessage.
             * @typedef {Object} proto.ConsumerApplication.DocumentMessage.$Properties
             * @property {proto.SubProtocol.$Properties|null} [document] DocumentMessage document
             * @property {string|null} [fileName] DocumentMessage fileName
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a DocumentMessage.
             * @memberof proto.ConsumerApplication
             * @interface IDocumentMessage
             * @augments proto.ConsumerApplication.DocumentMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.DocumentMessage.$Properties instead.
             */

            /**
             * Shape of a DocumentMessage.
             * @typedef {proto.ConsumerApplication.DocumentMessage.$Properties} proto.ConsumerApplication.DocumentMessage.$Shape
             */

            /**
             * Constructs a new DocumentMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a DocumentMessage.
             * @constructor
             * @param {proto.ConsumerApplication.DocumentMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var DocumentMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * DocumentMessage document.
             * @member {proto.SubProtocol.$Properties|null|undefined} document
             * @memberof proto.ConsumerApplication.DocumentMessage
             * @instance
             */
            DocumentMessage.prototype.document = null;

            /**
             * DocumentMessage fileName.
             * @member {string|null|undefined} fileName
             * @memberof proto.ConsumerApplication.DocumentMessage
             * @instance
             */
            DocumentMessage.prototype.fileName = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(DocumentMessage.prototype, "_document", {
                get: $util.oneOfGetter($oneOfFields = ["document"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(DocumentMessage.prototype, "_fileName", {
                get: $util.oneOfGetter($oneOfFields = ["fileName"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new DocumentMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.DocumentMessage
             * @static
             * @param {proto.ConsumerApplication.DocumentMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.DocumentMessage} DocumentMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.DocumentMessage.$Shape): proto.ConsumerApplication.DocumentMessage & proto.ConsumerApplication.DocumentMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.DocumentMessage.$Properties): proto.ConsumerApplication.DocumentMessage;
             * }}
             */
            DocumentMessage.create = function(properties) {
                return new DocumentMessage(properties);
            };

            /**
             * Encodes the specified DocumentMessage message. Does not implicitly {@link proto.ConsumerApplication.DocumentMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.DocumentMessage
             * @static
             * @param {proto.ConsumerApplication.DocumentMessage.$Properties} message DocumentMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            DocumentMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.document != null && $Object.hasOwnProperty.call(message, "document"))
                    $root.proto.SubProtocol.encode(message.document, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.fileName != null && $Object.hasOwnProperty.call(message, "fileName"))
                    writer.uint32(/* id 2, wireType 2 =*/18).string(message.fileName);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified DocumentMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.DocumentMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.DocumentMessage
             * @static
             * @param {proto.ConsumerApplication.DocumentMessage.$Properties} message DocumentMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            DocumentMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a DocumentMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.DocumentMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.DocumentMessage & proto.ConsumerApplication.DocumentMessage.$Shape} DocumentMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            DocumentMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.DocumentMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.document = $root.proto.SubProtocol.decode(reader, reader.size(), $undefined, _depth + 1, message.document);
                            message._document = "document";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.fileName = reader.stringVerify();
                            message._fileName = "fileName";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a DocumentMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.DocumentMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.DocumentMessage & proto.ConsumerApplication.DocumentMessage.$Shape} DocumentMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            DocumentMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a DocumentMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.DocumentMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            DocumentMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.document != null && $Object.hasOwnProperty.call(message, "document")) {
                    properties._document = 1;
                    {
                        var error = $root.proto.SubProtocol.verify(message.document, _depth + 1);
                        if (error)
                            return "document." + error;
                    }
                }
                if (message.fileName != null && $Object.hasOwnProperty.call(message, "fileName")) {
                    properties._fileName = 1;
                    if (!$util.isString(message.fileName))
                        return "fileName: string expected";
                }
                return null;
            };

            /**
             * Creates a DocumentMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.DocumentMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.DocumentMessage} DocumentMessage
             */
            DocumentMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.DocumentMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.DocumentMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.DocumentMessage();
                if (object.document != null) {
                    if (!$util.isObject(object.document))
                        throw $TypeError(".proto.ConsumerApplication.DocumentMessage.document: object expected");
                    message.document = $root.proto.SubProtocol.fromObject(object.document, _depth + 1);
                }
                if (object.fileName != null)
                    message.fileName = $String(object.fileName);
                return message;
            };

            /**
             * Creates a plain object from a DocumentMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.DocumentMessage
             * @static
             * @param {proto.ConsumerApplication.DocumentMessage} message DocumentMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            DocumentMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.document != null && $Object.hasOwnProperty.call(message, "document"))
                    object.document = $root.proto.SubProtocol.toObject(message.document, options, _depth + 1);
                if (message.fileName != null && $Object.hasOwnProperty.call(message, "fileName"))
                    object.fileName = message.fileName;
                return object;
            };

            /**
             * Converts this DocumentMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.DocumentMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            DocumentMessage.prototype.toJSON = function() {
                return DocumentMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for DocumentMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.DocumentMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            DocumentMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.DocumentMessage";
            };

            return DocumentMessage;
        })();

        ConsumerApplication.EditMessage = (function() {

            /**
             * Properties of an EditMessage.
             * @typedef {Object} proto.ConsumerApplication.EditMessage.$Properties
             * @property {proto.MessageKey.$Properties|null} [key] EditMessage key
             * @property {proto.MessageText.$Properties|null} [message] EditMessage message
             * @property {number|Long|null} [timestampMs] EditMessage timestampMs
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of an EditMessage.
             * @memberof proto.ConsumerApplication
             * @interface IEditMessage
             * @augments proto.ConsumerApplication.EditMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.EditMessage.$Properties instead.
             */

            /**
             * Shape of an EditMessage.
             * @typedef {proto.ConsumerApplication.EditMessage.$Properties} proto.ConsumerApplication.EditMessage.$Shape
             */

            /**
             * Constructs a new EditMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents an EditMessage.
             * @constructor
             * @param {proto.ConsumerApplication.EditMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var EditMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * EditMessage key.
             * @member {proto.MessageKey.$Properties|null|undefined} key
             * @memberof proto.ConsumerApplication.EditMessage
             * @instance
             */
            EditMessage.prototype.key = null;

            /**
             * EditMessage message.
             * @member {proto.MessageText.$Properties|null|undefined} message
             * @memberof proto.ConsumerApplication.EditMessage
             * @instance
             */
            EditMessage.prototype.message = null;

            /**
             * EditMessage timestampMs.
             * @member {number|Long|null|undefined} timestampMs
             * @memberof proto.ConsumerApplication.EditMessage
             * @instance
             */
            EditMessage.prototype.timestampMs = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(EditMessage.prototype, "_key", {
                get: $util.oneOfGetter($oneOfFields = ["key"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(EditMessage.prototype, "_message", {
                get: $util.oneOfGetter($oneOfFields = ["message"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(EditMessage.prototype, "_timestampMs", {
                get: $util.oneOfGetter($oneOfFields = ["timestampMs"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new EditMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.EditMessage
             * @static
             * @param {proto.ConsumerApplication.EditMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.EditMessage} EditMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.EditMessage.$Shape): proto.ConsumerApplication.EditMessage & proto.ConsumerApplication.EditMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.EditMessage.$Properties): proto.ConsumerApplication.EditMessage;
             * }}
             */
            EditMessage.create = function(properties) {
                return new EditMessage(properties);
            };

            /**
             * Encodes the specified EditMessage message. Does not implicitly {@link proto.ConsumerApplication.EditMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.EditMessage
             * @static
             * @param {proto.ConsumerApplication.EditMessage.$Properties} message EditMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            EditMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.key != null && $Object.hasOwnProperty.call(message, "key"))
                    $root.proto.MessageKey.encode(message.key, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.message != null && $Object.hasOwnProperty.call(message, "message"))
                    $root.proto.MessageText.encode(message.message, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
                if (message.timestampMs != null && $Object.hasOwnProperty.call(message, "timestampMs"))
                    writer.uint32(/* id 3, wireType 0 =*/24).int64(message.timestampMs);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified EditMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.EditMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.EditMessage
             * @static
             * @param {proto.ConsumerApplication.EditMessage.$Properties} message EditMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            EditMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes an EditMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.EditMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.EditMessage & proto.ConsumerApplication.EditMessage.$Shape} EditMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            EditMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.EditMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.key = $root.proto.MessageKey.decode(reader, reader.size(), $undefined, _depth + 1, message.key);
                            message._key = "key";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.message = $root.proto.MessageText.decode(reader, reader.size(), $undefined, _depth + 1, message.message);
                            message._message = "message";
                            continue;
                        }
                    case 3: {
                            if (wireType !== 0)
                                break;
                            message.timestampMs = reader.int64();
                            message._timestampMs = "timestampMs";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes an EditMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.EditMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.EditMessage & proto.ConsumerApplication.EditMessage.$Shape} EditMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            EditMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies an EditMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.EditMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            EditMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.key != null && $Object.hasOwnProperty.call(message, "key")) {
                    properties._key = 1;
                    {
                        var error = $root.proto.MessageKey.verify(message.key, _depth + 1);
                        if (error)
                            return "key." + error;
                    }
                }
                if (message.message != null && $Object.hasOwnProperty.call(message, "message")) {
                    properties._message = 1;
                    {
                        var error = $root.proto.MessageText.verify(message.message, _depth + 1);
                        if (error)
                            return "message." + error;
                    }
                }
                if (message.timestampMs != null && $Object.hasOwnProperty.call(message, "timestampMs")) {
                    properties._timestampMs = 1;
                    if (!$util.isInteger(message.timestampMs) && !(message.timestampMs && $util.isInteger(message.timestampMs.low) && $util.isInteger(message.timestampMs.high)))
                        return "timestampMs: integer|Long expected";
                }
                return null;
            };

            /**
             * Creates an EditMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.EditMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.EditMessage} EditMessage
             */
            EditMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.EditMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.EditMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.EditMessage();
                if (object.key != null) {
                    if (!$util.isObject(object.key))
                        throw $TypeError(".proto.ConsumerApplication.EditMessage.key: object expected");
                    message.key = $root.proto.MessageKey.fromObject(object.key, _depth + 1);
                }
                if (object.message != null) {
                    if (!$util.isObject(object.message))
                        throw $TypeError(".proto.ConsumerApplication.EditMessage.message: object expected");
                    message.message = $root.proto.MessageText.fromObject(object.message, _depth + 1);
                }
                if (object.timestampMs != null)
                    if ($util.Long)
                        message.timestampMs = $util.Long.fromValue(object.timestampMs, false);
                    else if (typeof object.timestampMs === "string")
                        message.timestampMs = $parseInt(object.timestampMs, 10);
                    else if (typeof object.timestampMs === "number")
                        message.timestampMs = object.timestampMs;
                    else if (typeof object.timestampMs === "object")
                        message.timestampMs = new $util.LongBits(object.timestampMs.low >>> 0, object.timestampMs.high >>> 0).toNumber();
                return message;
            };

            /**
             * Creates a plain object from an EditMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.EditMessage
             * @static
             * @param {proto.ConsumerApplication.EditMessage} message EditMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            EditMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.key != null && $Object.hasOwnProperty.call(message, "key"))
                    object.key = $root.proto.MessageKey.toObject(message.key, options, _depth + 1);
                if (message.message != null && $Object.hasOwnProperty.call(message, "message"))
                    object.message = $root.proto.MessageText.toObject(message.message, options, _depth + 1);
                if (message.timestampMs != null && $Object.hasOwnProperty.call(message, "timestampMs"))
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.timestampMs = typeof message.timestampMs === "number" ? $BigInt(message.timestampMs) : $util.Long.fromBits(message.timestampMs.low >>> 0, message.timestampMs.high >>> 0, false).toBigInt();
                    else if (typeof message.timestampMs === "number")
                        object.timestampMs = options.longs === $String ? $String(message.timestampMs) : message.timestampMs;
                    else
                        object.timestampMs = options.longs === $String ? $util.Long.prototype.toString.call(message.timestampMs) : options.longs === $Number ? new $util.LongBits(message.timestampMs.low >>> 0, message.timestampMs.high >>> 0).toNumber() : message.timestampMs;
                return object;
            };

            /**
             * Converts this EditMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.EditMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            EditMessage.prototype.toJSON = function() {
                return EditMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for EditMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.EditMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            EditMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.EditMessage";
            };

            return EditMessage;
        })();

        ConsumerApplication.ExtendedTextMessage = (function() {

            /**
             * Properties of an ExtendedTextMessage.
             * @typedef {Object} proto.ConsumerApplication.ExtendedTextMessage.$Properties
             * @property {proto.MessageText.$Properties|null} [text] ExtendedTextMessage text
             * @property {string|null} [matchedText] ExtendedTextMessage matchedText
             * @property {string|null} [canonicalUrl] ExtendedTextMessage canonicalUrl
             * @property {string|null} [description] ExtendedTextMessage description
             * @property {string|null} [title] ExtendedTextMessage title
             * @property {proto.SubProtocol.$Properties|null} [thumbnail] ExtendedTextMessage thumbnail
             * @property {proto.CONSUMER_APPLICATION_EXTENDED_TEXT_MESSAGE_PREVIEW_TYPE|null} [previewType] ExtendedTextMessage previewType
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of an ExtendedTextMessage.
             * @memberof proto.ConsumerApplication
             * @interface IExtendedTextMessage
             * @augments proto.ConsumerApplication.ExtendedTextMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.ExtendedTextMessage.$Properties instead.
             */

            /**
             * Shape of an ExtendedTextMessage.
             * @typedef {proto.ConsumerApplication.ExtendedTextMessage.$Properties} proto.ConsumerApplication.ExtendedTextMessage.$Shape
             */

            /**
             * Constructs a new ExtendedTextMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents an ExtendedTextMessage.
             * @constructor
             * @param {proto.ConsumerApplication.ExtendedTextMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var ExtendedTextMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * ExtendedTextMessage text.
             * @member {proto.MessageText.$Properties|null|undefined} text
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @instance
             */
            ExtendedTextMessage.prototype.text = null;

            /**
             * ExtendedTextMessage matchedText.
             * @member {string|null|undefined} matchedText
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @instance
             */
            ExtendedTextMessage.prototype.matchedText = null;

            /**
             * ExtendedTextMessage canonicalUrl.
             * @member {string|null|undefined} canonicalUrl
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @instance
             */
            ExtendedTextMessage.prototype.canonicalUrl = null;

            /**
             * ExtendedTextMessage description.
             * @member {string|null|undefined} description
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @instance
             */
            ExtendedTextMessage.prototype.description = null;

            /**
             * ExtendedTextMessage title.
             * @member {string|null|undefined} title
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @instance
             */
            ExtendedTextMessage.prototype.title = null;

            /**
             * ExtendedTextMessage thumbnail.
             * @member {proto.SubProtocol.$Properties|null|undefined} thumbnail
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @instance
             */
            ExtendedTextMessage.prototype.thumbnail = null;

            /**
             * ExtendedTextMessage previewType.
             * @member {proto.CONSUMER_APPLICATION_EXTENDED_TEXT_MESSAGE_PREVIEW_TYPE|null|undefined} previewType
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @instance
             */
            ExtendedTextMessage.prototype.previewType = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ExtendedTextMessage.prototype, "_text", {
                get: $util.oneOfGetter($oneOfFields = ["text"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ExtendedTextMessage.prototype, "_matchedText", {
                get: $util.oneOfGetter($oneOfFields = ["matchedText"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ExtendedTextMessage.prototype, "_canonicalUrl", {
                get: $util.oneOfGetter($oneOfFields = ["canonicalUrl"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ExtendedTextMessage.prototype, "_description", {
                get: $util.oneOfGetter($oneOfFields = ["description"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ExtendedTextMessage.prototype, "_title", {
                get: $util.oneOfGetter($oneOfFields = ["title"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ExtendedTextMessage.prototype, "_thumbnail", {
                get: $util.oneOfGetter($oneOfFields = ["thumbnail"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ExtendedTextMessage.prototype, "_previewType", {
                get: $util.oneOfGetter($oneOfFields = ["previewType"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new ExtendedTextMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @static
             * @param {proto.ConsumerApplication.ExtendedTextMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.ExtendedTextMessage} ExtendedTextMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.ExtendedTextMessage.$Shape): proto.ConsumerApplication.ExtendedTextMessage & proto.ConsumerApplication.ExtendedTextMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.ExtendedTextMessage.$Properties): proto.ConsumerApplication.ExtendedTextMessage;
             * }}
             */
            ExtendedTextMessage.create = function(properties) {
                return new ExtendedTextMessage(properties);
            };

            /**
             * Encodes the specified ExtendedTextMessage message. Does not implicitly {@link proto.ConsumerApplication.ExtendedTextMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @static
             * @param {proto.ConsumerApplication.ExtendedTextMessage.$Properties} message ExtendedTextMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ExtendedTextMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.text != null && $Object.hasOwnProperty.call(message, "text"))
                    $root.proto.MessageText.encode(message.text, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.matchedText != null && $Object.hasOwnProperty.call(message, "matchedText"))
                    writer.uint32(/* id 2, wireType 2 =*/18).string(message.matchedText);
                if (message.canonicalUrl != null && $Object.hasOwnProperty.call(message, "canonicalUrl"))
                    writer.uint32(/* id 3, wireType 2 =*/26).string(message.canonicalUrl);
                if (message.description != null && $Object.hasOwnProperty.call(message, "description"))
                    writer.uint32(/* id 4, wireType 2 =*/34).string(message.description);
                if (message.title != null && $Object.hasOwnProperty.call(message, "title"))
                    writer.uint32(/* id 5, wireType 2 =*/42).string(message.title);
                if (message.thumbnail != null && $Object.hasOwnProperty.call(message, "thumbnail"))
                    $root.proto.SubProtocol.encode(message.thumbnail, writer.uint32(/* id 6, wireType 2 =*/50).fork(), _depth + 1).ldelim();
                if (message.previewType != null && $Object.hasOwnProperty.call(message, "previewType"))
                    writer.uint32(/* id 7, wireType 0 =*/56).int32(message.previewType);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified ExtendedTextMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.ExtendedTextMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @static
             * @param {proto.ConsumerApplication.ExtendedTextMessage.$Properties} message ExtendedTextMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ExtendedTextMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes an ExtendedTextMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.ExtendedTextMessage & proto.ConsumerApplication.ExtendedTextMessage.$Shape} ExtendedTextMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ExtendedTextMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message, value;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.ExtendedTextMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.text = $root.proto.MessageText.decode(reader, reader.size(), $undefined, _depth + 1, message.text);
                            message._text = "text";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.matchedText = reader.stringVerify();
                            message._matchedText = "matchedText";
                            continue;
                        }
                    case 3: {
                            if (wireType !== 2)
                                break;
                            message.canonicalUrl = reader.stringVerify();
                            message._canonicalUrl = "canonicalUrl";
                            continue;
                        }
                    case 4: {
                            if (wireType !== 2)
                                break;
                            message.description = reader.stringVerify();
                            message._description = "description";
                            continue;
                        }
                    case 5: {
                            if (wireType !== 2)
                                break;
                            message.title = reader.stringVerify();
                            message._title = "title";
                            continue;
                        }
                    case 6: {
                            if (wireType !== 2)
                                break;
                            message.thumbnail = $root.proto.SubProtocol.decode(reader, reader.size(), $undefined, _depth + 1, message.thumbnail);
                            message._thumbnail = "thumbnail";
                            continue;
                        }
                    case 7: {
                            if (wireType !== 0)
                                break;
                            message.previewType = reader.int32();
                            message._previewType = "previewType";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes an ExtendedTextMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.ExtendedTextMessage & proto.ConsumerApplication.ExtendedTextMessage.$Shape} ExtendedTextMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ExtendedTextMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies an ExtendedTextMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            ExtendedTextMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.text != null && $Object.hasOwnProperty.call(message, "text")) {
                    properties._text = 1;
                    {
                        var error = $root.proto.MessageText.verify(message.text, _depth + 1);
                        if (error)
                            return "text." + error;
                    }
                }
                if (message.matchedText != null && $Object.hasOwnProperty.call(message, "matchedText")) {
                    properties._matchedText = 1;
                    if (!$util.isString(message.matchedText))
                        return "matchedText: string expected";
                }
                if (message.canonicalUrl != null && $Object.hasOwnProperty.call(message, "canonicalUrl")) {
                    properties._canonicalUrl = 1;
                    if (!$util.isString(message.canonicalUrl))
                        return "canonicalUrl: string expected";
                }
                if (message.description != null && $Object.hasOwnProperty.call(message, "description")) {
                    properties._description = 1;
                    if (!$util.isString(message.description))
                        return "description: string expected";
                }
                if (message.title != null && $Object.hasOwnProperty.call(message, "title")) {
                    properties._title = 1;
                    if (!$util.isString(message.title))
                        return "title: string expected";
                }
                if (message.thumbnail != null && $Object.hasOwnProperty.call(message, "thumbnail")) {
                    properties._thumbnail = 1;
                    {
                        var error = $root.proto.SubProtocol.verify(message.thumbnail, _depth + 1);
                        if (error)
                            return "thumbnail." + error;
                    }
                }
                if (message.previewType != null && $Object.hasOwnProperty.call(message, "previewType")) {
                    properties._previewType = 1;
                    if (typeof message.previewType !== "number" || (message.previewType | 0) !== message.previewType)
                        return "previewType: enum value expected";
                }
                return null;
            };

            /**
             * Creates an ExtendedTextMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.ExtendedTextMessage} ExtendedTextMessage
             */
            ExtendedTextMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.ExtendedTextMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.ExtendedTextMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.ExtendedTextMessage();
                if (object.text != null) {
                    if (!$util.isObject(object.text))
                        throw $TypeError(".proto.ConsumerApplication.ExtendedTextMessage.text: object expected");
                    message.text = $root.proto.MessageText.fromObject(object.text, _depth + 1);
                }
                if (object.matchedText != null)
                    message.matchedText = $String(object.matchedText);
                if (object.canonicalUrl != null)
                    message.canonicalUrl = $String(object.canonicalUrl);
                if (object.description != null)
                    message.description = $String(object.description);
                if (object.title != null)
                    message.title = $String(object.title);
                if (object.thumbnail != null) {
                    if (!$util.isObject(object.thumbnail))
                        throw $TypeError(".proto.ConsumerApplication.ExtendedTextMessage.thumbnail: object expected");
                    message.thumbnail = $root.proto.SubProtocol.fromObject(object.thumbnail, _depth + 1);
                }
                switch (object.previewType) {
                case "NONE":
                case 0:
                    message.previewType = 0;
                    break;
                case "VIDEO":
                case 1:
                    message.previewType = 1;
                    break;
                default:
                    if (typeof object.previewType === "number" && (object.previewType | 0) === object.previewType)
                        message.previewType = object.previewType;
                }
                return message;
            };

            /**
             * Creates a plain object from an ExtendedTextMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @static
             * @param {proto.ConsumerApplication.ExtendedTextMessage} message ExtendedTextMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            ExtendedTextMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.text != null && $Object.hasOwnProperty.call(message, "text"))
                    object.text = $root.proto.MessageText.toObject(message.text, options, _depth + 1);
                if (message.matchedText != null && $Object.hasOwnProperty.call(message, "matchedText"))
                    object.matchedText = message.matchedText;
                if (message.canonicalUrl != null && $Object.hasOwnProperty.call(message, "canonicalUrl"))
                    object.canonicalUrl = message.canonicalUrl;
                if (message.description != null && $Object.hasOwnProperty.call(message, "description"))
                    object.description = message.description;
                if (message.title != null && $Object.hasOwnProperty.call(message, "title"))
                    object.title = message.title;
                if (message.thumbnail != null && $Object.hasOwnProperty.call(message, "thumbnail"))
                    object.thumbnail = $root.proto.SubProtocol.toObject(message.thumbnail, options, _depth + 1);
                if (message.previewType != null && $Object.hasOwnProperty.call(message, "previewType"))
                    object.previewType = options.enums === $String ? $root.proto.CONSUMER_APPLICATION_EXTENDED_TEXT_MESSAGE_PREVIEW_TYPE[message.previewType] === $undefined ? message.previewType : $root.proto.CONSUMER_APPLICATION_EXTENDED_TEXT_MESSAGE_PREVIEW_TYPE[message.previewType] : message.previewType;
                return object;
            };

            /**
             * Converts this ExtendedTextMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            ExtendedTextMessage.prototype.toJSON = function() {
                return ExtendedTextMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for ExtendedTextMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.ExtendedTextMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            ExtendedTextMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.ExtendedTextMessage";
            };

            return ExtendedTextMessage;
        })();

        ConsumerApplication.GroupInviteMessage = (function() {

            /**
             * Properties of a GroupInviteMessage.
             * @typedef {Object} proto.ConsumerApplication.GroupInviteMessage.$Properties
             * @property {string|null} [groupJid] GroupInviteMessage groupJid
             * @property {string|null} [inviteCode] GroupInviteMessage inviteCode
             * @property {number|Long|null} [inviteExpiration] GroupInviteMessage inviteExpiration
             * @property {string|null} [groupName] GroupInviteMessage groupName
             * @property {Uint8Array|null} [jpegThumbnail] GroupInviteMessage jpegThumbnail
             * @property {proto.MessageText.$Properties|null} [caption] GroupInviteMessage caption
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a GroupInviteMessage.
             * @memberof proto.ConsumerApplication
             * @interface IGroupInviteMessage
             * @augments proto.ConsumerApplication.GroupInviteMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.GroupInviteMessage.$Properties instead.
             */

            /**
             * Shape of a GroupInviteMessage.
             * @typedef {proto.ConsumerApplication.GroupInviteMessage.$Properties} proto.ConsumerApplication.GroupInviteMessage.$Shape
             */

            /**
             * Constructs a new GroupInviteMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a GroupInviteMessage.
             * @constructor
             * @param {proto.ConsumerApplication.GroupInviteMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var GroupInviteMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * GroupInviteMessage groupJid.
             * @member {string|null|undefined} groupJid
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @instance
             */
            GroupInviteMessage.prototype.groupJid = null;

            /**
             * GroupInviteMessage inviteCode.
             * @member {string|null|undefined} inviteCode
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @instance
             */
            GroupInviteMessage.prototype.inviteCode = null;

            /**
             * GroupInviteMessage inviteExpiration.
             * @member {number|Long|null|undefined} inviteExpiration
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @instance
             */
            GroupInviteMessage.prototype.inviteExpiration = null;

            /**
             * GroupInviteMessage groupName.
             * @member {string|null|undefined} groupName
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @instance
             */
            GroupInviteMessage.prototype.groupName = null;

            /**
             * GroupInviteMessage jpegThumbnail.
             * @member {Uint8Array|null|undefined} jpegThumbnail
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @instance
             */
            GroupInviteMessage.prototype.jpegThumbnail = null;

            /**
             * GroupInviteMessage caption.
             * @member {proto.MessageText.$Properties|null|undefined} caption
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @instance
             */
            GroupInviteMessage.prototype.caption = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(GroupInviteMessage.prototype, "_groupJid", {
                get: $util.oneOfGetter($oneOfFields = ["groupJid"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(GroupInviteMessage.prototype, "_inviteCode", {
                get: $util.oneOfGetter($oneOfFields = ["inviteCode"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(GroupInviteMessage.prototype, "_inviteExpiration", {
                get: $util.oneOfGetter($oneOfFields = ["inviteExpiration"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(GroupInviteMessage.prototype, "_groupName", {
                get: $util.oneOfGetter($oneOfFields = ["groupName"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(GroupInviteMessage.prototype, "_jpegThumbnail", {
                get: $util.oneOfGetter($oneOfFields = ["jpegThumbnail"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(GroupInviteMessage.prototype, "_caption", {
                get: $util.oneOfGetter($oneOfFields = ["caption"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new GroupInviteMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @static
             * @param {proto.ConsumerApplication.GroupInviteMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.GroupInviteMessage} GroupInviteMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.GroupInviteMessage.$Shape): proto.ConsumerApplication.GroupInviteMessage & proto.ConsumerApplication.GroupInviteMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.GroupInviteMessage.$Properties): proto.ConsumerApplication.GroupInviteMessage;
             * }}
             */
            GroupInviteMessage.create = function(properties) {
                return new GroupInviteMessage(properties);
            };

            /**
             * Encodes the specified GroupInviteMessage message. Does not implicitly {@link proto.ConsumerApplication.GroupInviteMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @static
             * @param {proto.ConsumerApplication.GroupInviteMessage.$Properties} message GroupInviteMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            GroupInviteMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.groupJid != null && $Object.hasOwnProperty.call(message, "groupJid"))
                    writer.uint32(/* id 1, wireType 2 =*/10).string(message.groupJid);
                if (message.inviteCode != null && $Object.hasOwnProperty.call(message, "inviteCode"))
                    writer.uint32(/* id 2, wireType 2 =*/18).string(message.inviteCode);
                if (message.inviteExpiration != null && $Object.hasOwnProperty.call(message, "inviteExpiration"))
                    writer.uint32(/* id 3, wireType 0 =*/24).int64(message.inviteExpiration);
                if (message.groupName != null && $Object.hasOwnProperty.call(message, "groupName"))
                    writer.uint32(/* id 4, wireType 2 =*/34).string(message.groupName);
                if (message.jpegThumbnail != null && $Object.hasOwnProperty.call(message, "jpegThumbnail"))
                    writer.uint32(/* id 5, wireType 2 =*/42).bytes(message.jpegThumbnail);
                if (message.caption != null && $Object.hasOwnProperty.call(message, "caption"))
                    $root.proto.MessageText.encode(message.caption, writer.uint32(/* id 6, wireType 2 =*/50).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified GroupInviteMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.GroupInviteMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @static
             * @param {proto.ConsumerApplication.GroupInviteMessage.$Properties} message GroupInviteMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            GroupInviteMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a GroupInviteMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.GroupInviteMessage & proto.ConsumerApplication.GroupInviteMessage.$Shape} GroupInviteMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            GroupInviteMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.GroupInviteMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.groupJid = reader.stringVerify();
                            message._groupJid = "groupJid";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.inviteCode = reader.stringVerify();
                            message._inviteCode = "inviteCode";
                            continue;
                        }
                    case 3: {
                            if (wireType !== 0)
                                break;
                            message.inviteExpiration = reader.int64();
                            message._inviteExpiration = "inviteExpiration";
                            continue;
                        }
                    case 4: {
                            if (wireType !== 2)
                                break;
                            message.groupName = reader.stringVerify();
                            message._groupName = "groupName";
                            continue;
                        }
                    case 5: {
                            if (wireType !== 2)
                                break;
                            message.jpegThumbnail = reader.bytes();
                            message._jpegThumbnail = "jpegThumbnail";
                            continue;
                        }
                    case 6: {
                            if (wireType !== 2)
                                break;
                            message.caption = $root.proto.MessageText.decode(reader, reader.size(), $undefined, _depth + 1, message.caption);
                            message._caption = "caption";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a GroupInviteMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.GroupInviteMessage & proto.ConsumerApplication.GroupInviteMessage.$Shape} GroupInviteMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            GroupInviteMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a GroupInviteMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            GroupInviteMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.groupJid != null && $Object.hasOwnProperty.call(message, "groupJid")) {
                    properties._groupJid = 1;
                    if (!$util.isString(message.groupJid))
                        return "groupJid: string expected";
                }
                if (message.inviteCode != null && $Object.hasOwnProperty.call(message, "inviteCode")) {
                    properties._inviteCode = 1;
                    if (!$util.isString(message.inviteCode))
                        return "inviteCode: string expected";
                }
                if (message.inviteExpiration != null && $Object.hasOwnProperty.call(message, "inviteExpiration")) {
                    properties._inviteExpiration = 1;
                    if (!$util.isInteger(message.inviteExpiration) && !(message.inviteExpiration && $util.isInteger(message.inviteExpiration.low) && $util.isInteger(message.inviteExpiration.high)))
                        return "inviteExpiration: integer|Long expected";
                }
                if (message.groupName != null && $Object.hasOwnProperty.call(message, "groupName")) {
                    properties._groupName = 1;
                    if (!$util.isString(message.groupName))
                        return "groupName: string expected";
                }
                if (message.jpegThumbnail != null && $Object.hasOwnProperty.call(message, "jpegThumbnail")) {
                    properties._jpegThumbnail = 1;
                    if (!(message.jpegThumbnail && typeof message.jpegThumbnail.length === "number" || $util.isString(message.jpegThumbnail)))
                        return "jpegThumbnail: buffer expected";
                }
                if (message.caption != null && $Object.hasOwnProperty.call(message, "caption")) {
                    properties._caption = 1;
                    {
                        var error = $root.proto.MessageText.verify(message.caption, _depth + 1);
                        if (error)
                            return "caption." + error;
                    }
                }
                return null;
            };

            /**
             * Creates a GroupInviteMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.GroupInviteMessage} GroupInviteMessage
             */
            GroupInviteMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.GroupInviteMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.GroupInviteMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.GroupInviteMessage();
                if (object.groupJid != null)
                    message.groupJid = $String(object.groupJid);
                if (object.inviteCode != null)
                    message.inviteCode = $String(object.inviteCode);
                if (object.inviteExpiration != null)
                    if ($util.Long)
                        message.inviteExpiration = $util.Long.fromValue(object.inviteExpiration, false);
                    else if (typeof object.inviteExpiration === "string")
                        message.inviteExpiration = $parseInt(object.inviteExpiration, 10);
                    else if (typeof object.inviteExpiration === "number")
                        message.inviteExpiration = object.inviteExpiration;
                    else if (typeof object.inviteExpiration === "object")
                        message.inviteExpiration = new $util.LongBits(object.inviteExpiration.low >>> 0, object.inviteExpiration.high >>> 0).toNumber();
                if (object.groupName != null)
                    message.groupName = $String(object.groupName);
                if (object.jpegThumbnail != null)
                    if (typeof object.jpegThumbnail === "string")
                        $util.base64.decode(object.jpegThumbnail, message.jpegThumbnail = $util.newBuffer($util.base64.length(object.jpegThumbnail)), 0);
                    else if (object.jpegThumbnail.length >= 0)
                        message.jpegThumbnail = object.jpegThumbnail;
                if (object.caption != null) {
                    if (!$util.isObject(object.caption))
                        throw $TypeError(".proto.ConsumerApplication.GroupInviteMessage.caption: object expected");
                    message.caption = $root.proto.MessageText.fromObject(object.caption, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from a GroupInviteMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @static
             * @param {proto.ConsumerApplication.GroupInviteMessage} message GroupInviteMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            GroupInviteMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.groupJid != null && $Object.hasOwnProperty.call(message, "groupJid"))
                    object.groupJid = message.groupJid;
                if (message.inviteCode != null && $Object.hasOwnProperty.call(message, "inviteCode"))
                    object.inviteCode = message.inviteCode;
                if (message.inviteExpiration != null && $Object.hasOwnProperty.call(message, "inviteExpiration"))
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.inviteExpiration = typeof message.inviteExpiration === "number" ? $BigInt(message.inviteExpiration) : $util.Long.fromBits(message.inviteExpiration.low >>> 0, message.inviteExpiration.high >>> 0, false).toBigInt();
                    else if (typeof message.inviteExpiration === "number")
                        object.inviteExpiration = options.longs === $String ? $String(message.inviteExpiration) : message.inviteExpiration;
                    else
                        object.inviteExpiration = options.longs === $String ? $util.Long.prototype.toString.call(message.inviteExpiration) : options.longs === $Number ? new $util.LongBits(message.inviteExpiration.low >>> 0, message.inviteExpiration.high >>> 0).toNumber() : message.inviteExpiration;
                if (message.groupName != null && $Object.hasOwnProperty.call(message, "groupName"))
                    object.groupName = message.groupName;
                if (message.jpegThumbnail != null && $Object.hasOwnProperty.call(message, "jpegThumbnail"))
                    object.jpegThumbnail = options.bytes === $String ? $util.base64.encode(message.jpegThumbnail, 0, message.jpegThumbnail.length) : options.bytes === $Array ? $Array.prototype.slice.call(message.jpegThumbnail) : message.jpegThumbnail;
                if (message.caption != null && $Object.hasOwnProperty.call(message, "caption"))
                    object.caption = $root.proto.MessageText.toObject(message.caption, options, _depth + 1);
                return object;
            };

            /**
             * Converts this GroupInviteMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            GroupInviteMessage.prototype.toJSON = function() {
                return GroupInviteMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for GroupInviteMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.GroupInviteMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            GroupInviteMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.GroupInviteMessage";
            };

            return GroupInviteMessage;
        })();

        ConsumerApplication.ImageMessage = (function() {

            /**
             * Properties of an ImageMessage.
             * @typedef {Object} proto.ConsumerApplication.ImageMessage.$Properties
             * @property {proto.SubProtocol.$Properties|null} [image] ImageMessage image
             * @property {proto.MessageText.$Properties|null} [caption] ImageMessage caption
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of an ImageMessage.
             * @memberof proto.ConsumerApplication
             * @interface IImageMessage
             * @augments proto.ConsumerApplication.ImageMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.ImageMessage.$Properties instead.
             */

            /**
             * Shape of an ImageMessage.
             * @typedef {proto.ConsumerApplication.ImageMessage.$Properties} proto.ConsumerApplication.ImageMessage.$Shape
             */

            /**
             * Constructs a new ImageMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents an ImageMessage.
             * @constructor
             * @param {proto.ConsumerApplication.ImageMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var ImageMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * ImageMessage image.
             * @member {proto.SubProtocol.$Properties|null|undefined} image
             * @memberof proto.ConsumerApplication.ImageMessage
             * @instance
             */
            ImageMessage.prototype.image = null;

            /**
             * ImageMessage caption.
             * @member {proto.MessageText.$Properties|null|undefined} caption
             * @memberof proto.ConsumerApplication.ImageMessage
             * @instance
             */
            ImageMessage.prototype.caption = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ImageMessage.prototype, "_image", {
                get: $util.oneOfGetter($oneOfFields = ["image"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ImageMessage.prototype, "_caption", {
                get: $util.oneOfGetter($oneOfFields = ["caption"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new ImageMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.ImageMessage
             * @static
             * @param {proto.ConsumerApplication.ImageMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.ImageMessage} ImageMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.ImageMessage.$Shape): proto.ConsumerApplication.ImageMessage & proto.ConsumerApplication.ImageMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.ImageMessage.$Properties): proto.ConsumerApplication.ImageMessage;
             * }}
             */
            ImageMessage.create = function(properties) {
                return new ImageMessage(properties);
            };

            /**
             * Encodes the specified ImageMessage message. Does not implicitly {@link proto.ConsumerApplication.ImageMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.ImageMessage
             * @static
             * @param {proto.ConsumerApplication.ImageMessage.$Properties} message ImageMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ImageMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.image != null && $Object.hasOwnProperty.call(message, "image"))
                    $root.proto.SubProtocol.encode(message.image, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.caption != null && $Object.hasOwnProperty.call(message, "caption"))
                    $root.proto.MessageText.encode(message.caption, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified ImageMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.ImageMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.ImageMessage
             * @static
             * @param {proto.ConsumerApplication.ImageMessage.$Properties} message ImageMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ImageMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes an ImageMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.ImageMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.ImageMessage & proto.ConsumerApplication.ImageMessage.$Shape} ImageMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ImageMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.ImageMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.image = $root.proto.SubProtocol.decode(reader, reader.size(), $undefined, _depth + 1, message.image);
                            message._image = "image";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.caption = $root.proto.MessageText.decode(reader, reader.size(), $undefined, _depth + 1, message.caption);
                            message._caption = "caption";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes an ImageMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.ImageMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.ImageMessage & proto.ConsumerApplication.ImageMessage.$Shape} ImageMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ImageMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies an ImageMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.ImageMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            ImageMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.image != null && $Object.hasOwnProperty.call(message, "image")) {
                    properties._image = 1;
                    {
                        var error = $root.proto.SubProtocol.verify(message.image, _depth + 1);
                        if (error)
                            return "image." + error;
                    }
                }
                if (message.caption != null && $Object.hasOwnProperty.call(message, "caption")) {
                    properties._caption = 1;
                    {
                        var error = $root.proto.MessageText.verify(message.caption, _depth + 1);
                        if (error)
                            return "caption." + error;
                    }
                }
                return null;
            };

            /**
             * Creates an ImageMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.ImageMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.ImageMessage} ImageMessage
             */
            ImageMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.ImageMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.ImageMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.ImageMessage();
                if (object.image != null) {
                    if (!$util.isObject(object.image))
                        throw $TypeError(".proto.ConsumerApplication.ImageMessage.image: object expected");
                    message.image = $root.proto.SubProtocol.fromObject(object.image, _depth + 1);
                }
                if (object.caption != null) {
                    if (!$util.isObject(object.caption))
                        throw $TypeError(".proto.ConsumerApplication.ImageMessage.caption: object expected");
                    message.caption = $root.proto.MessageText.fromObject(object.caption, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from an ImageMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.ImageMessage
             * @static
             * @param {proto.ConsumerApplication.ImageMessage} message ImageMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            ImageMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.image != null && $Object.hasOwnProperty.call(message, "image"))
                    object.image = $root.proto.SubProtocol.toObject(message.image, options, _depth + 1);
                if (message.caption != null && $Object.hasOwnProperty.call(message, "caption"))
                    object.caption = $root.proto.MessageText.toObject(message.caption, options, _depth + 1);
                return object;
            };

            /**
             * Converts this ImageMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.ImageMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            ImageMessage.prototype.toJSON = function() {
                return ImageMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for ImageMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.ImageMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            ImageMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.ImageMessage";
            };

            return ImageMessage;
        })();

        ConsumerApplication.InteractiveAnnotation = (function() {

            /**
             * Properties of an InteractiveAnnotation.
             * @typedef {Object} proto.ConsumerApplication.InteractiveAnnotation.$Properties
             * @property {Array.<proto.ConsumerApplication.Point.$Properties>|null} [polygonVertices] InteractiveAnnotation polygonVertices
             * @property {proto.ConsumerApplication.Location.$Properties|null} [location] InteractiveAnnotation location
             * @property {"location"} [action] InteractiveAnnotation action
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of an InteractiveAnnotation.
             * @memberof proto.ConsumerApplication
             * @interface IInteractiveAnnotation
             * @augments proto.ConsumerApplication.InteractiveAnnotation.$Properties
             * @deprecated Use proto.ConsumerApplication.InteractiveAnnotation.$Properties instead.
             */

            /**
             * Narrowed shape of an InteractiveAnnotation.
             * @typedef {{
             *   polygonVertices?: Array.<proto.ConsumerApplication.Point.$Shape>|null;
             *   location?: proto.ConsumerApplication.Location.$Shape|null;
             *   $unknowns?: Array.<Uint8Array>;
             * } & (
             *   ({ action?: undefined; location?: null }|{ action?: "location"; location: proto.ConsumerApplication.Location.$Shape })
             * )} proto.ConsumerApplication.InteractiveAnnotation.$Shape
             */

            /**
             * Constructs a new InteractiveAnnotation.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents an InteractiveAnnotation.
             * @constructor
             * @param {proto.ConsumerApplication.InteractiveAnnotation.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var InteractiveAnnotation = function (properties) {
                this.polygonVertices = [];
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * InteractiveAnnotation polygonVertices.
             * @member {Array.<proto.ConsumerApplication.Point.$Properties>} polygonVertices
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @instance
             */
            InteractiveAnnotation.prototype.polygonVertices = $util.emptyArray;

            /**
             * InteractiveAnnotation location.
             * @member {proto.ConsumerApplication.Location.$Properties|null|undefined} location
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @instance
             */
            InteractiveAnnotation.prototype.location = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            /**
             * InteractiveAnnotation action.
             * @member {"location"|undefined} action
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @instance
             */
            $Object.defineProperty(InteractiveAnnotation.prototype, "action", {
                get: $util.oneOfGetter($oneOfFields = ["location"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new InteractiveAnnotation instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @static
             * @param {proto.ConsumerApplication.InteractiveAnnotation.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.InteractiveAnnotation} InteractiveAnnotation instance
             * @type {{
             *   (properties: proto.ConsumerApplication.InteractiveAnnotation.$Shape): proto.ConsumerApplication.InteractiveAnnotation & proto.ConsumerApplication.InteractiveAnnotation.$Shape;
             *   (properties?: proto.ConsumerApplication.InteractiveAnnotation.$Properties): proto.ConsumerApplication.InteractiveAnnotation;
             * }}
             */
            InteractiveAnnotation.create = function(properties) {
                return new InteractiveAnnotation(properties);
            };

            /**
             * Encodes the specified InteractiveAnnotation message. Does not implicitly {@link proto.ConsumerApplication.InteractiveAnnotation.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @static
             * @param {proto.ConsumerApplication.InteractiveAnnotation.$Properties} message InteractiveAnnotation message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            InteractiveAnnotation.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.polygonVertices != null && message.polygonVertices.length)
                    for (var i = 0; i < message.polygonVertices.length; ++i)
                        $root.proto.ConsumerApplication.Point.encode(message.polygonVertices[i], writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.location != null && $Object.hasOwnProperty.call(message, "location"))
                    $root.proto.ConsumerApplication.Location.encode(message.location, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified InteractiveAnnotation message, length delimited. Does not implicitly {@link proto.ConsumerApplication.InteractiveAnnotation.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @static
             * @param {proto.ConsumerApplication.InteractiveAnnotation.$Properties} message InteractiveAnnotation message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            InteractiveAnnotation.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes an InteractiveAnnotation message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.InteractiveAnnotation & proto.ConsumerApplication.InteractiveAnnotation.$Shape} InteractiveAnnotation
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            InteractiveAnnotation.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.InteractiveAnnotation();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            if (!(message.polygonVertices && message.polygonVertices.length))
                                message.polygonVertices = [];
                            message.polygonVertices.push($root.proto.ConsumerApplication.Point.decode(reader, reader.size(), $undefined, _depth + 1));
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.location = $root.proto.ConsumerApplication.Location.decode(reader, reader.size(), $undefined, _depth + 1, message.location);
                            message.action = "location";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes an InteractiveAnnotation message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.InteractiveAnnotation & proto.ConsumerApplication.InteractiveAnnotation.$Shape} InteractiveAnnotation
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            InteractiveAnnotation.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies an InteractiveAnnotation message.
             * @function verify
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            InteractiveAnnotation.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.polygonVertices != null && $Object.hasOwnProperty.call(message, "polygonVertices")) {
                    if (!$Array.isArray(message.polygonVertices))
                        return "polygonVertices: array expected";
                    for (var i = 0; i < message.polygonVertices.length; ++i) {
                        var error = $root.proto.ConsumerApplication.Point.verify(message.polygonVertices[i], _depth + 1);
                        if (error)
                            return "polygonVertices." + error;
                    }
                }
                if (message.location != null && $Object.hasOwnProperty.call(message, "location")) {
                    properties.action = 1;
                    {
                        var error = $root.proto.ConsumerApplication.Location.verify(message.location, _depth + 1);
                        if (error)
                            return "location." + error;
                    }
                }
                return null;
            };

            /**
             * Creates an InteractiveAnnotation message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.InteractiveAnnotation} InteractiveAnnotation
             */
            InteractiveAnnotation.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.InteractiveAnnotation)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.InteractiveAnnotation: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.InteractiveAnnotation();
                if (object.polygonVertices) {
                    if (!$Array.isArray(object.polygonVertices))
                        throw $TypeError(".proto.ConsumerApplication.InteractiveAnnotation.polygonVertices: array expected");
                    message.polygonVertices = $Array(object.polygonVertices.length);
                    for (var i = 0; i < object.polygonVertices.length; ++i) {
                        if (!$util.isObject(object.polygonVertices[i]))
                            throw $TypeError(".proto.ConsumerApplication.InteractiveAnnotation.polygonVertices: object expected");
                        message.polygonVertices[i] = $root.proto.ConsumerApplication.Point.fromObject(object.polygonVertices[i], _depth + 1);
                    }
                }
                if (object.location != null) {
                    if (!$util.isObject(object.location))
                        throw $TypeError(".proto.ConsumerApplication.InteractiveAnnotation.location: object expected");
                    message.location = $root.proto.ConsumerApplication.Location.fromObject(object.location, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from an InteractiveAnnotation message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @static
             * @param {proto.ConsumerApplication.InteractiveAnnotation} message InteractiveAnnotation
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            InteractiveAnnotation.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (options.arrays || options.defaults)
                    object.polygonVertices = [];
                if (message.polygonVertices && message.polygonVertices.length) {
                    object.polygonVertices = $Array(message.polygonVertices.length);
                    for (var j = 0; j < message.polygonVertices.length; ++j)
                        object.polygonVertices[j] = $root.proto.ConsumerApplication.Point.toObject(message.polygonVertices[j], options, _depth + 1);
                }
                if (message.location != null && $Object.hasOwnProperty.call(message, "location")) {
                    object.location = $root.proto.ConsumerApplication.Location.toObject(message.location, options, _depth + 1);
                    if (options.oneofs)
                        object.action = "location";
                }
                return object;
            };

            /**
             * Converts this InteractiveAnnotation to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            InteractiveAnnotation.prototype.toJSON = function() {
                return InteractiveAnnotation.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for InteractiveAnnotation
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.InteractiveAnnotation
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            InteractiveAnnotation.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.InteractiveAnnotation";
            };

            return InteractiveAnnotation;
        })();

        ConsumerApplication.LiveLocationMessage = (function() {

            /**
             * Properties of a LiveLocationMessage.
             * @typedef {Object} proto.ConsumerApplication.LiveLocationMessage.$Properties
             * @property {proto.ConsumerApplication.Location.$Properties|null} [location] LiveLocationMessage location
             * @property {number|null} [accuracyInMeters] LiveLocationMessage accuracyInMeters
             * @property {number|null} [speedInMps] LiveLocationMessage speedInMps
             * @property {number|null} [degreesClockwiseFromMagneticNorth] LiveLocationMessage degreesClockwiseFromMagneticNorth
             * @property {proto.MessageText.$Properties|null} [caption] LiveLocationMessage caption
             * @property {number|Long|null} [sequenceNumber] LiveLocationMessage sequenceNumber
             * @property {number|null} [timeOffset] LiveLocationMessage timeOffset
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a LiveLocationMessage.
             * @memberof proto.ConsumerApplication
             * @interface ILiveLocationMessage
             * @augments proto.ConsumerApplication.LiveLocationMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.LiveLocationMessage.$Properties instead.
             */

            /**
             * Shape of a LiveLocationMessage.
             * @typedef {proto.ConsumerApplication.LiveLocationMessage.$Properties} proto.ConsumerApplication.LiveLocationMessage.$Shape
             */

            /**
             * Constructs a new LiveLocationMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a LiveLocationMessage.
             * @constructor
             * @param {proto.ConsumerApplication.LiveLocationMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var LiveLocationMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * LiveLocationMessage location.
             * @member {proto.ConsumerApplication.Location.$Properties|null|undefined} location
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @instance
             */
            LiveLocationMessage.prototype.location = null;

            /**
             * LiveLocationMessage accuracyInMeters.
             * @member {number|null|undefined} accuracyInMeters
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @instance
             */
            LiveLocationMessage.prototype.accuracyInMeters = null;

            /**
             * LiveLocationMessage speedInMps.
             * @member {number|null|undefined} speedInMps
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @instance
             */
            LiveLocationMessage.prototype.speedInMps = null;

            /**
             * LiveLocationMessage degreesClockwiseFromMagneticNorth.
             * @member {number|null|undefined} degreesClockwiseFromMagneticNorth
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @instance
             */
            LiveLocationMessage.prototype.degreesClockwiseFromMagneticNorth = null;

            /**
             * LiveLocationMessage caption.
             * @member {proto.MessageText.$Properties|null|undefined} caption
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @instance
             */
            LiveLocationMessage.prototype.caption = null;

            /**
             * LiveLocationMessage sequenceNumber.
             * @member {number|Long|null|undefined} sequenceNumber
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @instance
             */
            LiveLocationMessage.prototype.sequenceNumber = null;

            /**
             * LiveLocationMessage timeOffset.
             * @member {number|null|undefined} timeOffset
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @instance
             */
            LiveLocationMessage.prototype.timeOffset = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(LiveLocationMessage.prototype, "_location", {
                get: $util.oneOfGetter($oneOfFields = ["location"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(LiveLocationMessage.prototype, "_accuracyInMeters", {
                get: $util.oneOfGetter($oneOfFields = ["accuracyInMeters"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(LiveLocationMessage.prototype, "_speedInMps", {
                get: $util.oneOfGetter($oneOfFields = ["speedInMps"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(LiveLocationMessage.prototype, "_degreesClockwiseFromMagneticNorth", {
                get: $util.oneOfGetter($oneOfFields = ["degreesClockwiseFromMagneticNorth"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(LiveLocationMessage.prototype, "_caption", {
                get: $util.oneOfGetter($oneOfFields = ["caption"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(LiveLocationMessage.prototype, "_sequenceNumber", {
                get: $util.oneOfGetter($oneOfFields = ["sequenceNumber"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(LiveLocationMessage.prototype, "_timeOffset", {
                get: $util.oneOfGetter($oneOfFields = ["timeOffset"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new LiveLocationMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @static
             * @param {proto.ConsumerApplication.LiveLocationMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.LiveLocationMessage} LiveLocationMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.LiveLocationMessage.$Shape): proto.ConsumerApplication.LiveLocationMessage & proto.ConsumerApplication.LiveLocationMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.LiveLocationMessage.$Properties): proto.ConsumerApplication.LiveLocationMessage;
             * }}
             */
            LiveLocationMessage.create = function(properties) {
                return new LiveLocationMessage(properties);
            };

            /**
             * Encodes the specified LiveLocationMessage message. Does not implicitly {@link proto.ConsumerApplication.LiveLocationMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @static
             * @param {proto.ConsumerApplication.LiveLocationMessage.$Properties} message LiveLocationMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            LiveLocationMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.location != null && $Object.hasOwnProperty.call(message, "location"))
                    $root.proto.ConsumerApplication.Location.encode(message.location, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.accuracyInMeters != null && $Object.hasOwnProperty.call(message, "accuracyInMeters"))
                    writer.uint32(/* id 2, wireType 0 =*/16).uint32(message.accuracyInMeters);
                if (message.speedInMps != null && $Object.hasOwnProperty.call(message, "speedInMps"))
                    writer.uint32(/* id 3, wireType 5 =*/29).float(message.speedInMps);
                if (message.degreesClockwiseFromMagneticNorth != null && $Object.hasOwnProperty.call(message, "degreesClockwiseFromMagneticNorth"))
                    writer.uint32(/* id 4, wireType 0 =*/32).uint32(message.degreesClockwiseFromMagneticNorth);
                if (message.caption != null && $Object.hasOwnProperty.call(message, "caption"))
                    $root.proto.MessageText.encode(message.caption, writer.uint32(/* id 5, wireType 2 =*/42).fork(), _depth + 1).ldelim();
                if (message.sequenceNumber != null && $Object.hasOwnProperty.call(message, "sequenceNumber"))
                    writer.uint32(/* id 6, wireType 0 =*/48).int64(message.sequenceNumber);
                if (message.timeOffset != null && $Object.hasOwnProperty.call(message, "timeOffset"))
                    writer.uint32(/* id 7, wireType 0 =*/56).uint32(message.timeOffset);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified LiveLocationMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.LiveLocationMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @static
             * @param {proto.ConsumerApplication.LiveLocationMessage.$Properties} message LiveLocationMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            LiveLocationMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a LiveLocationMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.LiveLocationMessage & proto.ConsumerApplication.LiveLocationMessage.$Shape} LiveLocationMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            LiveLocationMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.LiveLocationMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.location = $root.proto.ConsumerApplication.Location.decode(reader, reader.size(), $undefined, _depth + 1, message.location);
                            message._location = "location";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 0)
                                break;
                            message.accuracyInMeters = reader.uint32();
                            message._accuracyInMeters = "accuracyInMeters";
                            continue;
                        }
                    case 3: {
                            if (wireType !== 5)
                                break;
                            message.speedInMps = reader.float();
                            message._speedInMps = "speedInMps";
                            continue;
                        }
                    case 4: {
                            if (wireType !== 0)
                                break;
                            message.degreesClockwiseFromMagneticNorth = reader.uint32();
                            message._degreesClockwiseFromMagneticNorth = "degreesClockwiseFromMagneticNorth";
                            continue;
                        }
                    case 5: {
                            if (wireType !== 2)
                                break;
                            message.caption = $root.proto.MessageText.decode(reader, reader.size(), $undefined, _depth + 1, message.caption);
                            message._caption = "caption";
                            continue;
                        }
                    case 6: {
                            if (wireType !== 0)
                                break;
                            message.sequenceNumber = reader.int64();
                            message._sequenceNumber = "sequenceNumber";
                            continue;
                        }
                    case 7: {
                            if (wireType !== 0)
                                break;
                            message.timeOffset = reader.uint32();
                            message._timeOffset = "timeOffset";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a LiveLocationMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.LiveLocationMessage & proto.ConsumerApplication.LiveLocationMessage.$Shape} LiveLocationMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            LiveLocationMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a LiveLocationMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            LiveLocationMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.location != null && $Object.hasOwnProperty.call(message, "location")) {
                    properties._location = 1;
                    {
                        var error = $root.proto.ConsumerApplication.Location.verify(message.location, _depth + 1);
                        if (error)
                            return "location." + error;
                    }
                }
                if (message.accuracyInMeters != null && $Object.hasOwnProperty.call(message, "accuracyInMeters")) {
                    properties._accuracyInMeters = 1;
                    if (!$util.isInteger(message.accuracyInMeters))
                        return "accuracyInMeters: integer expected";
                }
                if (message.speedInMps != null && $Object.hasOwnProperty.call(message, "speedInMps")) {
                    properties._speedInMps = 1;
                    if (typeof message.speedInMps !== "number")
                        return "speedInMps: number expected";
                }
                if (message.degreesClockwiseFromMagneticNorth != null && $Object.hasOwnProperty.call(message, "degreesClockwiseFromMagneticNorth")) {
                    properties._degreesClockwiseFromMagneticNorth = 1;
                    if (!$util.isInteger(message.degreesClockwiseFromMagneticNorth))
                        return "degreesClockwiseFromMagneticNorth: integer expected";
                }
                if (message.caption != null && $Object.hasOwnProperty.call(message, "caption")) {
                    properties._caption = 1;
                    {
                        var error = $root.proto.MessageText.verify(message.caption, _depth + 1);
                        if (error)
                            return "caption." + error;
                    }
                }
                if (message.sequenceNumber != null && $Object.hasOwnProperty.call(message, "sequenceNumber")) {
                    properties._sequenceNumber = 1;
                    if (!$util.isInteger(message.sequenceNumber) && !(message.sequenceNumber && $util.isInteger(message.sequenceNumber.low) && $util.isInteger(message.sequenceNumber.high)))
                        return "sequenceNumber: integer|Long expected";
                }
                if (message.timeOffset != null && $Object.hasOwnProperty.call(message, "timeOffset")) {
                    properties._timeOffset = 1;
                    if (!$util.isInteger(message.timeOffset))
                        return "timeOffset: integer expected";
                }
                return null;
            };

            /**
             * Creates a LiveLocationMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.LiveLocationMessage} LiveLocationMessage
             */
            LiveLocationMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.LiveLocationMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.LiveLocationMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.LiveLocationMessage();
                if (object.location != null) {
                    if (!$util.isObject(object.location))
                        throw $TypeError(".proto.ConsumerApplication.LiveLocationMessage.location: object expected");
                    message.location = $root.proto.ConsumerApplication.Location.fromObject(object.location, _depth + 1);
                }
                if (object.accuracyInMeters != null)
                    message.accuracyInMeters = object.accuracyInMeters >>> 0;
                if (object.speedInMps != null)
                    message.speedInMps = $Number(object.speedInMps);
                if (object.degreesClockwiseFromMagneticNorth != null)
                    message.degreesClockwiseFromMagneticNorth = object.degreesClockwiseFromMagneticNorth >>> 0;
                if (object.caption != null) {
                    if (!$util.isObject(object.caption))
                        throw $TypeError(".proto.ConsumerApplication.LiveLocationMessage.caption: object expected");
                    message.caption = $root.proto.MessageText.fromObject(object.caption, _depth + 1);
                }
                if (object.sequenceNumber != null)
                    if ($util.Long)
                        message.sequenceNumber = $util.Long.fromValue(object.sequenceNumber, false);
                    else if (typeof object.sequenceNumber === "string")
                        message.sequenceNumber = $parseInt(object.sequenceNumber, 10);
                    else if (typeof object.sequenceNumber === "number")
                        message.sequenceNumber = object.sequenceNumber;
                    else if (typeof object.sequenceNumber === "object")
                        message.sequenceNumber = new $util.LongBits(object.sequenceNumber.low >>> 0, object.sequenceNumber.high >>> 0).toNumber();
                if (object.timeOffset != null)
                    message.timeOffset = object.timeOffset >>> 0;
                return message;
            };

            /**
             * Creates a plain object from a LiveLocationMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @static
             * @param {proto.ConsumerApplication.LiveLocationMessage} message LiveLocationMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            LiveLocationMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.location != null && $Object.hasOwnProperty.call(message, "location"))
                    object.location = $root.proto.ConsumerApplication.Location.toObject(message.location, options, _depth + 1);
                if (message.accuracyInMeters != null && $Object.hasOwnProperty.call(message, "accuracyInMeters"))
                    object.accuracyInMeters = message.accuracyInMeters;
                if (message.speedInMps != null && $Object.hasOwnProperty.call(message, "speedInMps"))
                    object.speedInMps = options.json && !$isFinite(message.speedInMps) ? $String(message.speedInMps) : message.speedInMps;
                if (message.degreesClockwiseFromMagneticNorth != null && $Object.hasOwnProperty.call(message, "degreesClockwiseFromMagneticNorth"))
                    object.degreesClockwiseFromMagneticNorth = message.degreesClockwiseFromMagneticNorth;
                if (message.caption != null && $Object.hasOwnProperty.call(message, "caption"))
                    object.caption = $root.proto.MessageText.toObject(message.caption, options, _depth + 1);
                if (message.sequenceNumber != null && $Object.hasOwnProperty.call(message, "sequenceNumber"))
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.sequenceNumber = typeof message.sequenceNumber === "number" ? $BigInt(message.sequenceNumber) : $util.Long.fromBits(message.sequenceNumber.low >>> 0, message.sequenceNumber.high >>> 0, false).toBigInt();
                    else if (typeof message.sequenceNumber === "number")
                        object.sequenceNumber = options.longs === $String ? $String(message.sequenceNumber) : message.sequenceNumber;
                    else
                        object.sequenceNumber = options.longs === $String ? $util.Long.prototype.toString.call(message.sequenceNumber) : options.longs === $Number ? new $util.LongBits(message.sequenceNumber.low >>> 0, message.sequenceNumber.high >>> 0).toNumber() : message.sequenceNumber;
                if (message.timeOffset != null && $Object.hasOwnProperty.call(message, "timeOffset"))
                    object.timeOffset = message.timeOffset;
                return object;
            };

            /**
             * Converts this LiveLocationMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            LiveLocationMessage.prototype.toJSON = function() {
                return LiveLocationMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for LiveLocationMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.LiveLocationMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            LiveLocationMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.LiveLocationMessage";
            };

            return LiveLocationMessage;
        })();

        ConsumerApplication.Location = (function() {

            /**
             * Properties of a Location.
             * @typedef {Object} proto.ConsumerApplication.Location.$Properties
             * @property {number|null} [degreesLatitude] Location degreesLatitude
             * @property {number|null} [degreesLongitude] Location degreesLongitude
             * @property {string|null} [name] Location name
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a Location.
             * @memberof proto.ConsumerApplication
             * @interface ILocation
             * @augments proto.ConsumerApplication.Location.$Properties
             * @deprecated Use proto.ConsumerApplication.Location.$Properties instead.
             */

            /**
             * Shape of a Location.
             * @typedef {proto.ConsumerApplication.Location.$Properties} proto.ConsumerApplication.Location.$Shape
             */

            /**
             * Constructs a new Location.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a Location.
             * @constructor
             * @param {proto.ConsumerApplication.Location.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var Location = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * Location degreesLatitude.
             * @member {number|null|undefined} degreesLatitude
             * @memberof proto.ConsumerApplication.Location
             * @instance
             */
            Location.prototype.degreesLatitude = null;

            /**
             * Location degreesLongitude.
             * @member {number|null|undefined} degreesLongitude
             * @memberof proto.ConsumerApplication.Location
             * @instance
             */
            Location.prototype.degreesLongitude = null;

            /**
             * Location name.
             * @member {string|null|undefined} name
             * @memberof proto.ConsumerApplication.Location
             * @instance
             */
            Location.prototype.name = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(Location.prototype, "_degreesLatitude", {
                get: $util.oneOfGetter($oneOfFields = ["degreesLatitude"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(Location.prototype, "_degreesLongitude", {
                get: $util.oneOfGetter($oneOfFields = ["degreesLongitude"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(Location.prototype, "_name", {
                get: $util.oneOfGetter($oneOfFields = ["name"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new Location instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.Location
             * @static
             * @param {proto.ConsumerApplication.Location.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.Location} Location instance
             * @type {{
             *   (properties: proto.ConsumerApplication.Location.$Shape): proto.ConsumerApplication.Location & proto.ConsumerApplication.Location.$Shape;
             *   (properties?: proto.ConsumerApplication.Location.$Properties): proto.ConsumerApplication.Location;
             * }}
             */
            Location.create = function(properties) {
                return new Location(properties);
            };

            /**
             * Encodes the specified Location message. Does not implicitly {@link proto.ConsumerApplication.Location.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.Location
             * @static
             * @param {proto.ConsumerApplication.Location.$Properties} message Location message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Location.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.degreesLatitude != null && $Object.hasOwnProperty.call(message, "degreesLatitude"))
                    writer.uint32(/* id 1, wireType 1 =*/9).double(message.degreesLatitude);
                if (message.degreesLongitude != null && $Object.hasOwnProperty.call(message, "degreesLongitude"))
                    writer.uint32(/* id 2, wireType 1 =*/17).double(message.degreesLongitude);
                if (message.name != null && $Object.hasOwnProperty.call(message, "name"))
                    writer.uint32(/* id 3, wireType 2 =*/26).string(message.name);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified Location message, length delimited. Does not implicitly {@link proto.ConsumerApplication.Location.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.Location
             * @static
             * @param {proto.ConsumerApplication.Location.$Properties} message Location message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Location.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a Location message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.Location
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.Location & proto.ConsumerApplication.Location.$Shape} Location
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Location.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.Location();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 1)
                                break;
                            message.degreesLatitude = reader.double();
                            message._degreesLatitude = "degreesLatitude";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 1)
                                break;
                            message.degreesLongitude = reader.double();
                            message._degreesLongitude = "degreesLongitude";
                            continue;
                        }
                    case 3: {
                            if (wireType !== 2)
                                break;
                            message.name = reader.stringVerify();
                            message._name = "name";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a Location message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.Location
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.Location & proto.ConsumerApplication.Location.$Shape} Location
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Location.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a Location message.
             * @function verify
             * @memberof proto.ConsumerApplication.Location
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            Location.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.degreesLatitude != null && $Object.hasOwnProperty.call(message, "degreesLatitude")) {
                    properties._degreesLatitude = 1;
                    if (typeof message.degreesLatitude !== "number")
                        return "degreesLatitude: number expected";
                }
                if (message.degreesLongitude != null && $Object.hasOwnProperty.call(message, "degreesLongitude")) {
                    properties._degreesLongitude = 1;
                    if (typeof message.degreesLongitude !== "number")
                        return "degreesLongitude: number expected";
                }
                if (message.name != null && $Object.hasOwnProperty.call(message, "name")) {
                    properties._name = 1;
                    if (!$util.isString(message.name))
                        return "name: string expected";
                }
                return null;
            };

            /**
             * Creates a Location message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.Location
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.Location} Location
             */
            Location.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.Location)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.Location: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.Location();
                if (object.degreesLatitude != null)
                    message.degreesLatitude = $Number(object.degreesLatitude);
                if (object.degreesLongitude != null)
                    message.degreesLongitude = $Number(object.degreesLongitude);
                if (object.name != null)
                    message.name = $String(object.name);
                return message;
            };

            /**
             * Creates a plain object from a Location message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.Location
             * @static
             * @param {proto.ConsumerApplication.Location} message Location
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            Location.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.degreesLatitude != null && $Object.hasOwnProperty.call(message, "degreesLatitude"))
                    object.degreesLatitude = options.json && !$isFinite(message.degreesLatitude) ? $String(message.degreesLatitude) : message.degreesLatitude;
                if (message.degreesLongitude != null && $Object.hasOwnProperty.call(message, "degreesLongitude"))
                    object.degreesLongitude = options.json && !$isFinite(message.degreesLongitude) ? $String(message.degreesLongitude) : message.degreesLongitude;
                if (message.name != null && $Object.hasOwnProperty.call(message, "name"))
                    object.name = message.name;
                return object;
            };

            /**
             * Converts this Location to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.Location
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            Location.prototype.toJSON = function() {
                return Location.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for Location
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.Location
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            Location.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.Location";
            };

            return Location;
        })();

        ConsumerApplication.LocationMessage = (function() {

            /**
             * Properties of a LocationMessage.
             * @typedef {Object} proto.ConsumerApplication.LocationMessage.$Properties
             * @property {proto.ConsumerApplication.Location.$Properties|null} [location] LocationMessage location
             * @property {string|null} [address] LocationMessage address
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a LocationMessage.
             * @memberof proto.ConsumerApplication
             * @interface ILocationMessage
             * @augments proto.ConsumerApplication.LocationMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.LocationMessage.$Properties instead.
             */

            /**
             * Shape of a LocationMessage.
             * @typedef {proto.ConsumerApplication.LocationMessage.$Properties} proto.ConsumerApplication.LocationMessage.$Shape
             */

            /**
             * Constructs a new LocationMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a LocationMessage.
             * @constructor
             * @param {proto.ConsumerApplication.LocationMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var LocationMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * LocationMessage location.
             * @member {proto.ConsumerApplication.Location.$Properties|null|undefined} location
             * @memberof proto.ConsumerApplication.LocationMessage
             * @instance
             */
            LocationMessage.prototype.location = null;

            /**
             * LocationMessage address.
             * @member {string|null|undefined} address
             * @memberof proto.ConsumerApplication.LocationMessage
             * @instance
             */
            LocationMessage.prototype.address = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(LocationMessage.prototype, "_location", {
                get: $util.oneOfGetter($oneOfFields = ["location"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(LocationMessage.prototype, "_address", {
                get: $util.oneOfGetter($oneOfFields = ["address"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new LocationMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.LocationMessage
             * @static
             * @param {proto.ConsumerApplication.LocationMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.LocationMessage} LocationMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.LocationMessage.$Shape): proto.ConsumerApplication.LocationMessage & proto.ConsumerApplication.LocationMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.LocationMessage.$Properties): proto.ConsumerApplication.LocationMessage;
             * }}
             */
            LocationMessage.create = function(properties) {
                return new LocationMessage(properties);
            };

            /**
             * Encodes the specified LocationMessage message. Does not implicitly {@link proto.ConsumerApplication.LocationMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.LocationMessage
             * @static
             * @param {proto.ConsumerApplication.LocationMessage.$Properties} message LocationMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            LocationMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.location != null && $Object.hasOwnProperty.call(message, "location"))
                    $root.proto.ConsumerApplication.Location.encode(message.location, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.address != null && $Object.hasOwnProperty.call(message, "address"))
                    writer.uint32(/* id 2, wireType 2 =*/18).string(message.address);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified LocationMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.LocationMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.LocationMessage
             * @static
             * @param {proto.ConsumerApplication.LocationMessage.$Properties} message LocationMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            LocationMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a LocationMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.LocationMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.LocationMessage & proto.ConsumerApplication.LocationMessage.$Shape} LocationMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            LocationMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.LocationMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.location = $root.proto.ConsumerApplication.Location.decode(reader, reader.size(), $undefined, _depth + 1, message.location);
                            message._location = "location";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.address = reader.stringVerify();
                            message._address = "address";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a LocationMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.LocationMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.LocationMessage & proto.ConsumerApplication.LocationMessage.$Shape} LocationMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            LocationMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a LocationMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.LocationMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            LocationMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.location != null && $Object.hasOwnProperty.call(message, "location")) {
                    properties._location = 1;
                    {
                        var error = $root.proto.ConsumerApplication.Location.verify(message.location, _depth + 1);
                        if (error)
                            return "location." + error;
                    }
                }
                if (message.address != null && $Object.hasOwnProperty.call(message, "address")) {
                    properties._address = 1;
                    if (!$util.isString(message.address))
                        return "address: string expected";
                }
                return null;
            };

            /**
             * Creates a LocationMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.LocationMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.LocationMessage} LocationMessage
             */
            LocationMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.LocationMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.LocationMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.LocationMessage();
                if (object.location != null) {
                    if (!$util.isObject(object.location))
                        throw $TypeError(".proto.ConsumerApplication.LocationMessage.location: object expected");
                    message.location = $root.proto.ConsumerApplication.Location.fromObject(object.location, _depth + 1);
                }
                if (object.address != null)
                    message.address = $String(object.address);
                return message;
            };

            /**
             * Creates a plain object from a LocationMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.LocationMessage
             * @static
             * @param {proto.ConsumerApplication.LocationMessage} message LocationMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            LocationMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.location != null && $Object.hasOwnProperty.call(message, "location"))
                    object.location = $root.proto.ConsumerApplication.Location.toObject(message.location, options, _depth + 1);
                if (message.address != null && $Object.hasOwnProperty.call(message, "address"))
                    object.address = message.address;
                return object;
            };

            /**
             * Converts this LocationMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.LocationMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            LocationMessage.prototype.toJSON = function() {
                return LocationMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for LocationMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.LocationMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            LocationMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.LocationMessage";
            };

            return LocationMessage;
        })();

        ConsumerApplication.MediaPayload = (function() {

            /**
             * Properties of a MediaPayload.
             * @typedef {Object} proto.ConsumerApplication.MediaPayload.$Properties
             * @property {proto.SubProtocol.$Properties|null} [protocol] MediaPayload protocol
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a MediaPayload.
             * @memberof proto.ConsumerApplication
             * @interface IMediaPayload
             * @augments proto.ConsumerApplication.MediaPayload.$Properties
             * @deprecated Use proto.ConsumerApplication.MediaPayload.$Properties instead.
             */

            /**
             * Shape of a MediaPayload.
             * @typedef {proto.ConsumerApplication.MediaPayload.$Properties} proto.ConsumerApplication.MediaPayload.$Shape
             */

            /**
             * Constructs a new MediaPayload.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a MediaPayload.
             * @constructor
             * @param {proto.ConsumerApplication.MediaPayload.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var MediaPayload = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * MediaPayload protocol.
             * @member {proto.SubProtocol.$Properties|null|undefined} protocol
             * @memberof proto.ConsumerApplication.MediaPayload
             * @instance
             */
            MediaPayload.prototype.protocol = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(MediaPayload.prototype, "_protocol", {
                get: $util.oneOfGetter($oneOfFields = ["protocol"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new MediaPayload instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.MediaPayload
             * @static
             * @param {proto.ConsumerApplication.MediaPayload.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.MediaPayload} MediaPayload instance
             * @type {{
             *   (properties: proto.ConsumerApplication.MediaPayload.$Shape): proto.ConsumerApplication.MediaPayload & proto.ConsumerApplication.MediaPayload.$Shape;
             *   (properties?: proto.ConsumerApplication.MediaPayload.$Properties): proto.ConsumerApplication.MediaPayload;
             * }}
             */
            MediaPayload.create = function(properties) {
                return new MediaPayload(properties);
            };

            /**
             * Encodes the specified MediaPayload message. Does not implicitly {@link proto.ConsumerApplication.MediaPayload.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.MediaPayload
             * @static
             * @param {proto.ConsumerApplication.MediaPayload.$Properties} message MediaPayload message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            MediaPayload.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.protocol != null && $Object.hasOwnProperty.call(message, "protocol"))
                    $root.proto.SubProtocol.encode(message.protocol, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified MediaPayload message, length delimited. Does not implicitly {@link proto.ConsumerApplication.MediaPayload.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.MediaPayload
             * @static
             * @param {proto.ConsumerApplication.MediaPayload.$Properties} message MediaPayload message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            MediaPayload.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a MediaPayload message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.MediaPayload
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.MediaPayload & proto.ConsumerApplication.MediaPayload.$Shape} MediaPayload
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            MediaPayload.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.MediaPayload();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.protocol = $root.proto.SubProtocol.decode(reader, reader.size(), $undefined, _depth + 1, message.protocol);
                            message._protocol = "protocol";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a MediaPayload message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.MediaPayload
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.MediaPayload & proto.ConsumerApplication.MediaPayload.$Shape} MediaPayload
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            MediaPayload.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a MediaPayload message.
             * @function verify
             * @memberof proto.ConsumerApplication.MediaPayload
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            MediaPayload.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.protocol != null && $Object.hasOwnProperty.call(message, "protocol")) {
                    properties._protocol = 1;
                    {
                        var error = $root.proto.SubProtocol.verify(message.protocol, _depth + 1);
                        if (error)
                            return "protocol." + error;
                    }
                }
                return null;
            };

            /**
             * Creates a MediaPayload message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.MediaPayload
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.MediaPayload} MediaPayload
             */
            MediaPayload.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.MediaPayload)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.MediaPayload: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.MediaPayload();
                if (object.protocol != null) {
                    if (!$util.isObject(object.protocol))
                        throw $TypeError(".proto.ConsumerApplication.MediaPayload.protocol: object expected");
                    message.protocol = $root.proto.SubProtocol.fromObject(object.protocol, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from a MediaPayload message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.MediaPayload
             * @static
             * @param {proto.ConsumerApplication.MediaPayload} message MediaPayload
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            MediaPayload.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.protocol != null && $Object.hasOwnProperty.call(message, "protocol"))
                    object.protocol = $root.proto.SubProtocol.toObject(message.protocol, options, _depth + 1);
                return object;
            };

            /**
             * Converts this MediaPayload to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.MediaPayload
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            MediaPayload.prototype.toJSON = function() {
                return MediaPayload.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for MediaPayload
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.MediaPayload
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            MediaPayload.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.MediaPayload";
            };

            return MediaPayload;
        })();

        ConsumerApplication.Metadata = (function() {

            /**
             * Properties of a Metadata.
             * @typedef {Object} proto.ConsumerApplication.Metadata.$Properties
             * @property {proto.CONSUMER_APPLICATION_METADATA_SPECIAL_TEXT_SIZE|null} [specialTextSize] Metadata specialTextSize
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a Metadata.
             * @memberof proto.ConsumerApplication
             * @interface IMetadata
             * @augments proto.ConsumerApplication.Metadata.$Properties
             * @deprecated Use proto.ConsumerApplication.Metadata.$Properties instead.
             */

            /**
             * Shape of a Metadata.
             * @typedef {proto.ConsumerApplication.Metadata.$Properties} proto.ConsumerApplication.Metadata.$Shape
             */

            /**
             * Constructs a new Metadata.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a Metadata.
             * @constructor
             * @param {proto.ConsumerApplication.Metadata.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var Metadata = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * Metadata specialTextSize.
             * @member {proto.CONSUMER_APPLICATION_METADATA_SPECIAL_TEXT_SIZE|null|undefined} specialTextSize
             * @memberof proto.ConsumerApplication.Metadata
             * @instance
             */
            Metadata.prototype.specialTextSize = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(Metadata.prototype, "_specialTextSize", {
                get: $util.oneOfGetter($oneOfFields = ["specialTextSize"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new Metadata instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.Metadata
             * @static
             * @param {proto.ConsumerApplication.Metadata.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.Metadata} Metadata instance
             * @type {{
             *   (properties: proto.ConsumerApplication.Metadata.$Shape): proto.ConsumerApplication.Metadata & proto.ConsumerApplication.Metadata.$Shape;
             *   (properties?: proto.ConsumerApplication.Metadata.$Properties): proto.ConsumerApplication.Metadata;
             * }}
             */
            Metadata.create = function(properties) {
                return new Metadata(properties);
            };

            /**
             * Encodes the specified Metadata message. Does not implicitly {@link proto.ConsumerApplication.Metadata.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.Metadata
             * @static
             * @param {proto.ConsumerApplication.Metadata.$Properties} message Metadata message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Metadata.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.specialTextSize != null && $Object.hasOwnProperty.call(message, "specialTextSize"))
                    writer.uint32(/* id 1, wireType 0 =*/8).int32(message.specialTextSize);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified Metadata message, length delimited. Does not implicitly {@link proto.ConsumerApplication.Metadata.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.Metadata
             * @static
             * @param {proto.ConsumerApplication.Metadata.$Properties} message Metadata message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Metadata.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a Metadata message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.Metadata
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.Metadata & proto.ConsumerApplication.Metadata.$Shape} Metadata
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Metadata.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message, value;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.Metadata();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 0)
                                break;
                            message.specialTextSize = reader.int32();
                            message._specialTextSize = "specialTextSize";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a Metadata message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.Metadata
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.Metadata & proto.ConsumerApplication.Metadata.$Shape} Metadata
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Metadata.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a Metadata message.
             * @function verify
             * @memberof proto.ConsumerApplication.Metadata
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            Metadata.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.specialTextSize != null && $Object.hasOwnProperty.call(message, "specialTextSize")) {
                    properties._specialTextSize = 1;
                    if (typeof message.specialTextSize !== "number" || (message.specialTextSize | 0) !== message.specialTextSize)
                        return "specialTextSize: enum value expected";
                }
                return null;
            };

            /**
             * Creates a Metadata message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.Metadata
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.Metadata} Metadata
             */
            Metadata.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.Metadata)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.Metadata: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.Metadata();
                switch (object.specialTextSize) {
                case "SMALL":
                case 1:
                    message.specialTextSize = 1;
                    break;
                case "MEDIUM":
                case 2:
                    message.specialTextSize = 2;
                    break;
                case "LARGE":
                case 3:
                    message.specialTextSize = 3;
                    break;
                default:
                    if (typeof object.specialTextSize === "number" && (object.specialTextSize | 0) === object.specialTextSize)
                        message.specialTextSize = object.specialTextSize;
                }
                return message;
            };

            /**
             * Creates a plain object from a Metadata message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.Metadata
             * @static
             * @param {proto.ConsumerApplication.Metadata} message Metadata
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            Metadata.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.specialTextSize != null && $Object.hasOwnProperty.call(message, "specialTextSize"))
                    object.specialTextSize = options.enums === $String ? $root.proto.CONSUMER_APPLICATION_METADATA_SPECIAL_TEXT_SIZE[message.specialTextSize] === $undefined ? message.specialTextSize : $root.proto.CONSUMER_APPLICATION_METADATA_SPECIAL_TEXT_SIZE[message.specialTextSize] : message.specialTextSize;
                return object;
            };

            /**
             * Converts this Metadata to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.Metadata
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            Metadata.prototype.toJSON = function() {
                return Metadata.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for Metadata
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.Metadata
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            Metadata.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.Metadata";
            };

            return Metadata;
        })();

        ConsumerApplication.Option = (function() {

            /**
             * Properties of an Option.
             * @typedef {Object} proto.ConsumerApplication.Option.$Properties
             * @property {string|null} [optionName] Option optionName
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of an Option.
             * @memberof proto.ConsumerApplication
             * @interface IOption
             * @augments proto.ConsumerApplication.Option.$Properties
             * @deprecated Use proto.ConsumerApplication.Option.$Properties instead.
             */

            /**
             * Shape of an Option.
             * @typedef {proto.ConsumerApplication.Option.$Properties} proto.ConsumerApplication.Option.$Shape
             */

            /**
             * Constructs a new Option.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents an Option.
             * @constructor
             * @param {proto.ConsumerApplication.Option.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var Option = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * Option optionName.
             * @member {string|null|undefined} optionName
             * @memberof proto.ConsumerApplication.Option
             * @instance
             */
            Option.prototype.optionName = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(Option.prototype, "_optionName", {
                get: $util.oneOfGetter($oneOfFields = ["optionName"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new Option instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.Option
             * @static
             * @param {proto.ConsumerApplication.Option.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.Option} Option instance
             * @type {{
             *   (properties: proto.ConsumerApplication.Option.$Shape): proto.ConsumerApplication.Option & proto.ConsumerApplication.Option.$Shape;
             *   (properties?: proto.ConsumerApplication.Option.$Properties): proto.ConsumerApplication.Option;
             * }}
             */
            Option.create = function(properties) {
                return new Option(properties);
            };

            /**
             * Encodes the specified Option message. Does not implicitly {@link proto.ConsumerApplication.Option.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.Option
             * @static
             * @param {proto.ConsumerApplication.Option.$Properties} message Option message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Option.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.optionName != null && $Object.hasOwnProperty.call(message, "optionName"))
                    writer.uint32(/* id 1, wireType 2 =*/10).string(message.optionName);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified Option message, length delimited. Does not implicitly {@link proto.ConsumerApplication.Option.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.Option
             * @static
             * @param {proto.ConsumerApplication.Option.$Properties} message Option message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Option.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes an Option message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.Option
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.Option & proto.ConsumerApplication.Option.$Shape} Option
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Option.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.Option();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.optionName = reader.stringVerify();
                            message._optionName = "optionName";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes an Option message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.Option
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.Option & proto.ConsumerApplication.Option.$Shape} Option
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Option.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies an Option message.
             * @function verify
             * @memberof proto.ConsumerApplication.Option
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            Option.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.optionName != null && $Object.hasOwnProperty.call(message, "optionName")) {
                    properties._optionName = 1;
                    if (!$util.isString(message.optionName))
                        return "optionName: string expected";
                }
                return null;
            };

            /**
             * Creates an Option message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.Option
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.Option} Option
             */
            Option.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.Option)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.Option: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.Option();
                if (object.optionName != null)
                    message.optionName = $String(object.optionName);
                return message;
            };

            /**
             * Creates a plain object from an Option message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.Option
             * @static
             * @param {proto.ConsumerApplication.Option} message Option
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            Option.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.optionName != null && $Object.hasOwnProperty.call(message, "optionName"))
                    object.optionName = message.optionName;
                return object;
            };

            /**
             * Converts this Option to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.Option
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            Option.prototype.toJSON = function() {
                return Option.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for Option
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.Option
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            Option.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.Option";
            };

            return Option;
        })();

        ConsumerApplication.Payload = (function() {

            /**
             * Properties of a Payload.
             * @typedef {Object} proto.ConsumerApplication.Payload.$Properties
             * @property {proto.ConsumerApplication.Content.$Properties|null} [content] Payload content
             * @property {proto.ConsumerApplication.ApplicationData.$Properties|null} [applicationData] Payload applicationData
             * @property {proto.ConsumerApplication.Signal.$Properties|null} [signal] Payload signal
             * @property {proto.ConsumerApplication.SubProtocolPayload.$Properties|null} [subProtocol] Payload subProtocol
             * @property {"content"|"applicationData"|"signal"|"subProtocol"} [payload] Payload payload
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a Payload.
             * @memberof proto.ConsumerApplication
             * @interface IPayload
             * @augments proto.ConsumerApplication.Payload.$Properties
             * @deprecated Use proto.ConsumerApplication.Payload.$Properties instead.
             */

            /**
             * Narrowed shape of a Payload.
             * @typedef {{
             *   content?: proto.ConsumerApplication.Content.$Shape|null;
             *   applicationData?: proto.ConsumerApplication.ApplicationData.$Shape|null;
             *   signal?: proto.ConsumerApplication.Signal.$Shape|null;
             *   subProtocol?: proto.ConsumerApplication.SubProtocolPayload.$Shape|null;
             *   $unknowns?: Array.<Uint8Array>;
             * } & (
             *   ({ payload?: undefined; content?: null; applicationData?: null; signal?: null; subProtocol?: null }|{ payload?: "content"; content: proto.ConsumerApplication.Content.$Shape; applicationData?: null; signal?: null; subProtocol?: null }|{ payload?: "applicationData"; content?: null; applicationData: proto.ConsumerApplication.ApplicationData.$Shape; signal?: null; subProtocol?: null }|{ payload?: "signal"; content?: null; applicationData?: null; signal: proto.ConsumerApplication.Signal.$Shape; subProtocol?: null }|{ payload?: "subProtocol"; content?: null; applicationData?: null; signal?: null; subProtocol: proto.ConsumerApplication.SubProtocolPayload.$Shape })
             * )} proto.ConsumerApplication.Payload.$Shape
             */

            /**
             * Constructs a new Payload.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a Payload.
             * @constructor
             * @param {proto.ConsumerApplication.Payload.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var Payload = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * Payload content.
             * @member {proto.ConsumerApplication.Content.$Properties|null|undefined} content
             * @memberof proto.ConsumerApplication.Payload
             * @instance
             */
            Payload.prototype.content = null;

            /**
             * Payload applicationData.
             * @member {proto.ConsumerApplication.ApplicationData.$Properties|null|undefined} applicationData
             * @memberof proto.ConsumerApplication.Payload
             * @instance
             */
            Payload.prototype.applicationData = null;

            /**
             * Payload signal.
             * @member {proto.ConsumerApplication.Signal.$Properties|null|undefined} signal
             * @memberof proto.ConsumerApplication.Payload
             * @instance
             */
            Payload.prototype.signal = null;

            /**
             * Payload subProtocol.
             * @member {proto.ConsumerApplication.SubProtocolPayload.$Properties|null|undefined} subProtocol
             * @memberof proto.ConsumerApplication.Payload
             * @instance
             */
            Payload.prototype.subProtocol = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            /**
             * Payload payload.
             * @member {"content"|"applicationData"|"signal"|"subProtocol"|undefined} payload
             * @memberof proto.ConsumerApplication.Payload
             * @instance
             */
            $Object.defineProperty(Payload.prototype, "payload", {
                get: $util.oneOfGetter($oneOfFields = ["content", "applicationData", "signal", "subProtocol"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new Payload instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.Payload
             * @static
             * @param {proto.ConsumerApplication.Payload.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.Payload} Payload instance
             * @type {{
             *   (properties: proto.ConsumerApplication.Payload.$Shape): proto.ConsumerApplication.Payload & proto.ConsumerApplication.Payload.$Shape;
             *   (properties?: proto.ConsumerApplication.Payload.$Properties): proto.ConsumerApplication.Payload;
             * }}
             */
            Payload.create = function(properties) {
                return new Payload(properties);
            };

            /**
             * Encodes the specified Payload message. Does not implicitly {@link proto.ConsumerApplication.Payload.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.Payload
             * @static
             * @param {proto.ConsumerApplication.Payload.$Properties} message Payload message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Payload.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.content != null && $Object.hasOwnProperty.call(message, "content"))
                    $root.proto.ConsumerApplication.Content.encode(message.content, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.applicationData != null && $Object.hasOwnProperty.call(message, "applicationData"))
                    $root.proto.ConsumerApplication.ApplicationData.encode(message.applicationData, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
                if (message.signal != null && $Object.hasOwnProperty.call(message, "signal"))
                    $root.proto.ConsumerApplication.Signal.encode(message.signal, writer.uint32(/* id 3, wireType 2 =*/26).fork(), _depth + 1).ldelim();
                if (message.subProtocol != null && $Object.hasOwnProperty.call(message, "subProtocol"))
                    $root.proto.ConsumerApplication.SubProtocolPayload.encode(message.subProtocol, writer.uint32(/* id 4, wireType 2 =*/34).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified Payload message, length delimited. Does not implicitly {@link proto.ConsumerApplication.Payload.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.Payload
             * @static
             * @param {proto.ConsumerApplication.Payload.$Properties} message Payload message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Payload.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a Payload message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.Payload
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.Payload & proto.ConsumerApplication.Payload.$Shape} Payload
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Payload.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.Payload();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.content = $root.proto.ConsumerApplication.Content.decode(reader, reader.size(), $undefined, _depth + 1, message.content);
                            message.payload = "content";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.applicationData = $root.proto.ConsumerApplication.ApplicationData.decode(reader, reader.size(), $undefined, _depth + 1, message.applicationData);
                            message.payload = "applicationData";
                            continue;
                        }
                    case 3: {
                            if (wireType !== 2)
                                break;
                            message.signal = $root.proto.ConsumerApplication.Signal.decode(reader, reader.size(), $undefined, _depth + 1, message.signal);
                            message.payload = "signal";
                            continue;
                        }
                    case 4: {
                            if (wireType !== 2)
                                break;
                            message.subProtocol = $root.proto.ConsumerApplication.SubProtocolPayload.decode(reader, reader.size(), $undefined, _depth + 1, message.subProtocol);
                            message.payload = "subProtocol";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a Payload message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.Payload
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.Payload & proto.ConsumerApplication.Payload.$Shape} Payload
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Payload.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a Payload message.
             * @function verify
             * @memberof proto.ConsumerApplication.Payload
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            Payload.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.content != null && $Object.hasOwnProperty.call(message, "content")) {
                    properties.payload = 1;
                    {
                        var error = $root.proto.ConsumerApplication.Content.verify(message.content, _depth + 1);
                        if (error)
                            return "content." + error;
                    }
                }
                if (message.applicationData != null && $Object.hasOwnProperty.call(message, "applicationData")) {
                    if (properties.payload === 1)
                        return "payload: multiple values";
                    properties.payload = 1;
                    {
                        var error = $root.proto.ConsumerApplication.ApplicationData.verify(message.applicationData, _depth + 1);
                        if (error)
                            return "applicationData." + error;
                    }
                }
                if (message.signal != null && $Object.hasOwnProperty.call(message, "signal")) {
                    if (properties.payload === 1)
                        return "payload: multiple values";
                    properties.payload = 1;
                    {
                        var error = $root.proto.ConsumerApplication.Signal.verify(message.signal, _depth + 1);
                        if (error)
                            return "signal." + error;
                    }
                }
                if (message.subProtocol != null && $Object.hasOwnProperty.call(message, "subProtocol")) {
                    if (properties.payload === 1)
                        return "payload: multiple values";
                    properties.payload = 1;
                    {
                        var error = $root.proto.ConsumerApplication.SubProtocolPayload.verify(message.subProtocol, _depth + 1);
                        if (error)
                            return "subProtocol." + error;
                    }
                }
                return null;
            };

            /**
             * Creates a Payload message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.Payload
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.Payload} Payload
             */
            Payload.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.Payload)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.Payload: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.Payload();
                if (object.content != null) {
                    if (!$util.isObject(object.content))
                        throw $TypeError(".proto.ConsumerApplication.Payload.content: object expected");
                    message.content = $root.proto.ConsumerApplication.Content.fromObject(object.content, _depth + 1);
                }
                if (object.applicationData != null) {
                    if (!$util.isObject(object.applicationData))
                        throw $TypeError(".proto.ConsumerApplication.Payload.applicationData: object expected");
                    message.applicationData = $root.proto.ConsumerApplication.ApplicationData.fromObject(object.applicationData, _depth + 1);
                }
                if (object.signal != null) {
                    if (!$util.isObject(object.signal))
                        throw $TypeError(".proto.ConsumerApplication.Payload.signal: object expected");
                    message.signal = $root.proto.ConsumerApplication.Signal.fromObject(object.signal, _depth + 1);
                }
                if (object.subProtocol != null) {
                    if (!$util.isObject(object.subProtocol))
                        throw $TypeError(".proto.ConsumerApplication.Payload.subProtocol: object expected");
                    message.subProtocol = $root.proto.ConsumerApplication.SubProtocolPayload.fromObject(object.subProtocol, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from a Payload message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.Payload
             * @static
             * @param {proto.ConsumerApplication.Payload} message Payload
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            Payload.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.content != null && $Object.hasOwnProperty.call(message, "content")) {
                    object.content = $root.proto.ConsumerApplication.Content.toObject(message.content, options, _depth + 1);
                    if (options.oneofs)
                        object.payload = "content";
                }
                if (message.applicationData != null && $Object.hasOwnProperty.call(message, "applicationData")) {
                    object.applicationData = $root.proto.ConsumerApplication.ApplicationData.toObject(message.applicationData, options, _depth + 1);
                    if (options.oneofs)
                        object.payload = "applicationData";
                }
                if (message.signal != null && $Object.hasOwnProperty.call(message, "signal")) {
                    object.signal = $root.proto.ConsumerApplication.Signal.toObject(message.signal, options, _depth + 1);
                    if (options.oneofs)
                        object.payload = "signal";
                }
                if (message.subProtocol != null && $Object.hasOwnProperty.call(message, "subProtocol")) {
                    object.subProtocol = $root.proto.ConsumerApplication.SubProtocolPayload.toObject(message.subProtocol, options, _depth + 1);
                    if (options.oneofs)
                        object.payload = "subProtocol";
                }
                return object;
            };

            /**
             * Converts this Payload to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.Payload
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            Payload.prototype.toJSON = function() {
                return Payload.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for Payload
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.Payload
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            Payload.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.Payload";
            };

            return Payload;
        })();

        ConsumerApplication.Point = (function() {

            /**
             * Properties of a Point.
             * @typedef {Object} proto.ConsumerApplication.Point.$Properties
             * @property {number|null} [x] Point x
             * @property {number|null} [y] Point y
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a Point.
             * @memberof proto.ConsumerApplication
             * @interface IPoint
             * @augments proto.ConsumerApplication.Point.$Properties
             * @deprecated Use proto.ConsumerApplication.Point.$Properties instead.
             */

            /**
             * Shape of a Point.
             * @typedef {proto.ConsumerApplication.Point.$Properties} proto.ConsumerApplication.Point.$Shape
             */

            /**
             * Constructs a new Point.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a Point.
             * @constructor
             * @param {proto.ConsumerApplication.Point.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var Point = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * Point x.
             * @member {number|null|undefined} x
             * @memberof proto.ConsumerApplication.Point
             * @instance
             */
            Point.prototype.x = null;

            /**
             * Point y.
             * @member {number|null|undefined} y
             * @memberof proto.ConsumerApplication.Point
             * @instance
             */
            Point.prototype.y = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(Point.prototype, "_x", {
                get: $util.oneOfGetter($oneOfFields = ["x"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(Point.prototype, "_y", {
                get: $util.oneOfGetter($oneOfFields = ["y"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new Point instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.Point
             * @static
             * @param {proto.ConsumerApplication.Point.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.Point} Point instance
             * @type {{
             *   (properties: proto.ConsumerApplication.Point.$Shape): proto.ConsumerApplication.Point & proto.ConsumerApplication.Point.$Shape;
             *   (properties?: proto.ConsumerApplication.Point.$Properties): proto.ConsumerApplication.Point;
             * }}
             */
            Point.create = function(properties) {
                return new Point(properties);
            };

            /**
             * Encodes the specified Point message. Does not implicitly {@link proto.ConsumerApplication.Point.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.Point
             * @static
             * @param {proto.ConsumerApplication.Point.$Properties} message Point message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Point.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.x != null && $Object.hasOwnProperty.call(message, "x"))
                    writer.uint32(/* id 1, wireType 1 =*/9).double(message.x);
                if (message.y != null && $Object.hasOwnProperty.call(message, "y"))
                    writer.uint32(/* id 2, wireType 1 =*/17).double(message.y);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified Point message, length delimited. Does not implicitly {@link proto.ConsumerApplication.Point.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.Point
             * @static
             * @param {proto.ConsumerApplication.Point.$Properties} message Point message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Point.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a Point message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.Point
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.Point & proto.ConsumerApplication.Point.$Shape} Point
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Point.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.Point();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 1)
                                break;
                            message.x = reader.double();
                            message._x = "x";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 1)
                                break;
                            message.y = reader.double();
                            message._y = "y";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a Point message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.Point
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.Point & proto.ConsumerApplication.Point.$Shape} Point
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Point.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a Point message.
             * @function verify
             * @memberof proto.ConsumerApplication.Point
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            Point.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.x != null && $Object.hasOwnProperty.call(message, "x")) {
                    properties._x = 1;
                    if (typeof message.x !== "number")
                        return "x: number expected";
                }
                if (message.y != null && $Object.hasOwnProperty.call(message, "y")) {
                    properties._y = 1;
                    if (typeof message.y !== "number")
                        return "y: number expected";
                }
                return null;
            };

            /**
             * Creates a Point message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.Point
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.Point} Point
             */
            Point.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.Point)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.Point: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.Point();
                if (object.x != null)
                    message.x = $Number(object.x);
                if (object.y != null)
                    message.y = $Number(object.y);
                return message;
            };

            /**
             * Creates a plain object from a Point message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.Point
             * @static
             * @param {proto.ConsumerApplication.Point} message Point
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            Point.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.x != null && $Object.hasOwnProperty.call(message, "x"))
                    object.x = options.json && !$isFinite(message.x) ? $String(message.x) : message.x;
                if (message.y != null && $Object.hasOwnProperty.call(message, "y"))
                    object.y = options.json && !$isFinite(message.y) ? $String(message.y) : message.y;
                return object;
            };

            /**
             * Converts this Point to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.Point
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            Point.prototype.toJSON = function() {
                return Point.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for Point
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.Point
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            Point.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.Point";
            };

            return Point;
        })();

        ConsumerApplication.PollAddOptionMessage = (function() {

            /**
             * Properties of a PollAddOptionMessage.
             * @typedef {Object} proto.ConsumerApplication.PollAddOptionMessage.$Properties
             * @property {Array.<proto.ConsumerApplication.Option.$Properties>|null} [pollOption] PollAddOptionMessage pollOption
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a PollAddOptionMessage.
             * @memberof proto.ConsumerApplication
             * @interface IPollAddOptionMessage
             * @augments proto.ConsumerApplication.PollAddOptionMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.PollAddOptionMessage.$Properties instead.
             */

            /**
             * Shape of a PollAddOptionMessage.
             * @typedef {proto.ConsumerApplication.PollAddOptionMessage.$Properties} proto.ConsumerApplication.PollAddOptionMessage.$Shape
             */

            /**
             * Constructs a new PollAddOptionMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a PollAddOptionMessage.
             * @constructor
             * @param {proto.ConsumerApplication.PollAddOptionMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var PollAddOptionMessage = function (properties) {
                this.pollOption = [];
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * PollAddOptionMessage pollOption.
             * @member {Array.<proto.ConsumerApplication.Option.$Properties>} pollOption
             * @memberof proto.ConsumerApplication.PollAddOptionMessage
             * @instance
             */
            PollAddOptionMessage.prototype.pollOption = $util.emptyArray;

            /**
             * Creates a new PollAddOptionMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.PollAddOptionMessage
             * @static
             * @param {proto.ConsumerApplication.PollAddOptionMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.PollAddOptionMessage} PollAddOptionMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.PollAddOptionMessage.$Shape): proto.ConsumerApplication.PollAddOptionMessage & proto.ConsumerApplication.PollAddOptionMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.PollAddOptionMessage.$Properties): proto.ConsumerApplication.PollAddOptionMessage;
             * }}
             */
            PollAddOptionMessage.create = function(properties) {
                return new PollAddOptionMessage(properties);
            };

            /**
             * Encodes the specified PollAddOptionMessage message. Does not implicitly {@link proto.ConsumerApplication.PollAddOptionMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.PollAddOptionMessage
             * @static
             * @param {proto.ConsumerApplication.PollAddOptionMessage.$Properties} message PollAddOptionMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            PollAddOptionMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.pollOption != null && message.pollOption.length)
                    for (var i = 0; i < message.pollOption.length; ++i)
                        $root.proto.ConsumerApplication.Option.encode(message.pollOption[i], writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified PollAddOptionMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.PollAddOptionMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.PollAddOptionMessage
             * @static
             * @param {proto.ConsumerApplication.PollAddOptionMessage.$Properties} message PollAddOptionMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            PollAddOptionMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a PollAddOptionMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.PollAddOptionMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.PollAddOptionMessage & proto.ConsumerApplication.PollAddOptionMessage.$Shape} PollAddOptionMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            PollAddOptionMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.PollAddOptionMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            if (!(message.pollOption && message.pollOption.length))
                                message.pollOption = [];
                            message.pollOption.push($root.proto.ConsumerApplication.Option.decode(reader, reader.size(), $undefined, _depth + 1));
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a PollAddOptionMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.PollAddOptionMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.PollAddOptionMessage & proto.ConsumerApplication.PollAddOptionMessage.$Shape} PollAddOptionMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            PollAddOptionMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a PollAddOptionMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.PollAddOptionMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            PollAddOptionMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                if (message.pollOption != null && $Object.hasOwnProperty.call(message, "pollOption")) {
                    if (!$Array.isArray(message.pollOption))
                        return "pollOption: array expected";
                    for (var i = 0; i < message.pollOption.length; ++i) {
                        var error = $root.proto.ConsumerApplication.Option.verify(message.pollOption[i], _depth + 1);
                        if (error)
                            return "pollOption." + error;
                    }
                }
                return null;
            };

            /**
             * Creates a PollAddOptionMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.PollAddOptionMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.PollAddOptionMessage} PollAddOptionMessage
             */
            PollAddOptionMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.PollAddOptionMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.PollAddOptionMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.PollAddOptionMessage();
                if (object.pollOption) {
                    if (!$Array.isArray(object.pollOption))
                        throw $TypeError(".proto.ConsumerApplication.PollAddOptionMessage.pollOption: array expected");
                    message.pollOption = $Array(object.pollOption.length);
                    for (var i = 0; i < object.pollOption.length; ++i) {
                        if (!$util.isObject(object.pollOption[i]))
                            throw $TypeError(".proto.ConsumerApplication.PollAddOptionMessage.pollOption: object expected");
                        message.pollOption[i] = $root.proto.ConsumerApplication.Option.fromObject(object.pollOption[i], _depth + 1);
                    }
                }
                return message;
            };

            /**
             * Creates a plain object from a PollAddOptionMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.PollAddOptionMessage
             * @static
             * @param {proto.ConsumerApplication.PollAddOptionMessage} message PollAddOptionMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            PollAddOptionMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (options.arrays || options.defaults)
                    object.pollOption = [];
                if (message.pollOption && message.pollOption.length) {
                    object.pollOption = $Array(message.pollOption.length);
                    for (var j = 0; j < message.pollOption.length; ++j)
                        object.pollOption[j] = $root.proto.ConsumerApplication.Option.toObject(message.pollOption[j], options, _depth + 1);
                }
                return object;
            };

            /**
             * Converts this PollAddOptionMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.PollAddOptionMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            PollAddOptionMessage.prototype.toJSON = function() {
                return PollAddOptionMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for PollAddOptionMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.PollAddOptionMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            PollAddOptionMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.PollAddOptionMessage";
            };

            return PollAddOptionMessage;
        })();

        ConsumerApplication.PollCreationMessage = (function() {

            /**
             * Properties of a PollCreationMessage.
             * @typedef {Object} proto.ConsumerApplication.PollCreationMessage.$Properties
             * @property {Uint8Array|null} [encKey] PollCreationMessage encKey
             * @property {string|null} [name] PollCreationMessage name
             * @property {Array.<proto.ConsumerApplication.Option.$Properties>|null} [options] PollCreationMessage options
             * @property {number|null} [selectableOptionsCount] PollCreationMessage selectableOptionsCount
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a PollCreationMessage.
             * @memberof proto.ConsumerApplication
             * @interface IPollCreationMessage
             * @augments proto.ConsumerApplication.PollCreationMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.PollCreationMessage.$Properties instead.
             */

            /**
             * Shape of a PollCreationMessage.
             * @typedef {proto.ConsumerApplication.PollCreationMessage.$Properties} proto.ConsumerApplication.PollCreationMessage.$Shape
             */

            /**
             * Constructs a new PollCreationMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a PollCreationMessage.
             * @constructor
             * @param {proto.ConsumerApplication.PollCreationMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var PollCreationMessage = function (properties) {
                this.options = [];
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * PollCreationMessage encKey.
             * @member {Uint8Array|null|undefined} encKey
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @instance
             */
            PollCreationMessage.prototype.encKey = null;

            /**
             * PollCreationMessage name.
             * @member {string|null|undefined} name
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @instance
             */
            PollCreationMessage.prototype.name = null;

            /**
             * PollCreationMessage options.
             * @member {Array.<proto.ConsumerApplication.Option.$Properties>} options
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @instance
             */
            PollCreationMessage.prototype.options = $util.emptyArray;

            /**
             * PollCreationMessage selectableOptionsCount.
             * @member {number|null|undefined} selectableOptionsCount
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @instance
             */
            PollCreationMessage.prototype.selectableOptionsCount = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(PollCreationMessage.prototype, "_encKey", {
                get: $util.oneOfGetter($oneOfFields = ["encKey"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(PollCreationMessage.prototype, "_name", {
                get: $util.oneOfGetter($oneOfFields = ["name"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(PollCreationMessage.prototype, "_selectableOptionsCount", {
                get: $util.oneOfGetter($oneOfFields = ["selectableOptionsCount"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new PollCreationMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @static
             * @param {proto.ConsumerApplication.PollCreationMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.PollCreationMessage} PollCreationMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.PollCreationMessage.$Shape): proto.ConsumerApplication.PollCreationMessage & proto.ConsumerApplication.PollCreationMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.PollCreationMessage.$Properties): proto.ConsumerApplication.PollCreationMessage;
             * }}
             */
            PollCreationMessage.create = function(properties) {
                return new PollCreationMessage(properties);
            };

            /**
             * Encodes the specified PollCreationMessage message. Does not implicitly {@link proto.ConsumerApplication.PollCreationMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @static
             * @param {proto.ConsumerApplication.PollCreationMessage.$Properties} message PollCreationMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            PollCreationMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.encKey != null && $Object.hasOwnProperty.call(message, "encKey"))
                    writer.uint32(/* id 1, wireType 2 =*/10).bytes(message.encKey);
                if (message.name != null && $Object.hasOwnProperty.call(message, "name"))
                    writer.uint32(/* id 2, wireType 2 =*/18).string(message.name);
                if (message.options != null && message.options.length)
                    for (var i = 0; i < message.options.length; ++i)
                        $root.proto.ConsumerApplication.Option.encode(message.options[i], writer.uint32(/* id 3, wireType 2 =*/26).fork(), _depth + 1).ldelim();
                if (message.selectableOptionsCount != null && $Object.hasOwnProperty.call(message, "selectableOptionsCount"))
                    writer.uint32(/* id 4, wireType 0 =*/32).uint32(message.selectableOptionsCount);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified PollCreationMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.PollCreationMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @static
             * @param {proto.ConsumerApplication.PollCreationMessage.$Properties} message PollCreationMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            PollCreationMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a PollCreationMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.PollCreationMessage & proto.ConsumerApplication.PollCreationMessage.$Shape} PollCreationMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            PollCreationMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.PollCreationMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.encKey = reader.bytes();
                            message._encKey = "encKey";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.name = reader.stringVerify();
                            message._name = "name";
                            continue;
                        }
                    case 3: {
                            if (wireType !== 2)
                                break;
                            if (!(message.options && message.options.length))
                                message.options = [];
                            message.options.push($root.proto.ConsumerApplication.Option.decode(reader, reader.size(), $undefined, _depth + 1));
                            continue;
                        }
                    case 4: {
                            if (wireType !== 0)
                                break;
                            message.selectableOptionsCount = reader.uint32();
                            message._selectableOptionsCount = "selectableOptionsCount";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a PollCreationMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.PollCreationMessage & proto.ConsumerApplication.PollCreationMessage.$Shape} PollCreationMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            PollCreationMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a PollCreationMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            PollCreationMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.encKey != null && $Object.hasOwnProperty.call(message, "encKey")) {
                    properties._encKey = 1;
                    if (!(message.encKey && typeof message.encKey.length === "number" || $util.isString(message.encKey)))
                        return "encKey: buffer expected";
                }
                if (message.name != null && $Object.hasOwnProperty.call(message, "name")) {
                    properties._name = 1;
                    if (!$util.isString(message.name))
                        return "name: string expected";
                }
                if (message.options != null && $Object.hasOwnProperty.call(message, "options")) {
                    if (!$Array.isArray(message.options))
                        return "options: array expected";
                    for (var i = 0; i < message.options.length; ++i) {
                        var error = $root.proto.ConsumerApplication.Option.verify(message.options[i], _depth + 1);
                        if (error)
                            return "options." + error;
                    }
                }
                if (message.selectableOptionsCount != null && $Object.hasOwnProperty.call(message, "selectableOptionsCount")) {
                    properties._selectableOptionsCount = 1;
                    if (!$util.isInteger(message.selectableOptionsCount))
                        return "selectableOptionsCount: integer expected";
                }
                return null;
            };

            /**
             * Creates a PollCreationMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.PollCreationMessage} PollCreationMessage
             */
            PollCreationMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.PollCreationMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.PollCreationMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.PollCreationMessage();
                if (object.encKey != null)
                    if (typeof object.encKey === "string")
                        $util.base64.decode(object.encKey, message.encKey = $util.newBuffer($util.base64.length(object.encKey)), 0);
                    else if (object.encKey.length >= 0)
                        message.encKey = object.encKey;
                if (object.name != null)
                    message.name = $String(object.name);
                if (object.options) {
                    if (!$Array.isArray(object.options))
                        throw $TypeError(".proto.ConsumerApplication.PollCreationMessage.options: array expected");
                    message.options = $Array(object.options.length);
                    for (var i = 0; i < object.options.length; ++i) {
                        if (!$util.isObject(object.options[i]))
                            throw $TypeError(".proto.ConsumerApplication.PollCreationMessage.options: object expected");
                        message.options[i] = $root.proto.ConsumerApplication.Option.fromObject(object.options[i], _depth + 1);
                    }
                }
                if (object.selectableOptionsCount != null)
                    message.selectableOptionsCount = object.selectableOptionsCount >>> 0;
                return message;
            };

            /**
             * Creates a plain object from a PollCreationMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @static
             * @param {proto.ConsumerApplication.PollCreationMessage} message PollCreationMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            PollCreationMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (options.arrays || options.defaults)
                    object.options = [];
                if (message.encKey != null && $Object.hasOwnProperty.call(message, "encKey"))
                    object.encKey = options.bytes === $String ? $util.base64.encode(message.encKey, 0, message.encKey.length) : options.bytes === $Array ? $Array.prototype.slice.call(message.encKey) : message.encKey;
                if (message.name != null && $Object.hasOwnProperty.call(message, "name"))
                    object.name = message.name;
                if (message.options && message.options.length) {
                    object.options = $Array(message.options.length);
                    for (var j = 0; j < message.options.length; ++j)
                        object.options[j] = $root.proto.ConsumerApplication.Option.toObject(message.options[j], options, _depth + 1);
                }
                if (message.selectableOptionsCount != null && $Object.hasOwnProperty.call(message, "selectableOptionsCount"))
                    object.selectableOptionsCount = message.selectableOptionsCount;
                return object;
            };

            /**
             * Converts this PollCreationMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            PollCreationMessage.prototype.toJSON = function() {
                return PollCreationMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for PollCreationMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.PollCreationMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            PollCreationMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.PollCreationMessage";
            };

            return PollCreationMessage;
        })();

        ConsumerApplication.PollEncValue = (function() {

            /**
             * Properties of a PollEncValue.
             * @typedef {Object} proto.ConsumerApplication.PollEncValue.$Properties
             * @property {Uint8Array|null} [encPayload] PollEncValue encPayload
             * @property {Uint8Array|null} [encIv] PollEncValue encIv
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a PollEncValue.
             * @memberof proto.ConsumerApplication
             * @interface IPollEncValue
             * @augments proto.ConsumerApplication.PollEncValue.$Properties
             * @deprecated Use proto.ConsumerApplication.PollEncValue.$Properties instead.
             */

            /**
             * Shape of a PollEncValue.
             * @typedef {proto.ConsumerApplication.PollEncValue.$Properties} proto.ConsumerApplication.PollEncValue.$Shape
             */

            /**
             * Constructs a new PollEncValue.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a PollEncValue.
             * @constructor
             * @param {proto.ConsumerApplication.PollEncValue.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var PollEncValue = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * PollEncValue encPayload.
             * @member {Uint8Array|null|undefined} encPayload
             * @memberof proto.ConsumerApplication.PollEncValue
             * @instance
             */
            PollEncValue.prototype.encPayload = null;

            /**
             * PollEncValue encIv.
             * @member {Uint8Array|null|undefined} encIv
             * @memberof proto.ConsumerApplication.PollEncValue
             * @instance
             */
            PollEncValue.prototype.encIv = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(PollEncValue.prototype, "_encPayload", {
                get: $util.oneOfGetter($oneOfFields = ["encPayload"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(PollEncValue.prototype, "_encIv", {
                get: $util.oneOfGetter($oneOfFields = ["encIv"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new PollEncValue instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.PollEncValue
             * @static
             * @param {proto.ConsumerApplication.PollEncValue.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.PollEncValue} PollEncValue instance
             * @type {{
             *   (properties: proto.ConsumerApplication.PollEncValue.$Shape): proto.ConsumerApplication.PollEncValue & proto.ConsumerApplication.PollEncValue.$Shape;
             *   (properties?: proto.ConsumerApplication.PollEncValue.$Properties): proto.ConsumerApplication.PollEncValue;
             * }}
             */
            PollEncValue.create = function(properties) {
                return new PollEncValue(properties);
            };

            /**
             * Encodes the specified PollEncValue message. Does not implicitly {@link proto.ConsumerApplication.PollEncValue.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.PollEncValue
             * @static
             * @param {proto.ConsumerApplication.PollEncValue.$Properties} message PollEncValue message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            PollEncValue.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.encPayload != null && $Object.hasOwnProperty.call(message, "encPayload"))
                    writer.uint32(/* id 1, wireType 2 =*/10).bytes(message.encPayload);
                if (message.encIv != null && $Object.hasOwnProperty.call(message, "encIv"))
                    writer.uint32(/* id 2, wireType 2 =*/18).bytes(message.encIv);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified PollEncValue message, length delimited. Does not implicitly {@link proto.ConsumerApplication.PollEncValue.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.PollEncValue
             * @static
             * @param {proto.ConsumerApplication.PollEncValue.$Properties} message PollEncValue message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            PollEncValue.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a PollEncValue message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.PollEncValue
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.PollEncValue & proto.ConsumerApplication.PollEncValue.$Shape} PollEncValue
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            PollEncValue.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.PollEncValue();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.encPayload = reader.bytes();
                            message._encPayload = "encPayload";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.encIv = reader.bytes();
                            message._encIv = "encIv";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a PollEncValue message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.PollEncValue
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.PollEncValue & proto.ConsumerApplication.PollEncValue.$Shape} PollEncValue
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            PollEncValue.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a PollEncValue message.
             * @function verify
             * @memberof proto.ConsumerApplication.PollEncValue
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            PollEncValue.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.encPayload != null && $Object.hasOwnProperty.call(message, "encPayload")) {
                    properties._encPayload = 1;
                    if (!(message.encPayload && typeof message.encPayload.length === "number" || $util.isString(message.encPayload)))
                        return "encPayload: buffer expected";
                }
                if (message.encIv != null && $Object.hasOwnProperty.call(message, "encIv")) {
                    properties._encIv = 1;
                    if (!(message.encIv && typeof message.encIv.length === "number" || $util.isString(message.encIv)))
                        return "encIv: buffer expected";
                }
                return null;
            };

            /**
             * Creates a PollEncValue message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.PollEncValue
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.PollEncValue} PollEncValue
             */
            PollEncValue.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.PollEncValue)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.PollEncValue: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.PollEncValue();
                if (object.encPayload != null)
                    if (typeof object.encPayload === "string")
                        $util.base64.decode(object.encPayload, message.encPayload = $util.newBuffer($util.base64.length(object.encPayload)), 0);
                    else if (object.encPayload.length >= 0)
                        message.encPayload = object.encPayload;
                if (object.encIv != null)
                    if (typeof object.encIv === "string")
                        $util.base64.decode(object.encIv, message.encIv = $util.newBuffer($util.base64.length(object.encIv)), 0);
                    else if (object.encIv.length >= 0)
                        message.encIv = object.encIv;
                return message;
            };

            /**
             * Creates a plain object from a PollEncValue message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.PollEncValue
             * @static
             * @param {proto.ConsumerApplication.PollEncValue} message PollEncValue
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            PollEncValue.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.encPayload != null && $Object.hasOwnProperty.call(message, "encPayload"))
                    object.encPayload = options.bytes === $String ? $util.base64.encode(message.encPayload, 0, message.encPayload.length) : options.bytes === $Array ? $Array.prototype.slice.call(message.encPayload) : message.encPayload;
                if (message.encIv != null && $Object.hasOwnProperty.call(message, "encIv"))
                    object.encIv = options.bytes === $String ? $util.base64.encode(message.encIv, 0, message.encIv.length) : options.bytes === $Array ? $Array.prototype.slice.call(message.encIv) : message.encIv;
                return object;
            };

            /**
             * Converts this PollEncValue to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.PollEncValue
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            PollEncValue.prototype.toJSON = function() {
                return PollEncValue.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for PollEncValue
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.PollEncValue
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            PollEncValue.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.PollEncValue";
            };

            return PollEncValue;
        })();

        ConsumerApplication.PollUpdateMessage = (function() {

            /**
             * Properties of a PollUpdateMessage.
             * @typedef {Object} proto.ConsumerApplication.PollUpdateMessage.$Properties
             * @property {proto.MessageKey.$Properties|null} [pollCreationMessageKey] PollUpdateMessage pollCreationMessageKey
             * @property {proto.ConsumerApplication.PollEncValue.$Properties|null} [vote] PollUpdateMessage vote
             * @property {proto.ConsumerApplication.PollEncValue.$Properties|null} [addOption] PollUpdateMessage addOption
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a PollUpdateMessage.
             * @memberof proto.ConsumerApplication
             * @interface IPollUpdateMessage
             * @augments proto.ConsumerApplication.PollUpdateMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.PollUpdateMessage.$Properties instead.
             */

            /**
             * Shape of a PollUpdateMessage.
             * @typedef {proto.ConsumerApplication.PollUpdateMessage.$Properties} proto.ConsumerApplication.PollUpdateMessage.$Shape
             */

            /**
             * Constructs a new PollUpdateMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a PollUpdateMessage.
             * @constructor
             * @param {proto.ConsumerApplication.PollUpdateMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var PollUpdateMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * PollUpdateMessage pollCreationMessageKey.
             * @member {proto.MessageKey.$Properties|null|undefined} pollCreationMessageKey
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @instance
             */
            PollUpdateMessage.prototype.pollCreationMessageKey = null;

            /**
             * PollUpdateMessage vote.
             * @member {proto.ConsumerApplication.PollEncValue.$Properties|null|undefined} vote
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @instance
             */
            PollUpdateMessage.prototype.vote = null;

            /**
             * PollUpdateMessage addOption.
             * @member {proto.ConsumerApplication.PollEncValue.$Properties|null|undefined} addOption
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @instance
             */
            PollUpdateMessage.prototype.addOption = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(PollUpdateMessage.prototype, "_pollCreationMessageKey", {
                get: $util.oneOfGetter($oneOfFields = ["pollCreationMessageKey"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(PollUpdateMessage.prototype, "_vote", {
                get: $util.oneOfGetter($oneOfFields = ["vote"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(PollUpdateMessage.prototype, "_addOption", {
                get: $util.oneOfGetter($oneOfFields = ["addOption"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new PollUpdateMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @static
             * @param {proto.ConsumerApplication.PollUpdateMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.PollUpdateMessage} PollUpdateMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.PollUpdateMessage.$Shape): proto.ConsumerApplication.PollUpdateMessage & proto.ConsumerApplication.PollUpdateMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.PollUpdateMessage.$Properties): proto.ConsumerApplication.PollUpdateMessage;
             * }}
             */
            PollUpdateMessage.create = function(properties) {
                return new PollUpdateMessage(properties);
            };

            /**
             * Encodes the specified PollUpdateMessage message. Does not implicitly {@link proto.ConsumerApplication.PollUpdateMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @static
             * @param {proto.ConsumerApplication.PollUpdateMessage.$Properties} message PollUpdateMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            PollUpdateMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.pollCreationMessageKey != null && $Object.hasOwnProperty.call(message, "pollCreationMessageKey"))
                    $root.proto.MessageKey.encode(message.pollCreationMessageKey, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.vote != null && $Object.hasOwnProperty.call(message, "vote"))
                    $root.proto.ConsumerApplication.PollEncValue.encode(message.vote, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
                if (message.addOption != null && $Object.hasOwnProperty.call(message, "addOption"))
                    $root.proto.ConsumerApplication.PollEncValue.encode(message.addOption, writer.uint32(/* id 3, wireType 2 =*/26).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified PollUpdateMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.PollUpdateMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @static
             * @param {proto.ConsumerApplication.PollUpdateMessage.$Properties} message PollUpdateMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            PollUpdateMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a PollUpdateMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.PollUpdateMessage & proto.ConsumerApplication.PollUpdateMessage.$Shape} PollUpdateMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            PollUpdateMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.PollUpdateMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.pollCreationMessageKey = $root.proto.MessageKey.decode(reader, reader.size(), $undefined, _depth + 1, message.pollCreationMessageKey);
                            message._pollCreationMessageKey = "pollCreationMessageKey";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.vote = $root.proto.ConsumerApplication.PollEncValue.decode(reader, reader.size(), $undefined, _depth + 1, message.vote);
                            message._vote = "vote";
                            continue;
                        }
                    case 3: {
                            if (wireType !== 2)
                                break;
                            message.addOption = $root.proto.ConsumerApplication.PollEncValue.decode(reader, reader.size(), $undefined, _depth + 1, message.addOption);
                            message._addOption = "addOption";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a PollUpdateMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.PollUpdateMessage & proto.ConsumerApplication.PollUpdateMessage.$Shape} PollUpdateMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            PollUpdateMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a PollUpdateMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            PollUpdateMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.pollCreationMessageKey != null && $Object.hasOwnProperty.call(message, "pollCreationMessageKey")) {
                    properties._pollCreationMessageKey = 1;
                    {
                        var error = $root.proto.MessageKey.verify(message.pollCreationMessageKey, _depth + 1);
                        if (error)
                            return "pollCreationMessageKey." + error;
                    }
                }
                if (message.vote != null && $Object.hasOwnProperty.call(message, "vote")) {
                    properties._vote = 1;
                    {
                        var error = $root.proto.ConsumerApplication.PollEncValue.verify(message.vote, _depth + 1);
                        if (error)
                            return "vote." + error;
                    }
                }
                if (message.addOption != null && $Object.hasOwnProperty.call(message, "addOption")) {
                    properties._addOption = 1;
                    {
                        var error = $root.proto.ConsumerApplication.PollEncValue.verify(message.addOption, _depth + 1);
                        if (error)
                            return "addOption." + error;
                    }
                }
                return null;
            };

            /**
             * Creates a PollUpdateMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.PollUpdateMessage} PollUpdateMessage
             */
            PollUpdateMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.PollUpdateMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.PollUpdateMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.PollUpdateMessage();
                if (object.pollCreationMessageKey != null) {
                    if (!$util.isObject(object.pollCreationMessageKey))
                        throw $TypeError(".proto.ConsumerApplication.PollUpdateMessage.pollCreationMessageKey: object expected");
                    message.pollCreationMessageKey = $root.proto.MessageKey.fromObject(object.pollCreationMessageKey, _depth + 1);
                }
                if (object.vote != null) {
                    if (!$util.isObject(object.vote))
                        throw $TypeError(".proto.ConsumerApplication.PollUpdateMessage.vote: object expected");
                    message.vote = $root.proto.ConsumerApplication.PollEncValue.fromObject(object.vote, _depth + 1);
                }
                if (object.addOption != null) {
                    if (!$util.isObject(object.addOption))
                        throw $TypeError(".proto.ConsumerApplication.PollUpdateMessage.addOption: object expected");
                    message.addOption = $root.proto.ConsumerApplication.PollEncValue.fromObject(object.addOption, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from a PollUpdateMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @static
             * @param {proto.ConsumerApplication.PollUpdateMessage} message PollUpdateMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            PollUpdateMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.pollCreationMessageKey != null && $Object.hasOwnProperty.call(message, "pollCreationMessageKey"))
                    object.pollCreationMessageKey = $root.proto.MessageKey.toObject(message.pollCreationMessageKey, options, _depth + 1);
                if (message.vote != null && $Object.hasOwnProperty.call(message, "vote"))
                    object.vote = $root.proto.ConsumerApplication.PollEncValue.toObject(message.vote, options, _depth + 1);
                if (message.addOption != null && $Object.hasOwnProperty.call(message, "addOption"))
                    object.addOption = $root.proto.ConsumerApplication.PollEncValue.toObject(message.addOption, options, _depth + 1);
                return object;
            };

            /**
             * Converts this PollUpdateMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            PollUpdateMessage.prototype.toJSON = function() {
                return PollUpdateMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for PollUpdateMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.PollUpdateMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            PollUpdateMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.PollUpdateMessage";
            };

            return PollUpdateMessage;
        })();

        ConsumerApplication.PollVoteMessage = (function() {

            /**
             * Properties of a PollVoteMessage.
             * @typedef {Object} proto.ConsumerApplication.PollVoteMessage.$Properties
             * @property {Array.<Uint8Array>|null} [selectedOptions] PollVoteMessage selectedOptions
             * @property {number|Long|null} [senderTimestampMs] PollVoteMessage senderTimestampMs
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a PollVoteMessage.
             * @memberof proto.ConsumerApplication
             * @interface IPollVoteMessage
             * @augments proto.ConsumerApplication.PollVoteMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.PollVoteMessage.$Properties instead.
             */

            /**
             * Shape of a PollVoteMessage.
             * @typedef {proto.ConsumerApplication.PollVoteMessage.$Properties} proto.ConsumerApplication.PollVoteMessage.$Shape
             */

            /**
             * Constructs a new PollVoteMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a PollVoteMessage.
             * @constructor
             * @param {proto.ConsumerApplication.PollVoteMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var PollVoteMessage = function (properties) {
                this.selectedOptions = [];
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * PollVoteMessage selectedOptions.
             * @member {Array.<Uint8Array>} selectedOptions
             * @memberof proto.ConsumerApplication.PollVoteMessage
             * @instance
             */
            PollVoteMessage.prototype.selectedOptions = $util.emptyArray;

            /**
             * PollVoteMessage senderTimestampMs.
             * @member {number|Long|null|undefined} senderTimestampMs
             * @memberof proto.ConsumerApplication.PollVoteMessage
             * @instance
             */
            PollVoteMessage.prototype.senderTimestampMs = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(PollVoteMessage.prototype, "_senderTimestampMs", {
                get: $util.oneOfGetter($oneOfFields = ["senderTimestampMs"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new PollVoteMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.PollVoteMessage
             * @static
             * @param {proto.ConsumerApplication.PollVoteMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.PollVoteMessage} PollVoteMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.PollVoteMessage.$Shape): proto.ConsumerApplication.PollVoteMessage & proto.ConsumerApplication.PollVoteMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.PollVoteMessage.$Properties): proto.ConsumerApplication.PollVoteMessage;
             * }}
             */
            PollVoteMessage.create = function(properties) {
                return new PollVoteMessage(properties);
            };

            /**
             * Encodes the specified PollVoteMessage message. Does not implicitly {@link proto.ConsumerApplication.PollVoteMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.PollVoteMessage
             * @static
             * @param {proto.ConsumerApplication.PollVoteMessage.$Properties} message PollVoteMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            PollVoteMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.selectedOptions != null && message.selectedOptions.length)
                    for (var i = 0; i < message.selectedOptions.length; ++i)
                        writer.uint32(/* id 1, wireType 2 =*/10).bytes(message.selectedOptions[i]);
                if (message.senderTimestampMs != null && $Object.hasOwnProperty.call(message, "senderTimestampMs"))
                    writer.uint32(/* id 2, wireType 0 =*/16).int64(message.senderTimestampMs);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified PollVoteMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.PollVoteMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.PollVoteMessage
             * @static
             * @param {proto.ConsumerApplication.PollVoteMessage.$Properties} message PollVoteMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            PollVoteMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a PollVoteMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.PollVoteMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.PollVoteMessage & proto.ConsumerApplication.PollVoteMessage.$Shape} PollVoteMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            PollVoteMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.PollVoteMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            if (!(message.selectedOptions && message.selectedOptions.length))
                                message.selectedOptions = [];
                            message.selectedOptions.push(reader.bytes());
                            continue;
                        }
                    case 2: {
                            if (wireType !== 0)
                                break;
                            message.senderTimestampMs = reader.int64();
                            message._senderTimestampMs = "senderTimestampMs";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a PollVoteMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.PollVoteMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.PollVoteMessage & proto.ConsumerApplication.PollVoteMessage.$Shape} PollVoteMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            PollVoteMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a PollVoteMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.PollVoteMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            PollVoteMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.selectedOptions != null && $Object.hasOwnProperty.call(message, "selectedOptions")) {
                    if (!$Array.isArray(message.selectedOptions))
                        return "selectedOptions: array expected";
                    for (var i = 0; i < message.selectedOptions.length; ++i)
                        if (!(message.selectedOptions[i] && typeof message.selectedOptions[i].length === "number" || $util.isString(message.selectedOptions[i])))
                            return "selectedOptions: buffer[] expected";
                }
                if (message.senderTimestampMs != null && $Object.hasOwnProperty.call(message, "senderTimestampMs")) {
                    properties._senderTimestampMs = 1;
                    if (!$util.isInteger(message.senderTimestampMs) && !(message.senderTimestampMs && $util.isInteger(message.senderTimestampMs.low) && $util.isInteger(message.senderTimestampMs.high)))
                        return "senderTimestampMs: integer|Long expected";
                }
                return null;
            };

            /**
             * Creates a PollVoteMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.PollVoteMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.PollVoteMessage} PollVoteMessage
             */
            PollVoteMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.PollVoteMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.PollVoteMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.PollVoteMessage();
                if (object.selectedOptions) {
                    if (!$Array.isArray(object.selectedOptions))
                        throw $TypeError(".proto.ConsumerApplication.PollVoteMessage.selectedOptions: array expected");
                    message.selectedOptions = $Array(object.selectedOptions.length);
                    for (var i = 0; i < object.selectedOptions.length; ++i)
                        if (typeof object.selectedOptions[i] === "string")
                            $util.base64.decode(object.selectedOptions[i], message.selectedOptions[i] = $util.newBuffer($util.base64.length(object.selectedOptions[i])), 0);
                        else if (object.selectedOptions[i].length >= 0)
                            message.selectedOptions[i] = object.selectedOptions[i];
                }
                if (object.senderTimestampMs != null)
                    if ($util.Long)
                        message.senderTimestampMs = $util.Long.fromValue(object.senderTimestampMs, false);
                    else if (typeof object.senderTimestampMs === "string")
                        message.senderTimestampMs = $parseInt(object.senderTimestampMs, 10);
                    else if (typeof object.senderTimestampMs === "number")
                        message.senderTimestampMs = object.senderTimestampMs;
                    else if (typeof object.senderTimestampMs === "object")
                        message.senderTimestampMs = new $util.LongBits(object.senderTimestampMs.low >>> 0, object.senderTimestampMs.high >>> 0).toNumber();
                return message;
            };

            /**
             * Creates a plain object from a PollVoteMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.PollVoteMessage
             * @static
             * @param {proto.ConsumerApplication.PollVoteMessage} message PollVoteMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            PollVoteMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (options.arrays || options.defaults)
                    object.selectedOptions = [];
                if (message.selectedOptions && message.selectedOptions.length) {
                    object.selectedOptions = $Array(message.selectedOptions.length);
                    for (var j = 0; j < message.selectedOptions.length; ++j)
                        object.selectedOptions[j] = options.bytes === $String ? $util.base64.encode(message.selectedOptions[j], 0, message.selectedOptions[j].length) : options.bytes === $Array ? $Array.prototype.slice.call(message.selectedOptions[j]) : message.selectedOptions[j];
                }
                if (message.senderTimestampMs != null && $Object.hasOwnProperty.call(message, "senderTimestampMs"))
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.senderTimestampMs = typeof message.senderTimestampMs === "number" ? $BigInt(message.senderTimestampMs) : $util.Long.fromBits(message.senderTimestampMs.low >>> 0, message.senderTimestampMs.high >>> 0, false).toBigInt();
                    else if (typeof message.senderTimestampMs === "number")
                        object.senderTimestampMs = options.longs === $String ? $String(message.senderTimestampMs) : message.senderTimestampMs;
                    else
                        object.senderTimestampMs = options.longs === $String ? $util.Long.prototype.toString.call(message.senderTimestampMs) : options.longs === $Number ? new $util.LongBits(message.senderTimestampMs.low >>> 0, message.senderTimestampMs.high >>> 0).toNumber() : message.senderTimestampMs;
                return object;
            };

            /**
             * Converts this PollVoteMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.PollVoteMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            PollVoteMessage.prototype.toJSON = function() {
                return PollVoteMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for PollVoteMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.PollVoteMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            PollVoteMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.PollVoteMessage";
            };

            return PollVoteMessage;
        })();

        ConsumerApplication.ReactionMessage = (function() {

            /**
             * Properties of a ReactionMessage.
             * @typedef {Object} proto.ConsumerApplication.ReactionMessage.$Properties
             * @property {proto.MessageKey.$Properties|null} [key] ReactionMessage key
             * @property {string|null} [text] ReactionMessage text
             * @property {string|null} [groupingKey] ReactionMessage groupingKey
             * @property {number|Long|null} [senderTimestampMs] ReactionMessage senderTimestampMs
             * @property {string|null} [reactionMetadataDataclassData] ReactionMessage reactionMetadataDataclassData
             * @property {number|null} [style] ReactionMessage style
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a ReactionMessage.
             * @memberof proto.ConsumerApplication
             * @interface IReactionMessage
             * @augments proto.ConsumerApplication.ReactionMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.ReactionMessage.$Properties instead.
             */

            /**
             * Shape of a ReactionMessage.
             * @typedef {proto.ConsumerApplication.ReactionMessage.$Properties} proto.ConsumerApplication.ReactionMessage.$Shape
             */

            /**
             * Constructs a new ReactionMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a ReactionMessage.
             * @constructor
             * @param {proto.ConsumerApplication.ReactionMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var ReactionMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * ReactionMessage key.
             * @member {proto.MessageKey.$Properties|null|undefined} key
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @instance
             */
            ReactionMessage.prototype.key = null;

            /**
             * ReactionMessage text.
             * @member {string|null|undefined} text
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @instance
             */
            ReactionMessage.prototype.text = null;

            /**
             * ReactionMessage groupingKey.
             * @member {string|null|undefined} groupingKey
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @instance
             */
            ReactionMessage.prototype.groupingKey = null;

            /**
             * ReactionMessage senderTimestampMs.
             * @member {number|Long|null|undefined} senderTimestampMs
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @instance
             */
            ReactionMessage.prototype.senderTimestampMs = null;

            /**
             * ReactionMessage reactionMetadataDataclassData.
             * @member {string|null|undefined} reactionMetadataDataclassData
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @instance
             */
            ReactionMessage.prototype.reactionMetadataDataclassData = null;

            /**
             * ReactionMessage style.
             * @member {number|null|undefined} style
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @instance
             */
            ReactionMessage.prototype.style = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ReactionMessage.prototype, "_key", {
                get: $util.oneOfGetter($oneOfFields = ["key"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ReactionMessage.prototype, "_text", {
                get: $util.oneOfGetter($oneOfFields = ["text"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ReactionMessage.prototype, "_groupingKey", {
                get: $util.oneOfGetter($oneOfFields = ["groupingKey"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ReactionMessage.prototype, "_senderTimestampMs", {
                get: $util.oneOfGetter($oneOfFields = ["senderTimestampMs"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ReactionMessage.prototype, "_reactionMetadataDataclassData", {
                get: $util.oneOfGetter($oneOfFields = ["reactionMetadataDataclassData"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(ReactionMessage.prototype, "_style", {
                get: $util.oneOfGetter($oneOfFields = ["style"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new ReactionMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @static
             * @param {proto.ConsumerApplication.ReactionMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.ReactionMessage} ReactionMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.ReactionMessage.$Shape): proto.ConsumerApplication.ReactionMessage & proto.ConsumerApplication.ReactionMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.ReactionMessage.$Properties): proto.ConsumerApplication.ReactionMessage;
             * }}
             */
            ReactionMessage.create = function(properties) {
                return new ReactionMessage(properties);
            };

            /**
             * Encodes the specified ReactionMessage message. Does not implicitly {@link proto.ConsumerApplication.ReactionMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @static
             * @param {proto.ConsumerApplication.ReactionMessage.$Properties} message ReactionMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ReactionMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.key != null && $Object.hasOwnProperty.call(message, "key"))
                    $root.proto.MessageKey.encode(message.key, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.text != null && $Object.hasOwnProperty.call(message, "text"))
                    writer.uint32(/* id 2, wireType 2 =*/18).string(message.text);
                if (message.groupingKey != null && $Object.hasOwnProperty.call(message, "groupingKey"))
                    writer.uint32(/* id 3, wireType 2 =*/26).string(message.groupingKey);
                if (message.senderTimestampMs != null && $Object.hasOwnProperty.call(message, "senderTimestampMs"))
                    writer.uint32(/* id 4, wireType 0 =*/32).int64(message.senderTimestampMs);
                if (message.reactionMetadataDataclassData != null && $Object.hasOwnProperty.call(message, "reactionMetadataDataclassData"))
                    writer.uint32(/* id 5, wireType 2 =*/42).string(message.reactionMetadataDataclassData);
                if (message.style != null && $Object.hasOwnProperty.call(message, "style"))
                    writer.uint32(/* id 6, wireType 0 =*/48).int32(message.style);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified ReactionMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.ReactionMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @static
             * @param {proto.ConsumerApplication.ReactionMessage.$Properties} message ReactionMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ReactionMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a ReactionMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.ReactionMessage & proto.ConsumerApplication.ReactionMessage.$Shape} ReactionMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ReactionMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.ReactionMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.key = $root.proto.MessageKey.decode(reader, reader.size(), $undefined, _depth + 1, message.key);
                            message._key = "key";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.text = reader.stringVerify();
                            message._text = "text";
                            continue;
                        }
                    case 3: {
                            if (wireType !== 2)
                                break;
                            message.groupingKey = reader.stringVerify();
                            message._groupingKey = "groupingKey";
                            continue;
                        }
                    case 4: {
                            if (wireType !== 0)
                                break;
                            message.senderTimestampMs = reader.int64();
                            message._senderTimestampMs = "senderTimestampMs";
                            continue;
                        }
                    case 5: {
                            if (wireType !== 2)
                                break;
                            message.reactionMetadataDataclassData = reader.stringVerify();
                            message._reactionMetadataDataclassData = "reactionMetadataDataclassData";
                            continue;
                        }
                    case 6: {
                            if (wireType !== 0)
                                break;
                            message.style = reader.int32();
                            message._style = "style";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a ReactionMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.ReactionMessage & proto.ConsumerApplication.ReactionMessage.$Shape} ReactionMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ReactionMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a ReactionMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            ReactionMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.key != null && $Object.hasOwnProperty.call(message, "key")) {
                    properties._key = 1;
                    {
                        var error = $root.proto.MessageKey.verify(message.key, _depth + 1);
                        if (error)
                            return "key." + error;
                    }
                }
                if (message.text != null && $Object.hasOwnProperty.call(message, "text")) {
                    properties._text = 1;
                    if (!$util.isString(message.text))
                        return "text: string expected";
                }
                if (message.groupingKey != null && $Object.hasOwnProperty.call(message, "groupingKey")) {
                    properties._groupingKey = 1;
                    if (!$util.isString(message.groupingKey))
                        return "groupingKey: string expected";
                }
                if (message.senderTimestampMs != null && $Object.hasOwnProperty.call(message, "senderTimestampMs")) {
                    properties._senderTimestampMs = 1;
                    if (!$util.isInteger(message.senderTimestampMs) && !(message.senderTimestampMs && $util.isInteger(message.senderTimestampMs.low) && $util.isInteger(message.senderTimestampMs.high)))
                        return "senderTimestampMs: integer|Long expected";
                }
                if (message.reactionMetadataDataclassData != null && $Object.hasOwnProperty.call(message, "reactionMetadataDataclassData")) {
                    properties._reactionMetadataDataclassData = 1;
                    if (!$util.isString(message.reactionMetadataDataclassData))
                        return "reactionMetadataDataclassData: string expected";
                }
                if (message.style != null && $Object.hasOwnProperty.call(message, "style")) {
                    properties._style = 1;
                    if (!$util.isInteger(message.style))
                        return "style: integer expected";
                }
                return null;
            };

            /**
             * Creates a ReactionMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.ReactionMessage} ReactionMessage
             */
            ReactionMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.ReactionMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.ReactionMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.ReactionMessage();
                if (object.key != null) {
                    if (!$util.isObject(object.key))
                        throw $TypeError(".proto.ConsumerApplication.ReactionMessage.key: object expected");
                    message.key = $root.proto.MessageKey.fromObject(object.key, _depth + 1);
                }
                if (object.text != null)
                    message.text = $String(object.text);
                if (object.groupingKey != null)
                    message.groupingKey = $String(object.groupingKey);
                if (object.senderTimestampMs != null)
                    if ($util.Long)
                        message.senderTimestampMs = $util.Long.fromValue(object.senderTimestampMs, false);
                    else if (typeof object.senderTimestampMs === "string")
                        message.senderTimestampMs = $parseInt(object.senderTimestampMs, 10);
                    else if (typeof object.senderTimestampMs === "number")
                        message.senderTimestampMs = object.senderTimestampMs;
                    else if (typeof object.senderTimestampMs === "object")
                        message.senderTimestampMs = new $util.LongBits(object.senderTimestampMs.low >>> 0, object.senderTimestampMs.high >>> 0).toNumber();
                if (object.reactionMetadataDataclassData != null)
                    message.reactionMetadataDataclassData = $String(object.reactionMetadataDataclassData);
                if (object.style != null)
                    message.style = object.style | 0;
                return message;
            };

            /**
             * Creates a plain object from a ReactionMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @static
             * @param {proto.ConsumerApplication.ReactionMessage} message ReactionMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            ReactionMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.key != null && $Object.hasOwnProperty.call(message, "key"))
                    object.key = $root.proto.MessageKey.toObject(message.key, options, _depth + 1);
                if (message.text != null && $Object.hasOwnProperty.call(message, "text"))
                    object.text = message.text;
                if (message.groupingKey != null && $Object.hasOwnProperty.call(message, "groupingKey"))
                    object.groupingKey = message.groupingKey;
                if (message.senderTimestampMs != null && $Object.hasOwnProperty.call(message, "senderTimestampMs"))
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.senderTimestampMs = typeof message.senderTimestampMs === "number" ? $BigInt(message.senderTimestampMs) : $util.Long.fromBits(message.senderTimestampMs.low >>> 0, message.senderTimestampMs.high >>> 0, false).toBigInt();
                    else if (typeof message.senderTimestampMs === "number")
                        object.senderTimestampMs = options.longs === $String ? $String(message.senderTimestampMs) : message.senderTimestampMs;
                    else
                        object.senderTimestampMs = options.longs === $String ? $util.Long.prototype.toString.call(message.senderTimestampMs) : options.longs === $Number ? new $util.LongBits(message.senderTimestampMs.low >>> 0, message.senderTimestampMs.high >>> 0).toNumber() : message.senderTimestampMs;
                if (message.reactionMetadataDataclassData != null && $Object.hasOwnProperty.call(message, "reactionMetadataDataclassData"))
                    object.reactionMetadataDataclassData = message.reactionMetadataDataclassData;
                if (message.style != null && $Object.hasOwnProperty.call(message, "style"))
                    object.style = message.style;
                return object;
            };

            /**
             * Converts this ReactionMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            ReactionMessage.prototype.toJSON = function() {
                return ReactionMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for ReactionMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.ReactionMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            ReactionMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.ReactionMessage";
            };

            return ReactionMessage;
        })();

        ConsumerApplication.RevokeMessage = (function() {

            /**
             * Properties of a RevokeMessage.
             * @typedef {Object} proto.ConsumerApplication.RevokeMessage.$Properties
             * @property {proto.MessageKey.$Properties|null} [key] RevokeMessage key
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a RevokeMessage.
             * @memberof proto.ConsumerApplication
             * @interface IRevokeMessage
             * @augments proto.ConsumerApplication.RevokeMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.RevokeMessage.$Properties instead.
             */

            /**
             * Shape of a RevokeMessage.
             * @typedef {proto.ConsumerApplication.RevokeMessage.$Properties} proto.ConsumerApplication.RevokeMessage.$Shape
             */

            /**
             * Constructs a new RevokeMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a RevokeMessage.
             * @constructor
             * @param {proto.ConsumerApplication.RevokeMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var RevokeMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * RevokeMessage key.
             * @member {proto.MessageKey.$Properties|null|undefined} key
             * @memberof proto.ConsumerApplication.RevokeMessage
             * @instance
             */
            RevokeMessage.prototype.key = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(RevokeMessage.prototype, "_key", {
                get: $util.oneOfGetter($oneOfFields = ["key"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new RevokeMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.RevokeMessage
             * @static
             * @param {proto.ConsumerApplication.RevokeMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.RevokeMessage} RevokeMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.RevokeMessage.$Shape): proto.ConsumerApplication.RevokeMessage & proto.ConsumerApplication.RevokeMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.RevokeMessage.$Properties): proto.ConsumerApplication.RevokeMessage;
             * }}
             */
            RevokeMessage.create = function(properties) {
                return new RevokeMessage(properties);
            };

            /**
             * Encodes the specified RevokeMessage message. Does not implicitly {@link proto.ConsumerApplication.RevokeMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.RevokeMessage
             * @static
             * @param {proto.ConsumerApplication.RevokeMessage.$Properties} message RevokeMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            RevokeMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.key != null && $Object.hasOwnProperty.call(message, "key"))
                    $root.proto.MessageKey.encode(message.key, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified RevokeMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.RevokeMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.RevokeMessage
             * @static
             * @param {proto.ConsumerApplication.RevokeMessage.$Properties} message RevokeMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            RevokeMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a RevokeMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.RevokeMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.RevokeMessage & proto.ConsumerApplication.RevokeMessage.$Shape} RevokeMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            RevokeMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.RevokeMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.key = $root.proto.MessageKey.decode(reader, reader.size(), $undefined, _depth + 1, message.key);
                            message._key = "key";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a RevokeMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.RevokeMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.RevokeMessage & proto.ConsumerApplication.RevokeMessage.$Shape} RevokeMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            RevokeMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a RevokeMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.RevokeMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            RevokeMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.key != null && $Object.hasOwnProperty.call(message, "key")) {
                    properties._key = 1;
                    {
                        var error = $root.proto.MessageKey.verify(message.key, _depth + 1);
                        if (error)
                            return "key." + error;
                    }
                }
                return null;
            };

            /**
             * Creates a RevokeMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.RevokeMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.RevokeMessage} RevokeMessage
             */
            RevokeMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.RevokeMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.RevokeMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.RevokeMessage();
                if (object.key != null) {
                    if (!$util.isObject(object.key))
                        throw $TypeError(".proto.ConsumerApplication.RevokeMessage.key: object expected");
                    message.key = $root.proto.MessageKey.fromObject(object.key, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from a RevokeMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.RevokeMessage
             * @static
             * @param {proto.ConsumerApplication.RevokeMessage} message RevokeMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            RevokeMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.key != null && $Object.hasOwnProperty.call(message, "key"))
                    object.key = $root.proto.MessageKey.toObject(message.key, options, _depth + 1);
                return object;
            };

            /**
             * Converts this RevokeMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.RevokeMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            RevokeMessage.prototype.toJSON = function() {
                return RevokeMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for RevokeMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.RevokeMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            RevokeMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.RevokeMessage";
            };

            return RevokeMessage;
        })();

        ConsumerApplication.Signal = (function() {

            /**
             * Properties of a Signal.
             * @typedef {Object} proto.ConsumerApplication.Signal.$Properties
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a Signal.
             * @memberof proto.ConsumerApplication
             * @interface ISignal
             * @augments proto.ConsumerApplication.Signal.$Properties
             * @deprecated Use proto.ConsumerApplication.Signal.$Properties instead.
             */

            /**
             * Shape of a Signal.
             * @typedef {proto.ConsumerApplication.Signal.$Properties} proto.ConsumerApplication.Signal.$Shape
             */

            /**
             * Constructs a new Signal.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a Signal.
             * @constructor
             * @param {proto.ConsumerApplication.Signal.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var Signal = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * Creates a new Signal instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.Signal
             * @static
             * @param {proto.ConsumerApplication.Signal.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.Signal} Signal instance
             * @type {{
             *   (properties: proto.ConsumerApplication.Signal.$Shape): proto.ConsumerApplication.Signal & proto.ConsumerApplication.Signal.$Shape;
             *   (properties?: proto.ConsumerApplication.Signal.$Properties): proto.ConsumerApplication.Signal;
             * }}
             */
            Signal.create = function(properties) {
                return new Signal(properties);
            };

            /**
             * Encodes the specified Signal message. Does not implicitly {@link proto.ConsumerApplication.Signal.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.Signal
             * @static
             * @param {proto.ConsumerApplication.Signal.$Properties} message Signal message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Signal.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified Signal message, length delimited. Does not implicitly {@link proto.ConsumerApplication.Signal.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.Signal
             * @static
             * @param {proto.ConsumerApplication.Signal.$Properties} message Signal message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Signal.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a Signal message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.Signal
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.Signal & proto.ConsumerApplication.Signal.$Shape} Signal
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Signal.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.Signal();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    reader.skipType(tag & 7, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a Signal message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.Signal
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.Signal & proto.ConsumerApplication.Signal.$Shape} Signal
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Signal.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a Signal message.
             * @function verify
             * @memberof proto.ConsumerApplication.Signal
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            Signal.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                return null;
            };

            /**
             * Creates a Signal message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.Signal
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.Signal} Signal
             */
            Signal.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.Signal)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.Signal: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                return new $root.proto.ConsumerApplication.Signal();
            };

            /**
             * Creates a plain object from a Signal message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.Signal
             * @static
             * @param {proto.ConsumerApplication.Signal} message Signal
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            Signal.toObject = function () {
                return {};
            };

            /**
             * Converts this Signal to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.Signal
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            Signal.prototype.toJSON = function() {
                return Signal.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for Signal
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.Signal
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            Signal.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.Signal";
            };

            return Signal;
        })();

        ConsumerApplication.StatusTextMesage = (function() {

            /**
             * Properties of a StatusTextMesage.
             * @typedef {Object} proto.ConsumerApplication.StatusTextMesage.$Properties
             * @property {proto.ConsumerApplication.ExtendedTextMessage.$Properties|null} [text] StatusTextMesage text
             * @property {number|null} [textArgb] StatusTextMesage textArgb
             * @property {number|null} [backgroundArgb] StatusTextMesage backgroundArgb
             * @property {proto.CONSUMER_APPLICATION_STATUS_TEXT_MESAGE_FONT_TYPE|null} [font] StatusTextMesage font
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a StatusTextMesage.
             * @memberof proto.ConsumerApplication
             * @interface IStatusTextMesage
             * @augments proto.ConsumerApplication.StatusTextMesage.$Properties
             * @deprecated Use proto.ConsumerApplication.StatusTextMesage.$Properties instead.
             */

            /**
             * Shape of a StatusTextMesage.
             * @typedef {proto.ConsumerApplication.StatusTextMesage.$Properties} proto.ConsumerApplication.StatusTextMesage.$Shape
             */

            /**
             * Constructs a new StatusTextMesage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a StatusTextMesage.
             * @constructor
             * @param {proto.ConsumerApplication.StatusTextMesage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var StatusTextMesage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * StatusTextMesage text.
             * @member {proto.ConsumerApplication.ExtendedTextMessage.$Properties|null|undefined} text
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @instance
             */
            StatusTextMesage.prototype.text = null;

            /**
             * StatusTextMesage textArgb.
             * @member {number|null|undefined} textArgb
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @instance
             */
            StatusTextMesage.prototype.textArgb = null;

            /**
             * StatusTextMesage backgroundArgb.
             * @member {number|null|undefined} backgroundArgb
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @instance
             */
            StatusTextMesage.prototype.backgroundArgb = null;

            /**
             * StatusTextMesage font.
             * @member {proto.CONSUMER_APPLICATION_STATUS_TEXT_MESAGE_FONT_TYPE|null|undefined} font
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @instance
             */
            StatusTextMesage.prototype.font = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(StatusTextMesage.prototype, "_text", {
                get: $util.oneOfGetter($oneOfFields = ["text"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(StatusTextMesage.prototype, "_textArgb", {
                get: $util.oneOfGetter($oneOfFields = ["textArgb"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(StatusTextMesage.prototype, "_backgroundArgb", {
                get: $util.oneOfGetter($oneOfFields = ["backgroundArgb"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(StatusTextMesage.prototype, "_font", {
                get: $util.oneOfGetter($oneOfFields = ["font"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new StatusTextMesage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @static
             * @param {proto.ConsumerApplication.StatusTextMesage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.StatusTextMesage} StatusTextMesage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.StatusTextMesage.$Shape): proto.ConsumerApplication.StatusTextMesage & proto.ConsumerApplication.StatusTextMesage.$Shape;
             *   (properties?: proto.ConsumerApplication.StatusTextMesage.$Properties): proto.ConsumerApplication.StatusTextMesage;
             * }}
             */
            StatusTextMesage.create = function(properties) {
                return new StatusTextMesage(properties);
            };

            /**
             * Encodes the specified StatusTextMesage message. Does not implicitly {@link proto.ConsumerApplication.StatusTextMesage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @static
             * @param {proto.ConsumerApplication.StatusTextMesage.$Properties} message StatusTextMesage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            StatusTextMesage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.text != null && $Object.hasOwnProperty.call(message, "text"))
                    $root.proto.ConsumerApplication.ExtendedTextMessage.encode(message.text, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.textArgb != null && $Object.hasOwnProperty.call(message, "textArgb"))
                    writer.uint32(/* id 6, wireType 5 =*/53).fixed32(message.textArgb);
                if (message.backgroundArgb != null && $Object.hasOwnProperty.call(message, "backgroundArgb"))
                    writer.uint32(/* id 7, wireType 5 =*/61).fixed32(message.backgroundArgb);
                if (message.font != null && $Object.hasOwnProperty.call(message, "font"))
                    writer.uint32(/* id 8, wireType 0 =*/64).int32(message.font);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified StatusTextMesage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.StatusTextMesage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @static
             * @param {proto.ConsumerApplication.StatusTextMesage.$Properties} message StatusTextMesage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            StatusTextMesage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a StatusTextMesage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.StatusTextMesage & proto.ConsumerApplication.StatusTextMesage.$Shape} StatusTextMesage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            StatusTextMesage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message, value;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.StatusTextMesage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.text = $root.proto.ConsumerApplication.ExtendedTextMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.text);
                            message._text = "text";
                            continue;
                        }
                    case 6: {
                            if (wireType !== 5)
                                break;
                            message.textArgb = reader.fixed32();
                            message._textArgb = "textArgb";
                            continue;
                        }
                    case 7: {
                            if (wireType !== 5)
                                break;
                            message.backgroundArgb = reader.fixed32();
                            message._backgroundArgb = "backgroundArgb";
                            continue;
                        }
                    case 8: {
                            if (wireType !== 0)
                                break;
                            message.font = reader.int32();
                            message._font = "font";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a StatusTextMesage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.StatusTextMesage & proto.ConsumerApplication.StatusTextMesage.$Shape} StatusTextMesage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            StatusTextMesage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a StatusTextMesage message.
             * @function verify
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            StatusTextMesage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.text != null && $Object.hasOwnProperty.call(message, "text")) {
                    properties._text = 1;
                    {
                        var error = $root.proto.ConsumerApplication.ExtendedTextMessage.verify(message.text, _depth + 1);
                        if (error)
                            return "text." + error;
                    }
                }
                if (message.textArgb != null && $Object.hasOwnProperty.call(message, "textArgb")) {
                    properties._textArgb = 1;
                    if (!$util.isInteger(message.textArgb))
                        return "textArgb: integer expected";
                }
                if (message.backgroundArgb != null && $Object.hasOwnProperty.call(message, "backgroundArgb")) {
                    properties._backgroundArgb = 1;
                    if (!$util.isInteger(message.backgroundArgb))
                        return "backgroundArgb: integer expected";
                }
                if (message.font != null && $Object.hasOwnProperty.call(message, "font")) {
                    properties._font = 1;
                    if (typeof message.font !== "number" || (message.font | 0) !== message.font)
                        return "font: enum value expected";
                }
                return null;
            };

            /**
             * Creates a StatusTextMesage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.StatusTextMesage} StatusTextMesage
             */
            StatusTextMesage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.StatusTextMesage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.StatusTextMesage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.StatusTextMesage();
                if (object.text != null) {
                    if (!$util.isObject(object.text))
                        throw $TypeError(".proto.ConsumerApplication.StatusTextMesage.text: object expected");
                    message.text = $root.proto.ConsumerApplication.ExtendedTextMessage.fromObject(object.text, _depth + 1);
                }
                if (object.textArgb != null)
                    message.textArgb = object.textArgb >>> 0;
                if (object.backgroundArgb != null)
                    message.backgroundArgb = object.backgroundArgb >>> 0;
                switch (object.font) {
                case "SANS_SERIF":
                case 0:
                    message.font = 0;
                    break;
                case "SERIF":
                case 1:
                    message.font = 1;
                    break;
                case "NORICAN_REGULAR":
                case 2:
                    message.font = 2;
                    break;
                case "BRYNDAN_WRITE":
                case 3:
                    message.font = 3;
                    break;
                case "BEBASNEUE_REGULAR":
                case 4:
                    message.font = 4;
                    break;
                case "OSWALD_HEAVY":
                case 5:
                    message.font = 5;
                    break;
                default:
                    if (typeof object.font === "number" && (object.font | 0) === object.font)
                        message.font = object.font;
                }
                return message;
            };

            /**
             * Creates a plain object from a StatusTextMesage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @static
             * @param {proto.ConsumerApplication.StatusTextMesage} message StatusTextMesage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            StatusTextMesage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.text != null && $Object.hasOwnProperty.call(message, "text"))
                    object.text = $root.proto.ConsumerApplication.ExtendedTextMessage.toObject(message.text, options, _depth + 1);
                if (message.textArgb != null && $Object.hasOwnProperty.call(message, "textArgb"))
                    object.textArgb = message.textArgb;
                if (message.backgroundArgb != null && $Object.hasOwnProperty.call(message, "backgroundArgb"))
                    object.backgroundArgb = message.backgroundArgb;
                if (message.font != null && $Object.hasOwnProperty.call(message, "font"))
                    object.font = options.enums === $String ? $root.proto.CONSUMER_APPLICATION_STATUS_TEXT_MESAGE_FONT_TYPE[message.font] === $undefined ? message.font : $root.proto.CONSUMER_APPLICATION_STATUS_TEXT_MESAGE_FONT_TYPE[message.font] : message.font;
                return object;
            };

            /**
             * Converts this StatusTextMesage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            StatusTextMesage.prototype.toJSON = function() {
                return StatusTextMesage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for StatusTextMesage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.StatusTextMesage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            StatusTextMesage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.StatusTextMesage";
            };

            return StatusTextMesage;
        })();

        ConsumerApplication.StickerMessage = (function() {

            /**
             * Properties of a StickerMessage.
             * @typedef {Object} proto.ConsumerApplication.StickerMessage.$Properties
             * @property {proto.SubProtocol.$Properties|null} [sticker] StickerMessage sticker
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a StickerMessage.
             * @memberof proto.ConsumerApplication
             * @interface IStickerMessage
             * @augments proto.ConsumerApplication.StickerMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.StickerMessage.$Properties instead.
             */

            /**
             * Shape of a StickerMessage.
             * @typedef {proto.ConsumerApplication.StickerMessage.$Properties} proto.ConsumerApplication.StickerMessage.$Shape
             */

            /**
             * Constructs a new StickerMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a StickerMessage.
             * @constructor
             * @param {proto.ConsumerApplication.StickerMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var StickerMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * StickerMessage sticker.
             * @member {proto.SubProtocol.$Properties|null|undefined} sticker
             * @memberof proto.ConsumerApplication.StickerMessage
             * @instance
             */
            StickerMessage.prototype.sticker = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(StickerMessage.prototype, "_sticker", {
                get: $util.oneOfGetter($oneOfFields = ["sticker"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new StickerMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.StickerMessage
             * @static
             * @param {proto.ConsumerApplication.StickerMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.StickerMessage} StickerMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.StickerMessage.$Shape): proto.ConsumerApplication.StickerMessage & proto.ConsumerApplication.StickerMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.StickerMessage.$Properties): proto.ConsumerApplication.StickerMessage;
             * }}
             */
            StickerMessage.create = function(properties) {
                return new StickerMessage(properties);
            };

            /**
             * Encodes the specified StickerMessage message. Does not implicitly {@link proto.ConsumerApplication.StickerMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.StickerMessage
             * @static
             * @param {proto.ConsumerApplication.StickerMessage.$Properties} message StickerMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            StickerMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.sticker != null && $Object.hasOwnProperty.call(message, "sticker"))
                    $root.proto.SubProtocol.encode(message.sticker, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified StickerMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.StickerMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.StickerMessage
             * @static
             * @param {proto.ConsumerApplication.StickerMessage.$Properties} message StickerMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            StickerMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a StickerMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.StickerMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.StickerMessage & proto.ConsumerApplication.StickerMessage.$Shape} StickerMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            StickerMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.StickerMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.sticker = $root.proto.SubProtocol.decode(reader, reader.size(), $undefined, _depth + 1, message.sticker);
                            message._sticker = "sticker";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a StickerMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.StickerMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.StickerMessage & proto.ConsumerApplication.StickerMessage.$Shape} StickerMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            StickerMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a StickerMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.StickerMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            StickerMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.sticker != null && $Object.hasOwnProperty.call(message, "sticker")) {
                    properties._sticker = 1;
                    {
                        var error = $root.proto.SubProtocol.verify(message.sticker, _depth + 1);
                        if (error)
                            return "sticker." + error;
                    }
                }
                return null;
            };

            /**
             * Creates a StickerMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.StickerMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.StickerMessage} StickerMessage
             */
            StickerMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.StickerMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.StickerMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.StickerMessage();
                if (object.sticker != null) {
                    if (!$util.isObject(object.sticker))
                        throw $TypeError(".proto.ConsumerApplication.StickerMessage.sticker: object expected");
                    message.sticker = $root.proto.SubProtocol.fromObject(object.sticker, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from a StickerMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.StickerMessage
             * @static
             * @param {proto.ConsumerApplication.StickerMessage} message StickerMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            StickerMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.sticker != null && $Object.hasOwnProperty.call(message, "sticker"))
                    object.sticker = $root.proto.SubProtocol.toObject(message.sticker, options, _depth + 1);
                return object;
            };

            /**
             * Converts this StickerMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.StickerMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            StickerMessage.prototype.toJSON = function() {
                return StickerMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for StickerMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.StickerMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            StickerMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.StickerMessage";
            };

            return StickerMessage;
        })();

        ConsumerApplication.SubProtocolPayload = (function() {

            /**
             * Properties of a SubProtocolPayload.
             * @typedef {Object} proto.ConsumerApplication.SubProtocolPayload.$Properties
             * @property {proto.FUTURE_PROOF_BEHAVIOR|null} [futureProof] SubProtocolPayload futureProof
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a SubProtocolPayload.
             * @memberof proto.ConsumerApplication
             * @interface ISubProtocolPayload
             * @augments proto.ConsumerApplication.SubProtocolPayload.$Properties
             * @deprecated Use proto.ConsumerApplication.SubProtocolPayload.$Properties instead.
             */

            /**
             * Shape of a SubProtocolPayload.
             * @typedef {proto.ConsumerApplication.SubProtocolPayload.$Properties} proto.ConsumerApplication.SubProtocolPayload.$Shape
             */

            /**
             * Constructs a new SubProtocolPayload.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a SubProtocolPayload.
             * @constructor
             * @param {proto.ConsumerApplication.SubProtocolPayload.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var SubProtocolPayload = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * SubProtocolPayload futureProof.
             * @member {proto.FUTURE_PROOF_BEHAVIOR|null|undefined} futureProof
             * @memberof proto.ConsumerApplication.SubProtocolPayload
             * @instance
             */
            SubProtocolPayload.prototype.futureProof = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(SubProtocolPayload.prototype, "_futureProof", {
                get: $util.oneOfGetter($oneOfFields = ["futureProof"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new SubProtocolPayload instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.SubProtocolPayload
             * @static
             * @param {proto.ConsumerApplication.SubProtocolPayload.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.SubProtocolPayload} SubProtocolPayload instance
             * @type {{
             *   (properties: proto.ConsumerApplication.SubProtocolPayload.$Shape): proto.ConsumerApplication.SubProtocolPayload & proto.ConsumerApplication.SubProtocolPayload.$Shape;
             *   (properties?: proto.ConsumerApplication.SubProtocolPayload.$Properties): proto.ConsumerApplication.SubProtocolPayload;
             * }}
             */
            SubProtocolPayload.create = function(properties) {
                return new SubProtocolPayload(properties);
            };

            /**
             * Encodes the specified SubProtocolPayload message. Does not implicitly {@link proto.ConsumerApplication.SubProtocolPayload.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.SubProtocolPayload
             * @static
             * @param {proto.ConsumerApplication.SubProtocolPayload.$Properties} message SubProtocolPayload message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            SubProtocolPayload.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.futureProof != null && $Object.hasOwnProperty.call(message, "futureProof"))
                    writer.uint32(/* id 1, wireType 0 =*/8).int32(message.futureProof);
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified SubProtocolPayload message, length delimited. Does not implicitly {@link proto.ConsumerApplication.SubProtocolPayload.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.SubProtocolPayload
             * @static
             * @param {proto.ConsumerApplication.SubProtocolPayload.$Properties} message SubProtocolPayload message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            SubProtocolPayload.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a SubProtocolPayload message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.SubProtocolPayload
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.SubProtocolPayload & proto.ConsumerApplication.SubProtocolPayload.$Shape} SubProtocolPayload
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            SubProtocolPayload.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message, value;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.SubProtocolPayload();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 0)
                                break;
                            message.futureProof = reader.int32();
                            message._futureProof = "futureProof";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a SubProtocolPayload message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.SubProtocolPayload
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.SubProtocolPayload & proto.ConsumerApplication.SubProtocolPayload.$Shape} SubProtocolPayload
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            SubProtocolPayload.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a SubProtocolPayload message.
             * @function verify
             * @memberof proto.ConsumerApplication.SubProtocolPayload
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            SubProtocolPayload.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.futureProof != null && $Object.hasOwnProperty.call(message, "futureProof")) {
                    properties._futureProof = 1;
                    if (typeof message.futureProof !== "number" || (message.futureProof | 0) !== message.futureProof)
                        return "futureProof: enum value expected";
                }
                return null;
            };

            /**
             * Creates a SubProtocolPayload message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.SubProtocolPayload
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.SubProtocolPayload} SubProtocolPayload
             */
            SubProtocolPayload.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.SubProtocolPayload)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.SubProtocolPayload: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.SubProtocolPayload();
                switch (object.futureProof) {
                case "PLACEHOLDER":
                case 0:
                    message.futureProof = 0;
                    break;
                case "NO_PLACEHOLDER":
                case 1:
                    message.futureProof = 1;
                    break;
                case "IGNORE":
                case 2:
                    message.futureProof = 2;
                    break;
                default:
                    if (typeof object.futureProof === "number" && (object.futureProof | 0) === object.futureProof)
                        message.futureProof = object.futureProof;
                }
                return message;
            };

            /**
             * Creates a plain object from a SubProtocolPayload message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.SubProtocolPayload
             * @static
             * @param {proto.ConsumerApplication.SubProtocolPayload} message SubProtocolPayload
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            SubProtocolPayload.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.futureProof != null && $Object.hasOwnProperty.call(message, "futureProof"))
                    object.futureProof = options.enums === $String ? $root.proto.FUTURE_PROOF_BEHAVIOR[message.futureProof] === $undefined ? message.futureProof : $root.proto.FUTURE_PROOF_BEHAVIOR[message.futureProof] : message.futureProof;
                return object;
            };

            /**
             * Converts this SubProtocolPayload to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.SubProtocolPayload
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            SubProtocolPayload.prototype.toJSON = function() {
                return SubProtocolPayload.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for SubProtocolPayload
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.SubProtocolPayload
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            SubProtocolPayload.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.SubProtocolPayload";
            };

            return SubProtocolPayload;
        })();

        ConsumerApplication.VideoMessage = (function() {

            /**
             * Properties of a VideoMessage.
             * @typedef {Object} proto.ConsumerApplication.VideoMessage.$Properties
             * @property {proto.SubProtocol.$Properties|null} [video] VideoMessage video
             * @property {proto.MessageText.$Properties|null} [caption] VideoMessage caption
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a VideoMessage.
             * @memberof proto.ConsumerApplication
             * @interface IVideoMessage
             * @augments proto.ConsumerApplication.VideoMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.VideoMessage.$Properties instead.
             */

            /**
             * Shape of a VideoMessage.
             * @typedef {proto.ConsumerApplication.VideoMessage.$Properties} proto.ConsumerApplication.VideoMessage.$Shape
             */

            /**
             * Constructs a new VideoMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a VideoMessage.
             * @constructor
             * @param {proto.ConsumerApplication.VideoMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var VideoMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * VideoMessage video.
             * @member {proto.SubProtocol.$Properties|null|undefined} video
             * @memberof proto.ConsumerApplication.VideoMessage
             * @instance
             */
            VideoMessage.prototype.video = null;

            /**
             * VideoMessage caption.
             * @member {proto.MessageText.$Properties|null|undefined} caption
             * @memberof proto.ConsumerApplication.VideoMessage
             * @instance
             */
            VideoMessage.prototype.caption = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(VideoMessage.prototype, "_video", {
                get: $util.oneOfGetter($oneOfFields = ["video"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            // Virtual OneOf for proto3 optional field
            $Object.defineProperty(VideoMessage.prototype, "_caption", {
                get: $util.oneOfGetter($oneOfFields = ["caption"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new VideoMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.VideoMessage
             * @static
             * @param {proto.ConsumerApplication.VideoMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.VideoMessage} VideoMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.VideoMessage.$Shape): proto.ConsumerApplication.VideoMessage & proto.ConsumerApplication.VideoMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.VideoMessage.$Properties): proto.ConsumerApplication.VideoMessage;
             * }}
             */
            VideoMessage.create = function(properties) {
                return new VideoMessage(properties);
            };

            /**
             * Encodes the specified VideoMessage message. Does not implicitly {@link proto.ConsumerApplication.VideoMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.VideoMessage
             * @static
             * @param {proto.ConsumerApplication.VideoMessage.$Properties} message VideoMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            VideoMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.video != null && $Object.hasOwnProperty.call(message, "video"))
                    $root.proto.SubProtocol.encode(message.video, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.caption != null && $Object.hasOwnProperty.call(message, "caption"))
                    $root.proto.MessageText.encode(message.caption, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified VideoMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.VideoMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.VideoMessage
             * @static
             * @param {proto.ConsumerApplication.VideoMessage.$Properties} message VideoMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            VideoMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a VideoMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.VideoMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.VideoMessage & proto.ConsumerApplication.VideoMessage.$Shape} VideoMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            VideoMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.VideoMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.video = $root.proto.SubProtocol.decode(reader, reader.size(), $undefined, _depth + 1, message.video);
                            message._video = "video";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.caption = $root.proto.MessageText.decode(reader, reader.size(), $undefined, _depth + 1, message.caption);
                            message._caption = "caption";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a VideoMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.VideoMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.VideoMessage & proto.ConsumerApplication.VideoMessage.$Shape} VideoMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            VideoMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a VideoMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.VideoMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            VideoMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.video != null && $Object.hasOwnProperty.call(message, "video")) {
                    properties._video = 1;
                    {
                        var error = $root.proto.SubProtocol.verify(message.video, _depth + 1);
                        if (error)
                            return "video." + error;
                    }
                }
                if (message.caption != null && $Object.hasOwnProperty.call(message, "caption")) {
                    properties._caption = 1;
                    {
                        var error = $root.proto.MessageText.verify(message.caption, _depth + 1);
                        if (error)
                            return "caption." + error;
                    }
                }
                return null;
            };

            /**
             * Creates a VideoMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.VideoMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.VideoMessage} VideoMessage
             */
            VideoMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.VideoMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.VideoMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.VideoMessage();
                if (object.video != null) {
                    if (!$util.isObject(object.video))
                        throw $TypeError(".proto.ConsumerApplication.VideoMessage.video: object expected");
                    message.video = $root.proto.SubProtocol.fromObject(object.video, _depth + 1);
                }
                if (object.caption != null) {
                    if (!$util.isObject(object.caption))
                        throw $TypeError(".proto.ConsumerApplication.VideoMessage.caption: object expected");
                    message.caption = $root.proto.MessageText.fromObject(object.caption, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from a VideoMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.VideoMessage
             * @static
             * @param {proto.ConsumerApplication.VideoMessage} message VideoMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            VideoMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.video != null && $Object.hasOwnProperty.call(message, "video"))
                    object.video = $root.proto.SubProtocol.toObject(message.video, options, _depth + 1);
                if (message.caption != null && $Object.hasOwnProperty.call(message, "caption"))
                    object.caption = $root.proto.MessageText.toObject(message.caption, options, _depth + 1);
                return object;
            };

            /**
             * Converts this VideoMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.VideoMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            VideoMessage.prototype.toJSON = function() {
                return VideoMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for VideoMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.VideoMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            VideoMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.VideoMessage";
            };

            return VideoMessage;
        })();

        ConsumerApplication.ViewOnceMessage = (function() {

            /**
             * Properties of a ViewOnceMessage.
             * @typedef {Object} proto.ConsumerApplication.ViewOnceMessage.$Properties
             * @property {proto.ConsumerApplication.ImageMessage.$Properties|null} [imageMessage] ViewOnceMessage imageMessage
             * @property {proto.ConsumerApplication.VideoMessage.$Properties|null} [videoMessage] ViewOnceMessage videoMessage
             * @property {"imageMessage"|"videoMessage"} [viewOnceContent] ViewOnceMessage viewOnceContent
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */

            /**
             * Properties of a ViewOnceMessage.
             * @memberof proto.ConsumerApplication
             * @interface IViewOnceMessage
             * @augments proto.ConsumerApplication.ViewOnceMessage.$Properties
             * @deprecated Use proto.ConsumerApplication.ViewOnceMessage.$Properties instead.
             */

            /**
             * Narrowed shape of a ViewOnceMessage.
             * @typedef {{
             *   imageMessage?: proto.ConsumerApplication.ImageMessage.$Shape|null;
             *   videoMessage?: proto.ConsumerApplication.VideoMessage.$Shape|null;
             *   $unknowns?: Array.<Uint8Array>;
             * } & (
             *   ({ viewOnceContent?: undefined; imageMessage?: null; videoMessage?: null }|{ viewOnceContent?: "imageMessage"; imageMessage: proto.ConsumerApplication.ImageMessage.$Shape; videoMessage?: null }|{ viewOnceContent?: "videoMessage"; imageMessage?: null; videoMessage: proto.ConsumerApplication.VideoMessage.$Shape })
             * )} proto.ConsumerApplication.ViewOnceMessage.$Shape
             */

            /**
             * Constructs a new ViewOnceMessage.
             * @memberof proto.ConsumerApplication
             * @classdesc Represents a ViewOnceMessage.
             * @constructor
             * @param {proto.ConsumerApplication.ViewOnceMessage.$Properties=} [properties] Properties to set
             * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
             */
            var ViewOnceMessage = function (properties) {
                if (properties)
                    for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            };

            /**
             * ViewOnceMessage imageMessage.
             * @member {proto.ConsumerApplication.ImageMessage.$Properties|null|undefined} imageMessage
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @instance
             */
            ViewOnceMessage.prototype.imageMessage = null;

            /**
             * ViewOnceMessage videoMessage.
             * @member {proto.ConsumerApplication.VideoMessage.$Properties|null|undefined} videoMessage
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @instance
             */
            ViewOnceMessage.prototype.videoMessage = null;

            // OneOf field names bound to virtual getters and setters
            var $oneOfFields;

            /**
             * ViewOnceMessage viewOnceContent.
             * @member {"imageMessage"|"videoMessage"|undefined} viewOnceContent
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @instance
             */
            $Object.defineProperty(ViewOnceMessage.prototype, "viewOnceContent", {
                get: $util.oneOfGetter($oneOfFields = ["imageMessage", "videoMessage"]),
                set: $util.oneOfSetter($oneOfFields)
            });

            /**
             * Creates a new ViewOnceMessage instance using the specified properties.
             * @function create
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @static
             * @param {proto.ConsumerApplication.ViewOnceMessage.$Properties=} [properties] Properties to set
             * @returns {proto.ConsumerApplication.ViewOnceMessage} ViewOnceMessage instance
             * @type {{
             *   (properties: proto.ConsumerApplication.ViewOnceMessage.$Shape): proto.ConsumerApplication.ViewOnceMessage & proto.ConsumerApplication.ViewOnceMessage.$Shape;
             *   (properties?: proto.ConsumerApplication.ViewOnceMessage.$Properties): proto.ConsumerApplication.ViewOnceMessage;
             * }}
             */
            ViewOnceMessage.create = function(properties) {
                return new ViewOnceMessage(properties);
            };

            /**
             * Encodes the specified ViewOnceMessage message. Does not implicitly {@link proto.ConsumerApplication.ViewOnceMessage.verify|verify} messages.
             * @function encode
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @static
             * @param {proto.ConsumerApplication.ViewOnceMessage.$Properties} message ViewOnceMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ViewOnceMessage.encode = function (message, writer, _depth) {
                if (!writer)
                    writer = $Writer.create();
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                if (message.imageMessage != null && $Object.hasOwnProperty.call(message, "imageMessage"))
                    $root.proto.ConsumerApplication.ImageMessage.encode(message.imageMessage, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
                if (message.videoMessage != null && $Object.hasOwnProperty.call(message, "videoMessage"))
                    $root.proto.ConsumerApplication.VideoMessage.encode(message.videoMessage, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
                if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                    for (var i = 0; i < message.$unknowns.length; ++i)
                        writer.raw(message.$unknowns[i]);
                return writer;
            };

            /**
             * Encodes the specified ViewOnceMessage message, length delimited. Does not implicitly {@link proto.ConsumerApplication.ViewOnceMessage.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @static
             * @param {proto.ConsumerApplication.ViewOnceMessage.$Properties} message ViewOnceMessage message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            ViewOnceMessage.encodeDelimited = function(message, writer) {
                return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
            };

            /**
             * Decodes a ViewOnceMessage message from the specified reader or buffer.
             * @function decode
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.ConsumerApplication.ViewOnceMessage & proto.ConsumerApplication.ViewOnceMessage.$Shape} ViewOnceMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ViewOnceMessage.decode = function (reader, length, _end, _depth, _target) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $Reader.recursionLimit)
                    throw $Error("max depth exceeded");
                var end, message;
                if (length === $undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw $RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = _target || new $root.proto.ConsumerApplication.ViewOnceMessage();
                while (reader.pos < end) {
                    var start = reader.pos;
                    var tag = reader.tag();
                    if (tag === _end) {
                        _end = $undefined;
                        break;
                    }
                    var wireType = tag & 7;
                    switch (tag >>>= 3) {
                    case 1: {
                            if (wireType !== 2)
                                break;
                            message.imageMessage = $root.proto.ConsumerApplication.ImageMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.imageMessage);
                            message.viewOnceContent = "imageMessage";
                            continue;
                        }
                    case 2: {
                            if (wireType !== 2)
                                break;
                            message.videoMessage = $root.proto.ConsumerApplication.VideoMessage.decode(reader, reader.size(), $undefined, _depth + 1, message.videoMessage);
                            message.viewOnceContent = "videoMessage";
                            continue;
                        }
                    }
                    reader.skipType(wireType, _depth, tag);
                    if (!reader.discardUnknown) {
                        $util.makeProp(message, "$unknowns", false);
                        (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                    }
                }
                if (length !== $undefined) {
                    if (reader.pos !== end)
                        throw $RangeError("index out of range");
                    reader.len = length;
                }
                if (_end !== $undefined)
                    throw $Error("missing end group");
                return message;
            };

            /**
             * Decodes a ViewOnceMessage message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.ConsumerApplication.ViewOnceMessage & proto.ConsumerApplication.ViewOnceMessage.$Shape} ViewOnceMessage
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            ViewOnceMessage.decodeDelimited = function(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.size());
            };

            /**
             * Verifies a ViewOnceMessage message.
             * @function verify
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            ViewOnceMessage.verify = function (message, _depth) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    return "max depth exceeded";
                var properties = {};
                if (message.imageMessage != null && $Object.hasOwnProperty.call(message, "imageMessage")) {
                    properties.viewOnceContent = 1;
                    {
                        var error = $root.proto.ConsumerApplication.ImageMessage.verify(message.imageMessage, _depth + 1);
                        if (error)
                            return "imageMessage." + error;
                    }
                }
                if (message.videoMessage != null && $Object.hasOwnProperty.call(message, "videoMessage")) {
                    if (properties.viewOnceContent === 1)
                        return "viewOnceContent: multiple values";
                    properties.viewOnceContent = 1;
                    {
                        var error = $root.proto.ConsumerApplication.VideoMessage.verify(message.videoMessage, _depth + 1);
                        if (error)
                            return "videoMessage." + error;
                    }
                }
                return null;
            };

            /**
             * Creates a ViewOnceMessage message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.ConsumerApplication.ViewOnceMessage} ViewOnceMessage
             */
            ViewOnceMessage.fromObject = function (object, _depth) {
                if (object instanceof $root.proto.ConsumerApplication.ViewOnceMessage)
                    return object;
                if (!$util.isObject(object))
                    throw $TypeError(".proto.ConsumerApplication.ViewOnceMessage: object expected");
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var message = new $root.proto.ConsumerApplication.ViewOnceMessage();
                if (object.imageMessage != null) {
                    if (!$util.isObject(object.imageMessage))
                        throw $TypeError(".proto.ConsumerApplication.ViewOnceMessage.imageMessage: object expected");
                    message.imageMessage = $root.proto.ConsumerApplication.ImageMessage.fromObject(object.imageMessage, _depth + 1);
                }
                if (object.videoMessage != null) {
                    if (!$util.isObject(object.videoMessage))
                        throw $TypeError(".proto.ConsumerApplication.ViewOnceMessage.videoMessage: object expected");
                    message.videoMessage = $root.proto.ConsumerApplication.VideoMessage.fromObject(object.videoMessage, _depth + 1);
                }
                return message;
            };

            /**
             * Creates a plain object from a ViewOnceMessage message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @static
             * @param {proto.ConsumerApplication.ViewOnceMessage} message ViewOnceMessage
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            ViewOnceMessage.toObject = function (message, options, _depth) {
                if (!options)
                    options = {};
                if (_depth === $undefined)
                    _depth = 0;
                if (_depth > $util.recursionLimit)
                    throw $Error("max depth exceeded");
                var object = {};
                if (message.imageMessage != null && $Object.hasOwnProperty.call(message, "imageMessage")) {
                    object.imageMessage = $root.proto.ConsumerApplication.ImageMessage.toObject(message.imageMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.viewOnceContent = "imageMessage";
                }
                if (message.videoMessage != null && $Object.hasOwnProperty.call(message, "videoMessage")) {
                    object.videoMessage = $root.proto.ConsumerApplication.VideoMessage.toObject(message.videoMessage, options, _depth + 1);
                    if (options.oneofs)
                        object.viewOnceContent = "videoMessage";
                }
                return object;
            };

            /**
             * Converts this ViewOnceMessage to JSON.
             * @function toJSON
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            ViewOnceMessage.prototype.toJSON = function() {
                return ViewOnceMessage.toObject(this, $protobuf.util.toJSONOptions);
            };

            /**
             * Gets the type url for ViewOnceMessage
             * @function getTypeUrl
             * @memberof proto.ConsumerApplication.ViewOnceMessage
             * @static
             * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
             * @returns {string} The type url
             */
            ViewOnceMessage.getTypeUrl = function(prefix) {
                if (prefix === $undefined)
                    prefix = "type.googleapis.com";
                return prefix + "/proto.ConsumerApplication.ViewOnceMessage";
            };

            return ViewOnceMessage;
        })();

        return ConsumerApplication;
    })();

    proto.SubProtocol = (function() {

        /**
         * Properties of a SubProtocol.
         * @typedef {Object} proto.SubProtocol.$Properties
         * @property {Uint8Array|null} [payload] SubProtocol payload
         * @property {number|null} [version] SubProtocol version
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a SubProtocol.
         * @memberof proto
         * @interface ISubProtocol
         * @augments proto.SubProtocol.$Properties
         * @deprecated Use proto.SubProtocol.$Properties instead.
         */

        /**
         * Shape of a SubProtocol.
         * @typedef {proto.SubProtocol.$Properties} proto.SubProtocol.$Shape
         */

        /**
         * Constructs a new SubProtocol.
         * @memberof proto
         * @classdesc Represents a SubProtocol.
         * @constructor
         * @param {proto.SubProtocol.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        var SubProtocol = function (properties) {
            if (properties)
                for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * SubProtocol payload.
         * @member {Uint8Array|null|undefined} payload
         * @memberof proto.SubProtocol
         * @instance
         */
        SubProtocol.prototype.payload = null;

        /**
         * SubProtocol version.
         * @member {number|null|undefined} version
         * @memberof proto.SubProtocol
         * @instance
         */
        SubProtocol.prototype.version = null;

        // OneOf field names bound to virtual getters and setters
        var $oneOfFields;

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(SubProtocol.prototype, "_payload", {
            get: $util.oneOfGetter($oneOfFields = ["payload"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(SubProtocol.prototype, "_version", {
            get: $util.oneOfGetter($oneOfFields = ["version"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new SubProtocol instance using the specified properties.
         * @function create
         * @memberof proto.SubProtocol
         * @static
         * @param {proto.SubProtocol.$Properties=} [properties] Properties to set
         * @returns {proto.SubProtocol} SubProtocol instance
         * @type {{
         *   (properties: proto.SubProtocol.$Shape): proto.SubProtocol & proto.SubProtocol.$Shape;
         *   (properties?: proto.SubProtocol.$Properties): proto.SubProtocol;
         * }}
         */
        SubProtocol.create = function(properties) {
            return new SubProtocol(properties);
        };

        /**
         * Encodes the specified SubProtocol message. Does not implicitly {@link proto.SubProtocol.verify|verify} messages.
         * @function encode
         * @memberof proto.SubProtocol
         * @static
         * @param {proto.SubProtocol.$Properties} message SubProtocol message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        SubProtocol.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.payload != null && $Object.hasOwnProperty.call(message, "payload"))
                writer.uint32(/* id 1, wireType 2 =*/10).bytes(message.payload);
            if (message.version != null && $Object.hasOwnProperty.call(message, "version"))
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.version);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (var i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified SubProtocol message, length delimited. Does not implicitly {@link proto.SubProtocol.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.SubProtocol
         * @static
         * @param {proto.SubProtocol.$Properties} message SubProtocol message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        SubProtocol.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a SubProtocol message from the specified reader or buffer.
         * @function decode
         * @memberof proto.SubProtocol
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {proto.SubProtocol & proto.SubProtocol.$Shape} SubProtocol
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        SubProtocol.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            var end, message;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.proto.SubProtocol();
            while (reader.pos < end) {
                var start = reader.pos;
                var tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                var wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        message.payload = reader.bytes();
                        message._payload = "payload";
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        message.version = reader.int32();
                        message._version = "version";
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a SubProtocol message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.SubProtocol
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.SubProtocol & proto.SubProtocol.$Shape} SubProtocol
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        SubProtocol.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a SubProtocol message.
         * @function verify
         * @memberof proto.SubProtocol
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        SubProtocol.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            var properties = {};
            if (message.payload != null && $Object.hasOwnProperty.call(message, "payload")) {
                properties._payload = 1;
                if (!(message.payload && typeof message.payload.length === "number" || $util.isString(message.payload)))
                    return "payload: buffer expected";
            }
            if (message.version != null && $Object.hasOwnProperty.call(message, "version")) {
                properties._version = 1;
                if (!$util.isInteger(message.version))
                    return "version: integer expected";
            }
            return null;
        };

        /**
         * Creates a SubProtocol message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.SubProtocol
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {proto.SubProtocol} SubProtocol
         */
        SubProtocol.fromObject = function (object, _depth) {
            if (object instanceof $root.proto.SubProtocol)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".proto.SubProtocol: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            var message = new $root.proto.SubProtocol();
            if (object.payload != null)
                if (typeof object.payload === "string")
                    $util.base64.decode(object.payload, message.payload = $util.newBuffer($util.base64.length(object.payload)), 0);
                else if (object.payload.length >= 0)
                    message.payload = object.payload;
            if (object.version != null)
                message.version = object.version | 0;
            return message;
        };

        /**
         * Creates a plain object from a SubProtocol message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.SubProtocol
         * @static
         * @param {proto.SubProtocol} message SubProtocol
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        SubProtocol.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            var object = {};
            if (message.payload != null && $Object.hasOwnProperty.call(message, "payload"))
                object.payload = options.bytes === $String ? $util.base64.encode(message.payload, 0, message.payload.length) : options.bytes === $Array ? $Array.prototype.slice.call(message.payload) : message.payload;
            if (message.version != null && $Object.hasOwnProperty.call(message, "version"))
                object.version = message.version;
            return object;
        };

        /**
         * Converts this SubProtocol to JSON.
         * @function toJSON
         * @memberof proto.SubProtocol
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        SubProtocol.prototype.toJSON = function() {
            return SubProtocol.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for SubProtocol
         * @function getTypeUrl
         * @memberof proto.SubProtocol
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        SubProtocol.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/proto.SubProtocol";
        };

        return SubProtocol;
    })();

    proto.MessageText = (function() {

        /**
         * Properties of a MessageText.
         * @typedef {Object} proto.MessageText.$Properties
         * @property {string|null} [text] MessageText text
         * @property {Array.<string>|null} [mentionedJid] MessageText mentionedJid
         * @property {Array.<proto.Command.$Properties>|null} [commands] MessageText commands
         * @property {Array.<proto.Mention.$Properties>|null} [mentions] MessageText mentions
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a MessageText.
         * @memberof proto
         * @interface IMessageText
         * @augments proto.MessageText.$Properties
         * @deprecated Use proto.MessageText.$Properties instead.
         */

        /**
         * Shape of a MessageText.
         * @typedef {proto.MessageText.$Properties} proto.MessageText.$Shape
         */

        /**
         * Constructs a new MessageText.
         * @memberof proto
         * @classdesc Represents a MessageText.
         * @constructor
         * @param {proto.MessageText.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        var MessageText = function (properties) {
            this.mentionedJid = [];
            this.commands = [];
            this.mentions = [];
            if (properties)
                for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * MessageText text.
         * @member {string|null|undefined} text
         * @memberof proto.MessageText
         * @instance
         */
        MessageText.prototype.text = null;

        /**
         * MessageText mentionedJid.
         * @member {Array.<string>} mentionedJid
         * @memberof proto.MessageText
         * @instance
         */
        MessageText.prototype.mentionedJid = $util.emptyArray;

        /**
         * MessageText commands.
         * @member {Array.<proto.Command.$Properties>} commands
         * @memberof proto.MessageText
         * @instance
         */
        MessageText.prototype.commands = $util.emptyArray;

        /**
         * MessageText mentions.
         * @member {Array.<proto.Mention.$Properties>} mentions
         * @memberof proto.MessageText
         * @instance
         */
        MessageText.prototype.mentions = $util.emptyArray;

        // OneOf field names bound to virtual getters and setters
        var $oneOfFields;

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(MessageText.prototype, "_text", {
            get: $util.oneOfGetter($oneOfFields = ["text"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new MessageText instance using the specified properties.
         * @function create
         * @memberof proto.MessageText
         * @static
         * @param {proto.MessageText.$Properties=} [properties] Properties to set
         * @returns {proto.MessageText} MessageText instance
         * @type {{
         *   (properties: proto.MessageText.$Shape): proto.MessageText & proto.MessageText.$Shape;
         *   (properties?: proto.MessageText.$Properties): proto.MessageText;
         * }}
         */
        MessageText.create = function(properties) {
            return new MessageText(properties);
        };

        /**
         * Encodes the specified MessageText message. Does not implicitly {@link proto.MessageText.verify|verify} messages.
         * @function encode
         * @memberof proto.MessageText
         * @static
         * @param {proto.MessageText.$Properties} message MessageText message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        MessageText.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.text != null && $Object.hasOwnProperty.call(message, "text"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.text);
            if (message.mentionedJid != null && message.mentionedJid.length)
                for (var i = 0; i < message.mentionedJid.length; ++i)
                    writer.uint32(/* id 2, wireType 2 =*/18).string(message.mentionedJid[i]);
            if (message.commands != null && message.commands.length)
                for (var i = 0; i < message.commands.length; ++i)
                    $root.proto.Command.encode(message.commands[i], writer.uint32(/* id 3, wireType 2 =*/26).fork(), _depth + 1).ldelim();
            if (message.mentions != null && message.mentions.length)
                for (var i = 0; i < message.mentions.length; ++i)
                    $root.proto.Mention.encode(message.mentions[i], writer.uint32(/* id 4, wireType 2 =*/34).fork(), _depth + 1).ldelim();
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (var i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified MessageText message, length delimited. Does not implicitly {@link proto.MessageText.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.MessageText
         * @static
         * @param {proto.MessageText.$Properties} message MessageText message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        MessageText.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a MessageText message from the specified reader or buffer.
         * @function decode
         * @memberof proto.MessageText
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {proto.MessageText & proto.MessageText.$Shape} MessageText
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        MessageText.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            var end, message;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.proto.MessageText();
            while (reader.pos < end) {
                var start = reader.pos;
                var tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                var wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        message.text = reader.stringVerify();
                        message._text = "text";
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if (!(message.mentionedJid && message.mentionedJid.length))
                            message.mentionedJid = [];
                        message.mentionedJid.push(reader.stringVerify());
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if (!(message.commands && message.commands.length))
                            message.commands = [];
                        message.commands.push($root.proto.Command.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        if (!(message.mentions && message.mentions.length))
                            message.mentions = [];
                        message.mentions.push($root.proto.Mention.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a MessageText message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.MessageText
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.MessageText & proto.MessageText.$Shape} MessageText
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        MessageText.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a MessageText message.
         * @function verify
         * @memberof proto.MessageText
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        MessageText.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            var properties = {};
            if (message.text != null && $Object.hasOwnProperty.call(message, "text")) {
                properties._text = 1;
                if (!$util.isString(message.text))
                    return "text: string expected";
            }
            if (message.mentionedJid != null && $Object.hasOwnProperty.call(message, "mentionedJid")) {
                if (!$Array.isArray(message.mentionedJid))
                    return "mentionedJid: array expected";
                for (var i = 0; i < message.mentionedJid.length; ++i)
                    if (!$util.isString(message.mentionedJid[i]))
                        return "mentionedJid: string[] expected";
            }
            if (message.commands != null && $Object.hasOwnProperty.call(message, "commands")) {
                if (!$Array.isArray(message.commands))
                    return "commands: array expected";
                for (var i = 0; i < message.commands.length; ++i) {
                    var error = $root.proto.Command.verify(message.commands[i], _depth + 1);
                    if (error)
                        return "commands." + error;
                }
            }
            if (message.mentions != null && $Object.hasOwnProperty.call(message, "mentions")) {
                if (!$Array.isArray(message.mentions))
                    return "mentions: array expected";
                for (var i = 0; i < message.mentions.length; ++i) {
                    var error = $root.proto.Mention.verify(message.mentions[i], _depth + 1);
                    if (error)
                        return "mentions." + error;
                }
            }
            return null;
        };

        /**
         * Creates a MessageText message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.MessageText
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {proto.MessageText} MessageText
         */
        MessageText.fromObject = function (object, _depth) {
            if (object instanceof $root.proto.MessageText)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".proto.MessageText: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            var message = new $root.proto.MessageText();
            if (object.text != null)
                message.text = $String(object.text);
            if (object.mentionedJid) {
                if (!$Array.isArray(object.mentionedJid))
                    throw $TypeError(".proto.MessageText.mentionedJid: array expected");
                message.mentionedJid = $Array(object.mentionedJid.length);
                for (var i = 0; i < object.mentionedJid.length; ++i)
                    message.mentionedJid[i] = $String(object.mentionedJid[i]);
            }
            if (object.commands) {
                if (!$Array.isArray(object.commands))
                    throw $TypeError(".proto.MessageText.commands: array expected");
                message.commands = $Array(object.commands.length);
                for (var i = 0; i < object.commands.length; ++i) {
                    if (!$util.isObject(object.commands[i]))
                        throw $TypeError(".proto.MessageText.commands: object expected");
                    message.commands[i] = $root.proto.Command.fromObject(object.commands[i], _depth + 1);
                }
            }
            if (object.mentions) {
                if (!$Array.isArray(object.mentions))
                    throw $TypeError(".proto.MessageText.mentions: array expected");
                message.mentions = $Array(object.mentions.length);
                for (var i = 0; i < object.mentions.length; ++i) {
                    if (!$util.isObject(object.mentions[i]))
                        throw $TypeError(".proto.MessageText.mentions: object expected");
                    message.mentions[i] = $root.proto.Mention.fromObject(object.mentions[i], _depth + 1);
                }
            }
            return message;
        };

        /**
         * Creates a plain object from a MessageText message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.MessageText
         * @static
         * @param {proto.MessageText} message MessageText
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        MessageText.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            var object = {};
            if (options.arrays || options.defaults) {
                object.mentionedJid = [];
                object.commands = [];
                object.mentions = [];
            }
            if (message.text != null && $Object.hasOwnProperty.call(message, "text"))
                object.text = message.text;
            if (message.mentionedJid && message.mentionedJid.length) {
                object.mentionedJid = $Array(message.mentionedJid.length);
                for (var j = 0; j < message.mentionedJid.length; ++j)
                    object.mentionedJid[j] = message.mentionedJid[j];
            }
            if (message.commands && message.commands.length) {
                object.commands = $Array(message.commands.length);
                for (var j = 0; j < message.commands.length; ++j)
                    object.commands[j] = $root.proto.Command.toObject(message.commands[j], options, _depth + 1);
            }
            if (message.mentions && message.mentions.length) {
                object.mentions = $Array(message.mentions.length);
                for (var j = 0; j < message.mentions.length; ++j)
                    object.mentions[j] = $root.proto.Mention.toObject(message.mentions[j], options, _depth + 1);
            }
            return object;
        };

        /**
         * Converts this MessageText to JSON.
         * @function toJSON
         * @memberof proto.MessageText
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        MessageText.prototype.toJSON = function() {
            return MessageText.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for MessageText
         * @function getTypeUrl
         * @memberof proto.MessageText
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        MessageText.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/proto.MessageText";
        };

        return MessageText;
    })();

    proto.Command = (function() {

        /**
         * Properties of a Command.
         * @typedef {Object} proto.Command.$Properties
         * @property {proto.COMMAND_COMMAND_TYPE|null} [commandType] Command commandType
         * @property {number|null} [offset] Command offset
         * @property {number|null} [length] Command length
         * @property {string|null} [validationToken] Command validationToken
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a Command.
         * @memberof proto
         * @interface ICommand
         * @augments proto.Command.$Properties
         * @deprecated Use proto.Command.$Properties instead.
         */

        /**
         * Shape of a Command.
         * @typedef {proto.Command.$Properties} proto.Command.$Shape
         */

        /**
         * Constructs a new Command.
         * @memberof proto
         * @classdesc Represents a Command.
         * @constructor
         * @param {proto.Command.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        var Command = function (properties) {
            if (properties)
                for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * Command commandType.
         * @member {proto.COMMAND_COMMAND_TYPE|null|undefined} commandType
         * @memberof proto.Command
         * @instance
         */
        Command.prototype.commandType = null;

        /**
         * Command offset.
         * @member {number|null|undefined} offset
         * @memberof proto.Command
         * @instance
         */
        Command.prototype.offset = null;

        /**
         * Command length.
         * @member {number|null|undefined} length
         * @memberof proto.Command
         * @instance
         */
        Command.prototype.length = null;

        /**
         * Command validationToken.
         * @member {string|null|undefined} validationToken
         * @memberof proto.Command
         * @instance
         */
        Command.prototype.validationToken = null;

        // OneOf field names bound to virtual getters and setters
        var $oneOfFields;

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(Command.prototype, "_commandType", {
            get: $util.oneOfGetter($oneOfFields = ["commandType"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(Command.prototype, "_offset", {
            get: $util.oneOfGetter($oneOfFields = ["offset"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(Command.prototype, "_length", {
            get: $util.oneOfGetter($oneOfFields = ["length"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(Command.prototype, "_validationToken", {
            get: $util.oneOfGetter($oneOfFields = ["validationToken"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new Command instance using the specified properties.
         * @function create
         * @memberof proto.Command
         * @static
         * @param {proto.Command.$Properties=} [properties] Properties to set
         * @returns {proto.Command} Command instance
         * @type {{
         *   (properties: proto.Command.$Shape): proto.Command & proto.Command.$Shape;
         *   (properties?: proto.Command.$Properties): proto.Command;
         * }}
         */
        Command.create = function(properties) {
            return new Command(properties);
        };

        /**
         * Encodes the specified Command message. Does not implicitly {@link proto.Command.verify|verify} messages.
         * @function encode
         * @memberof proto.Command
         * @static
         * @param {proto.Command.$Properties} message Command message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Command.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.commandType != null && $Object.hasOwnProperty.call(message, "commandType"))
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.commandType);
            if (message.offset != null && $Object.hasOwnProperty.call(message, "offset"))
                writer.uint32(/* id 2, wireType 0 =*/16).uint32(message.offset);
            if (message.length != null && $Object.hasOwnProperty.call(message, "length"))
                writer.uint32(/* id 3, wireType 0 =*/24).uint32(message.length);
            if (message.validationToken != null && $Object.hasOwnProperty.call(message, "validationToken"))
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.validationToken);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (var i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified Command message, length delimited. Does not implicitly {@link proto.Command.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.Command
         * @static
         * @param {proto.Command.$Properties} message Command message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Command.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a Command message from the specified reader or buffer.
         * @function decode
         * @memberof proto.Command
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {proto.Command & proto.Command.$Shape} Command
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Command.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            var end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.proto.Command();
            while (reader.pos < end) {
                var start = reader.pos;
                var tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                var wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        message.commandType = reader.int32();
                        message._commandType = "commandType";
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        message.offset = reader.uint32();
                        message._offset = "offset";
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        message.length = reader.uint32();
                        message._length = "length";
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        message.validationToken = reader.stringVerify();
                        message._validationToken = "validationToken";
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a Command message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.Command
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.Command & proto.Command.$Shape} Command
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Command.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a Command message.
         * @function verify
         * @memberof proto.Command
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Command.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            var properties = {};
            if (message.commandType != null && $Object.hasOwnProperty.call(message, "commandType")) {
                properties._commandType = 1;
                if (typeof message.commandType !== "number" || (message.commandType | 0) !== message.commandType)
                    return "commandType: enum value expected";
            }
            if (message.offset != null && $Object.hasOwnProperty.call(message, "offset")) {
                properties._offset = 1;
                if (!$util.isInteger(message.offset))
                    return "offset: integer expected";
            }
            if (message.length != null && $Object.hasOwnProperty.call(message, "length")) {
                properties._length = 1;
                if (!$util.isInteger(message.length))
                    return "length: integer expected";
            }
            if (message.validationToken != null && $Object.hasOwnProperty.call(message, "validationToken")) {
                properties._validationToken = 1;
                if (!$util.isString(message.validationToken))
                    return "validationToken: string expected";
            }
            return null;
        };

        /**
         * Creates a Command message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.Command
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {proto.Command} Command
         */
        Command.fromObject = function (object, _depth) {
            if (object instanceof $root.proto.Command)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".proto.Command: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            var message = new $root.proto.Command();
            switch (object.commandType) {
            case "EVERYONE":
            case 1:
                message.commandType = 1;
                break;
            case "SILENT":
            case 2:
                message.commandType = 2;
                break;
            case "AI":
            case 3:
                message.commandType = 3;
                break;
            case "AI_IMAGINE":
            case 4:
                message.commandType = 4;
                break;
            default:
                if (typeof object.commandType === "number" && (object.commandType | 0) === object.commandType)
                    message.commandType = object.commandType;
            }
            if (object.offset != null)
                message.offset = object.offset >>> 0;
            if (object.length != null)
                message.length = object.length >>> 0;
            if (object.validationToken != null)
                message.validationToken = $String(object.validationToken);
            return message;
        };

        /**
         * Creates a plain object from a Command message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.Command
         * @static
         * @param {proto.Command} message Command
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Command.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            var object = {};
            if (message.commandType != null && $Object.hasOwnProperty.call(message, "commandType"))
                object.commandType = options.enums === $String ? $root.proto.COMMAND_COMMAND_TYPE[message.commandType] === $undefined ? message.commandType : $root.proto.COMMAND_COMMAND_TYPE[message.commandType] : message.commandType;
            if (message.offset != null && $Object.hasOwnProperty.call(message, "offset"))
                object.offset = message.offset;
            if (message.length != null && $Object.hasOwnProperty.call(message, "length"))
                object.length = message.length;
            if (message.validationToken != null && $Object.hasOwnProperty.call(message, "validationToken"))
                object.validationToken = message.validationToken;
            return object;
        };

        /**
         * Converts this Command to JSON.
         * @function toJSON
         * @memberof proto.Command
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Command.prototype.toJSON = function() {
            return Command.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for Command
         * @function getTypeUrl
         * @memberof proto.Command
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        Command.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/proto.Command";
        };

        return Command;
    })();

    proto.Mention = (function() {

        /**
         * Properties of a Mention.
         * @typedef {Object} proto.Mention.$Properties
         * @property {proto.MENTION_MENTION_TYPE|null} [mentionType] Mention mentionType
         * @property {string|null} [mentionedJid] Mention mentionedJid
         * @property {number|null} [offset] Mention offset
         * @property {number|null} [length] Mention length
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a Mention.
         * @memberof proto
         * @interface IMention
         * @augments proto.Mention.$Properties
         * @deprecated Use proto.Mention.$Properties instead.
         */

        /**
         * Shape of a Mention.
         * @typedef {proto.Mention.$Properties} proto.Mention.$Shape
         */

        /**
         * Constructs a new Mention.
         * @memberof proto
         * @classdesc Represents a Mention.
         * @constructor
         * @param {proto.Mention.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        var Mention = function (properties) {
            if (properties)
                for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * Mention mentionType.
         * @member {proto.MENTION_MENTION_TYPE|null|undefined} mentionType
         * @memberof proto.Mention
         * @instance
         */
        Mention.prototype.mentionType = null;

        /**
         * Mention mentionedJid.
         * @member {string|null|undefined} mentionedJid
         * @memberof proto.Mention
         * @instance
         */
        Mention.prototype.mentionedJid = null;

        /**
         * Mention offset.
         * @member {number|null|undefined} offset
         * @memberof proto.Mention
         * @instance
         */
        Mention.prototype.offset = null;

        /**
         * Mention length.
         * @member {number|null|undefined} length
         * @memberof proto.Mention
         * @instance
         */
        Mention.prototype.length = null;

        // OneOf field names bound to virtual getters and setters
        var $oneOfFields;

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(Mention.prototype, "_mentionType", {
            get: $util.oneOfGetter($oneOfFields = ["mentionType"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(Mention.prototype, "_mentionedJid", {
            get: $util.oneOfGetter($oneOfFields = ["mentionedJid"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(Mention.prototype, "_offset", {
            get: $util.oneOfGetter($oneOfFields = ["offset"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(Mention.prototype, "_length", {
            get: $util.oneOfGetter($oneOfFields = ["length"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new Mention instance using the specified properties.
         * @function create
         * @memberof proto.Mention
         * @static
         * @param {proto.Mention.$Properties=} [properties] Properties to set
         * @returns {proto.Mention} Mention instance
         * @type {{
         *   (properties: proto.Mention.$Shape): proto.Mention & proto.Mention.$Shape;
         *   (properties?: proto.Mention.$Properties): proto.Mention;
         * }}
         */
        Mention.create = function(properties) {
            return new Mention(properties);
        };

        /**
         * Encodes the specified Mention message. Does not implicitly {@link proto.Mention.verify|verify} messages.
         * @function encode
         * @memberof proto.Mention
         * @static
         * @param {proto.Mention.$Properties} message Mention message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Mention.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.mentionType != null && $Object.hasOwnProperty.call(message, "mentionType"))
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.mentionType);
            if (message.mentionedJid != null && $Object.hasOwnProperty.call(message, "mentionedJid"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.mentionedJid);
            if (message.offset != null && $Object.hasOwnProperty.call(message, "offset"))
                writer.uint32(/* id 3, wireType 0 =*/24).uint32(message.offset);
            if (message.length != null && $Object.hasOwnProperty.call(message, "length"))
                writer.uint32(/* id 4, wireType 0 =*/32).uint32(message.length);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (var i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified Mention message, length delimited. Does not implicitly {@link proto.Mention.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.Mention
         * @static
         * @param {proto.Mention.$Properties} message Mention message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Mention.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a Mention message from the specified reader or buffer.
         * @function decode
         * @memberof proto.Mention
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {proto.Mention & proto.Mention.$Shape} Mention
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Mention.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            var end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.proto.Mention();
            while (reader.pos < end) {
                var start = reader.pos;
                var tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                var wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        message.mentionType = reader.int32();
                        message._mentionType = "mentionType";
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        message.mentionedJid = reader.stringVerify();
                        message._mentionedJid = "mentionedJid";
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        message.offset = reader.uint32();
                        message._offset = "offset";
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        message.length = reader.uint32();
                        message._length = "length";
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a Mention message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.Mention
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.Mention & proto.Mention.$Shape} Mention
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Mention.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a Mention message.
         * @function verify
         * @memberof proto.Mention
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Mention.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            var properties = {};
            if (message.mentionType != null && $Object.hasOwnProperty.call(message, "mentionType")) {
                properties._mentionType = 1;
                if (typeof message.mentionType !== "number" || (message.mentionType | 0) !== message.mentionType)
                    return "mentionType: enum value expected";
            }
            if (message.mentionedJid != null && $Object.hasOwnProperty.call(message, "mentionedJid")) {
                properties._mentionedJid = 1;
                if (!$util.isString(message.mentionedJid))
                    return "mentionedJid: string expected";
            }
            if (message.offset != null && $Object.hasOwnProperty.call(message, "offset")) {
                properties._offset = 1;
                if (!$util.isInteger(message.offset))
                    return "offset: integer expected";
            }
            if (message.length != null && $Object.hasOwnProperty.call(message, "length")) {
                properties._length = 1;
                if (!$util.isInteger(message.length))
                    return "length: integer expected";
            }
            return null;
        };

        /**
         * Creates a Mention message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.Mention
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {proto.Mention} Mention
         */
        Mention.fromObject = function (object, _depth) {
            if (object instanceof $root.proto.Mention)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".proto.Mention: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            var message = new $root.proto.Mention();
            switch (object.mentionType) {
            case "PROFILE":
            case 0:
                message.mentionType = 0;
                break;
            default:
                if (typeof object.mentionType === "number" && (object.mentionType | 0) === object.mentionType)
                    message.mentionType = object.mentionType;
            }
            if (object.mentionedJid != null)
                message.mentionedJid = $String(object.mentionedJid);
            if (object.offset != null)
                message.offset = object.offset >>> 0;
            if (object.length != null)
                message.length = object.length >>> 0;
            return message;
        };

        /**
         * Creates a plain object from a Mention message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.Mention
         * @static
         * @param {proto.Mention} message Mention
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Mention.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            var object = {};
            if (message.mentionType != null && $Object.hasOwnProperty.call(message, "mentionType"))
                object.mentionType = options.enums === $String ? $root.proto.MENTION_MENTION_TYPE[message.mentionType] === $undefined ? message.mentionType : $root.proto.MENTION_MENTION_TYPE[message.mentionType] : message.mentionType;
            if (message.mentionedJid != null && $Object.hasOwnProperty.call(message, "mentionedJid"))
                object.mentionedJid = message.mentionedJid;
            if (message.offset != null && $Object.hasOwnProperty.call(message, "offset"))
                object.offset = message.offset;
            if (message.length != null && $Object.hasOwnProperty.call(message, "length"))
                object.length = message.length;
            return object;
        };

        /**
         * Converts this Mention to JSON.
         * @function toJSON
         * @memberof proto.Mention
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Mention.prototype.toJSON = function() {
            return Mention.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for Mention
         * @function getTypeUrl
         * @memberof proto.Mention
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        Mention.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/proto.Mention";
        };

        return Mention;
    })();

    proto.MessageKey = (function() {

        /**
         * Properties of a MessageKey.
         * @typedef {Object} proto.MessageKey.$Properties
         * @property {string|null} [remoteJid] MessageKey remoteJid
         * @property {boolean|null} [fromMe] MessageKey fromMe
         * @property {string|null} [id] MessageKey id
         * @property {string|null} [participant] MessageKey participant
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a MessageKey.
         * @memberof proto
         * @interface IMessageKey
         * @augments proto.MessageKey.$Properties
         * @deprecated Use proto.MessageKey.$Properties instead.
         */

        /**
         * Shape of a MessageKey.
         * @typedef {proto.MessageKey.$Properties} proto.MessageKey.$Shape
         */

        /**
         * Constructs a new MessageKey.
         * @memberof proto
         * @classdesc Represents a MessageKey.
         * @constructor
         * @param {proto.MessageKey.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        var MessageKey = function (properties) {
            if (properties)
                for (var keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * MessageKey remoteJid.
         * @member {string|null|undefined} remoteJid
         * @memberof proto.MessageKey
         * @instance
         */
        MessageKey.prototype.remoteJid = null;

        /**
         * MessageKey fromMe.
         * @member {boolean|null|undefined} fromMe
         * @memberof proto.MessageKey
         * @instance
         */
        MessageKey.prototype.fromMe = null;

        /**
         * MessageKey id.
         * @member {string|null|undefined} id
         * @memberof proto.MessageKey
         * @instance
         */
        MessageKey.prototype.id = null;

        /**
         * MessageKey participant.
         * @member {string|null|undefined} participant
         * @memberof proto.MessageKey
         * @instance
         */
        MessageKey.prototype.participant = null;

        // OneOf field names bound to virtual getters and setters
        var $oneOfFields;

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(MessageKey.prototype, "_remoteJid", {
            get: $util.oneOfGetter($oneOfFields = ["remoteJid"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(MessageKey.prototype, "_fromMe", {
            get: $util.oneOfGetter($oneOfFields = ["fromMe"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(MessageKey.prototype, "_id", {
            get: $util.oneOfGetter($oneOfFields = ["id"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(MessageKey.prototype, "_participant", {
            get: $util.oneOfGetter($oneOfFields = ["participant"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new MessageKey instance using the specified properties.
         * @function create
         * @memberof proto.MessageKey
         * @static
         * @param {proto.MessageKey.$Properties=} [properties] Properties to set
         * @returns {proto.MessageKey} MessageKey instance
         * @type {{
         *   (properties: proto.MessageKey.$Shape): proto.MessageKey & proto.MessageKey.$Shape;
         *   (properties?: proto.MessageKey.$Properties): proto.MessageKey;
         * }}
         */
        MessageKey.create = function(properties) {
            return new MessageKey(properties);
        };

        /**
         * Encodes the specified MessageKey message. Does not implicitly {@link proto.MessageKey.verify|verify} messages.
         * @function encode
         * @memberof proto.MessageKey
         * @static
         * @param {proto.MessageKey.$Properties} message MessageKey message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        MessageKey.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.remoteJid != null && $Object.hasOwnProperty.call(message, "remoteJid"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.remoteJid);
            if (message.fromMe != null && $Object.hasOwnProperty.call(message, "fromMe"))
                writer.uint32(/* id 2, wireType 0 =*/16).bool(message.fromMe);
            if (message.id != null && $Object.hasOwnProperty.call(message, "id"))
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.id);
            if (message.participant != null && $Object.hasOwnProperty.call(message, "participant"))
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.participant);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (var i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified MessageKey message, length delimited. Does not implicitly {@link proto.MessageKey.verify|verify} messages.
         * @function encodeDelimited
         * @memberof proto.MessageKey
         * @static
         * @param {proto.MessageKey.$Properties} message MessageKey message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        MessageKey.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a MessageKey message from the specified reader or buffer.
         * @function decode
         * @memberof proto.MessageKey
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {proto.MessageKey & proto.MessageKey.$Shape} MessageKey
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        MessageKey.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            var end, message;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.proto.MessageKey();
            while (reader.pos < end) {
                var start = reader.pos;
                var tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                var wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        message.remoteJid = reader.stringVerify();
                        message._remoteJid = "remoteJid";
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        message.fromMe = reader.bool();
                        message._fromMe = "fromMe";
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        message.id = reader.stringVerify();
                        message._id = "id";
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        message.participant = reader.stringVerify();
                        message._participant = "participant";
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a MessageKey message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof proto.MessageKey
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {proto.MessageKey & proto.MessageKey.$Shape} MessageKey
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        MessageKey.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a MessageKey message.
         * @function verify
         * @memberof proto.MessageKey
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        MessageKey.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            var properties = {};
            if (message.remoteJid != null && $Object.hasOwnProperty.call(message, "remoteJid")) {
                properties._remoteJid = 1;
                if (!$util.isString(message.remoteJid))
                    return "remoteJid: string expected";
            }
            if (message.fromMe != null && $Object.hasOwnProperty.call(message, "fromMe")) {
                properties._fromMe = 1;
                if (typeof message.fromMe !== "boolean")
                    return "fromMe: boolean expected";
            }
            if (message.id != null && $Object.hasOwnProperty.call(message, "id")) {
                properties._id = 1;
                if (!$util.isString(message.id))
                    return "id: string expected";
            }
            if (message.participant != null && $Object.hasOwnProperty.call(message, "participant")) {
                properties._participant = 1;
                if (!$util.isString(message.participant))
                    return "participant: string expected";
            }
            return null;
        };

        /**
         * Creates a MessageKey message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof proto.MessageKey
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {proto.MessageKey} MessageKey
         */
        MessageKey.fromObject = function (object, _depth) {
            if (object instanceof $root.proto.MessageKey)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".proto.MessageKey: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            var message = new $root.proto.MessageKey();
            if (object.remoteJid != null)
                message.remoteJid = $String(object.remoteJid);
            if (object.fromMe != null)
                message.fromMe = $Boolean(object.fromMe);
            if (object.id != null)
                message.id = $String(object.id);
            if (object.participant != null)
                message.participant = $String(object.participant);
            return message;
        };

        /**
         * Creates a plain object from a MessageKey message. Also converts values to other types if specified.
         * @function toObject
         * @memberof proto.MessageKey
         * @static
         * @param {proto.MessageKey} message MessageKey
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        MessageKey.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            var object = {};
            if (message.remoteJid != null && $Object.hasOwnProperty.call(message, "remoteJid"))
                object.remoteJid = message.remoteJid;
            if (message.fromMe != null && $Object.hasOwnProperty.call(message, "fromMe"))
                object.fromMe = message.fromMe;
            if (message.id != null && $Object.hasOwnProperty.call(message, "id"))
                object.id = message.id;
            if (message.participant != null && $Object.hasOwnProperty.call(message, "participant"))
                object.participant = message.participant;
            return object;
        };

        /**
         * Converts this MessageKey to JSON.
         * @function toJSON
         * @memberof proto.MessageKey
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        MessageKey.prototype.toJSON = function() {
            return MessageKey.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for MessageKey
         * @function getTypeUrl
         * @memberof proto.MessageKey
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        MessageKey.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/proto.MessageKey";
        };

        return MessageKey;
    })();

    /**
     * CONSUMER_APPLICATION_EXTENDED_TEXT_MESSAGE_PREVIEW_TYPE enum.
     * @name proto.CONSUMER_APPLICATION_EXTENDED_TEXT_MESSAGE_PREVIEW_TYPE
     * @enum {number}
     * @property {number} NONE=0 NONE value
     * @property {number} VIDEO=1 VIDEO value
     */
    proto.CONSUMER_APPLICATION_EXTENDED_TEXT_MESSAGE_PREVIEW_TYPE = (function() {
        var valuesById = $Object.create(null), values = $Object.create(valuesById);
        values[valuesById[0] = "NONE"] = 0;
        values[valuesById[1] = "VIDEO"] = 1;
        return values;
    })();

    /**
     * CONSUMER_APPLICATION_METADATA_SPECIAL_TEXT_SIZE enum.
     * @name proto.CONSUMER_APPLICATION_METADATA_SPECIAL_TEXT_SIZE
     * @enum {number}
     * @property {number} SMALL=1 SMALL value
     * @property {number} MEDIUM=2 MEDIUM value
     * @property {number} LARGE=3 LARGE value
     */
    proto.CONSUMER_APPLICATION_METADATA_SPECIAL_TEXT_SIZE = (function() {
        var valuesById = $Object.create(null), values = $Object.create(valuesById);
        values[valuesById[1] = "SMALL"] = 1;
        values[valuesById[2] = "MEDIUM"] = 2;
        values[valuesById[3] = "LARGE"] = 3;
        return values;
    })();

    /**
     * CONSUMER_APPLICATION_STATUS_TEXT_MESAGE_FONT_TYPE enum.
     * @name proto.CONSUMER_APPLICATION_STATUS_TEXT_MESAGE_FONT_TYPE
     * @enum {number}
     * @property {number} SANS_SERIF=0 SANS_SERIF value
     * @property {number} SERIF=1 SERIF value
     * @property {number} NORICAN_REGULAR=2 NORICAN_REGULAR value
     * @property {number} BRYNDAN_WRITE=3 BRYNDAN_WRITE value
     * @property {number} BEBASNEUE_REGULAR=4 BEBASNEUE_REGULAR value
     * @property {number} OSWALD_HEAVY=5 OSWALD_HEAVY value
     */
    proto.CONSUMER_APPLICATION_STATUS_TEXT_MESAGE_FONT_TYPE = (function() {
        var valuesById = $Object.create(null), values = $Object.create(valuesById);
        values[valuesById[0] = "SANS_SERIF"] = 0;
        values[valuesById[1] = "SERIF"] = 1;
        values[valuesById[2] = "NORICAN_REGULAR"] = 2;
        values[valuesById[3] = "BRYNDAN_WRITE"] = 3;
        values[valuesById[4] = "BEBASNEUE_REGULAR"] = 4;
        values[valuesById[5] = "OSWALD_HEAVY"] = 5;
        return values;
    })();

    /**
     * FUTURE_PROOF_BEHAVIOR enum.
     * @name proto.FUTURE_PROOF_BEHAVIOR
     * @enum {number}
     * @property {number} PLACEHOLDER=0 PLACEHOLDER value
     * @property {number} NO_PLACEHOLDER=1 NO_PLACEHOLDER value
     * @property {number} IGNORE=2 IGNORE value
     */
    proto.FUTURE_PROOF_BEHAVIOR = (function() {
        var valuesById = $Object.create(null), values = $Object.create(valuesById);
        values[valuesById[0] = "PLACEHOLDER"] = 0;
        values[valuesById[1] = "NO_PLACEHOLDER"] = 1;
        values[valuesById[2] = "IGNORE"] = 2;
        return values;
    })();

    /**
     * COMMAND_COMMAND_TYPE enum.
     * @name proto.COMMAND_COMMAND_TYPE
     * @enum {number}
     * @property {number} EVERYONE=1 EVERYONE value
     * @property {number} SILENT=2 SILENT value
     * @property {number} AI=3 AI value
     * @property {number} AI_IMAGINE=4 AI_IMAGINE value
     */
    proto.COMMAND_COMMAND_TYPE = (function() {
        var valuesById = $Object.create(null), values = $Object.create(valuesById);
        values[valuesById[1] = "EVERYONE"] = 1;
        values[valuesById[2] = "SILENT"] = 2;
        values[valuesById[3] = "AI"] = 3;
        values[valuesById[4] = "AI_IMAGINE"] = 4;
        return values;
    })();

    /**
     * MENTION_MENTION_TYPE enum.
     * @name proto.MENTION_MENTION_TYPE
     * @enum {number}
     * @property {number} PROFILE=0 PROFILE value
     */
    proto.MENTION_MENTION_TYPE = (function() {
        var valuesById = $Object.create(null), values = $Object.create(valuesById);
        values[valuesById[0] = "PROFILE"] = 0;
        return values;
    })();

    return proto;
})();

module.exports = $root;
