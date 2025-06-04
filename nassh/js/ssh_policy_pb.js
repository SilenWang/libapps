// Copyright 2012 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Manages SSH policy configurations, including SSH known hosts and SSH config.
 * Provides methods for creating, serializing, deserializing, and verifying SSH policies.
 * This class is designed to work with plain JavaScript objects and a binary (Protobuf-like) format.
 * This is generated from /proto/ssh_policy.proto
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
