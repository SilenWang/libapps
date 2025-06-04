// Copyright 2012 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Manages SSH policy configurations, including SSH known hosts and SSH config.
 * Provides methods for creating, serializing, deserializing, and verifying SSH policies.
 * This class is designed to work with plain JavaScript objects and a binary (Protobuf-like) format.
 */

export class SshPolicy {
  /**
   * Creates an instance of SshPolicy.
   * Initializes `sshKnownHosts` and `sshConfig` properties to `null`.
   */
  constructor() {
    /**
     * The content of the SSH known hosts file.
     * @type {string}
     * @public
     */
    this.sshKnownHosts = "";

    /**
     * The content of the SSH config file.
     * @type {string}
     * @public
     */
    this.sshConfig = "";
  }

  /**
   * Sets the SSH known hosts content.
   * @param {string} value - The content of the SSH known hosts file.
   * @returns {SshPolicy} The instance of SshPolicy for chaining.
   */
  setSshKnownHosts(value) {
    this.sshKnownHosts = value;
    return this;
  }

  /**
   * Gets the SSH known hosts content.
   * @returns {string} The content of the SSH known hosts file, or null if not set.
   */
  getSshKnownHosts() {
    return this.sshKnownHosts;
  }

  /**
   * Sets the SSH config content.
   * @param {string} value - The content of the SSH config file.
   * @returns {SshPolicy} The instance of SshPolicy for chaining.
   */
  setSshConfig(value) {
    this.sshConfig = value;
    return this;
  }

  /**
   * Gets the SSH config content.
   * @returns {string} The content of the SSH config file, or null if not set.
   */
  getSshConfig() {
    return this.sshConfig;
  }

  /**
   * Creates an SshPolicy instance from a plain JavaScript object.
   * @static
   * @param {object} [obj] - The object to create the SshPolicy from. Can be undefined or null.
   * @param {string} [obj.sshKnownHosts] - Optional SSH known hosts content.
   * @param {string} [obj.sshConfig] - Optional SSH config content.
   * @returns {SshPolicy} A new SshPolicy instance.
   */
  static create(obj) {
    const policy = new SshPolicy();
    if (obj) {
      if (obj.sshKnownHosts != null) {
        policy.setSshKnownHosts(obj.sshKnownHosts);
      }
      if (obj.sshConfig != null) {
        policy.setSshConfig(obj.sshConfig);
      }
    }
    return policy;
  }

  /**
   * Creates an SshPolicy instance from a JSON-like object.
   * This is an alias for `SshPolicy.create`.
   * @static
   * @param {object} json - The JSON-like object to create the SshPolicy from.
   * @param {string} [json.sshKnownHosts] - Optional SSH known hosts content.
   * @param {string} [json.sshConfig] - Optional SSH config content.
   * @returns {SshPolicy} A new SshPolicy instance.
   */
  static fromObject(json) {
    return SshPolicy.create(json);
  }

  /**
   * Converts the SshPolicy instance to a plain JavaScript object.
   * @returns {{sshKnownHosts: string, sshConfig: string}} A plain object representation of the SshPolicy.
   */
  toObject() {
    return {
      sshKnownHosts: this.sshKnownHosts,
      sshConfig: this.sshConfig,
    };
  }

  /**
   * Serializes the SshPolicy instance to a binary format (Protobuf-like).
   * Assumes `ProtobufWriter` is available and works as described.
   * @returns {Uint8Array} The serialized binary data.
   * @throws {Error} If `ProtobufWriter` is not defined.
   */
  serializeBinary() {
    // Assuming ProtobufWriter is defined elsewhere and available in this scope.
    // If not, this method will throw an error.
    // For example:
    // if (typeof ProtobufWriter === 'undefined') {
    //   throw new Error('ProtobufWriter is not defined. Please ensure it is loaded.');
    // }
    const writer = new ProtobufWriter();

    
    writer.writeString(1, this.sshKnownHosts);

    writer.writeString(2, this.sshConfig);

    return writer.getBytes();
  }

  /**
   * Deserializes binary data (Protobuf-like) into an SshPolicy instance.
   * Assumes `ProtobufReader` is available and works as described.
   * @static
   * @param {Uint8Array} buffer - The binary data to deserialize.
   * @returns {SshPolicy} A new SshPolicy instance populated from the buffer.
   * @throws {Error} If `ProtobufReader` is not defined.
   */
  static deserializeBinary(buffer) {
    // Assuming ProtobufReader is defined elsewhere and available in this scope.
    // For example:
    // if (typeof ProtobufReader === 'undefined') {
    //   throw new Error('ProtobufReader is not defined. Please ensure it is loaded.');
    // }
    const reader = new ProtobufReader(buffer);
    const policy = new SshPolicy();

    while (reader.hasMore()) {
      const {fieldNumber, wireType} = reader.readTag();

      switch (fieldNumber) {
        case 1: // sshKnownHosts
          if (wireType === 2) { // Wire type for string
            policy.sshKnownHosts = reader.readString();
          } else {
            reader.skip(wireType);
          }
          break;

        case 2: // sshConfig
          if (wireType === 2) { // Wire type for string
            policy.sshConfig = reader.readString();
          } else {
            reader.skip(wireType);
          }
          break;

        default:
          reader.skip(wireType);
      }
    }

    return policy;
  }

  /**
   * Verifies the structure and types of an object intended to represent an SshPolicy.
   * @static
   * @param {object} obj - The object to verify.
   * @param {string} [obj.sshKnownHosts] - SSH known hosts content.
   * @param {string} [obj.sshConfig] - SSH config content.
   * @returns {string | null} An error message string if validation fails, otherwise null.
   */
  static verify(obj) {
    if (typeof obj.sshKnownHosts !== 'string') {
      return 'sshKnownHosts must be a string';
    }
    if (typeof obj.sshConfig !== 'string') {
      return 'sshConfig must be a string';
    }
    return null;
  }
}
