/*eslint-disable block-scoped-var, id-length, no-control-regex, no-magic-numbers, no-prototype-builtins, no-redeclare, no-shadow, no-var, sort-vars*/
(function(global, factory) { /* global define, require, module */

    /* AMD */ if (typeof define === 'function' && define.amd)
        define(["protobufjs/minimal"], factory);

    /* CommonJS */ else if (typeof require === 'function' && typeof module === 'object' && module && module.exports)
        module.exports = factory(require("protobufjs/minimal"));

})(this, function($protobuf) {
    "use strict";

    // Common aliases
    var $Reader = $protobuf.Reader, $Writer = $protobuf.Writer, $util = $protobuf.util;
    
    // Exported root namespace
    var $root = $protobuf.roots["default"] || ($protobuf.roots["default"] = {});
    
    $root.SshPolicy = (function() {
    
        /**
         * Properties of a SshPolicy.
         * @exports ISshPolicy
         * @interface ISshPolicy
         * @property {string|null} [sshKnownHosts] SshPolicy sshKnownHosts
         * @property {string|null} [sshConfig] SshPolicy sshConfig
         */
    
        /**
         * Constructs a new SshPolicy.
         * @exports SshPolicy
         * @classdesc Represents a SshPolicy.
         * @implements ISshPolicy
         * @constructor
         * @param {ISshPolicy=} [properties] Properties to set
         */
        function SshPolicy(properties) {
            if (properties)
                for (var keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }
    
        /**
         * SshPolicy sshKnownHosts.
         * @member {string} sshKnownHosts
         * @memberof SshPolicy
         * @instance
         */
        SshPolicy.prototype.sshKnownHosts = "";
    
        /**
         * SshPolicy sshConfig.
         * @member {string} sshConfig
         * @memberof SshPolicy
         * @instance
         */
        SshPolicy.prototype.sshConfig = "";
    
        /**
         * Creates a new SshPolicy instance using the specified properties.
         * @function create
         * @memberof SshPolicy
         * @static
         * @param {ISshPolicy=} [properties] Properties to set
         * @returns {SshPolicy} SshPolicy instance
         */
        SshPolicy.create = function create(properties) {
            return new SshPolicy(properties);
        };
    
        /**
         * Encodes the specified SshPolicy message. Does not implicitly {@link SshPolicy.verify|verify} messages.
         * @function encode
         * @memberof SshPolicy
         * @static
         * @param {ISshPolicy} message SshPolicy message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        SshPolicy.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.sshKnownHosts != null && Object.hasOwnProperty.call(message, "sshKnownHosts"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.sshKnownHosts);
            if (message.sshConfig != null && Object.hasOwnProperty.call(message, "sshConfig"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.sshConfig);
            return writer;
        };
    
        /**
         * Encodes the specified SshPolicy message, length delimited. Does not implicitly {@link SshPolicy.verify|verify} messages.
         * @function encodeDelimited
         * @memberof SshPolicy
         * @static
         * @param {ISshPolicy} message SshPolicy message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        SshPolicy.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };
    
        /**
         * Decodes a SshPolicy message from the specified reader or buffer.
         * @function decode
         * @memberof SshPolicy
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {SshPolicy} SshPolicy
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        SshPolicy.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            var end = length === undefined ? reader.len : reader.pos + length, message = new $root.SshPolicy();
            while (reader.pos < end) {
                var tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.sshKnownHosts = reader.string();
                        break;
                    }
                case 2: {
                        message.sshConfig = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };
    
        /**
         * Decodes a SshPolicy message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof SshPolicy
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {SshPolicy} SshPolicy
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        SshPolicy.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };
    
        /**
         * Verifies a SshPolicy message.
         * @function verify
         * @memberof SshPolicy
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        SshPolicy.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.sshKnownHosts != null && message.hasOwnProperty("sshKnownHosts"))
                if (!$util.isString(message.sshKnownHosts))
                    return "sshKnownHosts: string expected";
            if (message.sshConfig != null && message.hasOwnProperty("sshConfig"))
                if (!$util.isString(message.sshConfig))
                    return "sshConfig: string expected";
            return null;
        };
    
        /**
         * Creates a SshPolicy message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof SshPolicy
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {SshPolicy} SshPolicy
         */
        SshPolicy.fromObject = function fromObject(object) {
            if (object instanceof $root.SshPolicy)
                return object;
            var message = new $root.SshPolicy();
            if (object.sshKnownHosts != null)
                message.sshKnownHosts = String(object.sshKnownHosts);
            if (object.sshConfig != null)
                message.sshConfig = String(object.sshConfig);
            return message;
        };
    
        /**
         * Creates a plain object from a SshPolicy message. Also converts values to other types if specified.
         * @function toObject
         * @memberof SshPolicy
         * @static
         * @param {SshPolicy} message SshPolicy
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        SshPolicy.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            var object = {};
            if (options.defaults) {
                object.sshKnownHosts = "";
                object.sshConfig = "";
            }
            if (message.sshKnownHosts != null && message.hasOwnProperty("sshKnownHosts"))
                object.sshKnownHosts = message.sshKnownHosts;
            if (message.sshConfig != null && message.hasOwnProperty("sshConfig"))
                object.sshConfig = message.sshConfig;
            return object;
        };
    
        /**
         * Converts this SshPolicy to JSON.
         * @function toJSON
         * @memberof SshPolicy
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        SshPolicy.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };
    
        /**
         * Gets the default type url for SshPolicy
         * @function getTypeUrl
         * @memberof SshPolicy
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        SshPolicy.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/SshPolicy";
        };
    
        return SshPolicy;
    })();

    return $root;
});
