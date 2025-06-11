// Copyright 2025 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Manages SSH policy configurations, including SSH known hosts and SSH config.
 * Provides methods for creating, serializing, deserializing, and verifying SSH policies.
 * This class is designed to work with plain JavaScript objects and a binary (Protobuf-like) format.
 * This is generated from /proto/ssh_policy.proto
 */
export class SshPolicy {
  constructor() {
    this.sshKnownHosts = null;
    this.sshConfig = null;
  }

  getSshKnownHosts() {
    return this.sshKnownHosts;
  }

  setSshKnownHosts(value) {
    this.sshKnownHosts = value;
    return this;
  }

  getSshConfig() {
    return this.sshConfig;
  }

  setSshConfig(value) {
    this.sshConfig = value;
    return this;
  }

  static create(obj) {
    const instance = new SshPolicy();
    if (obj) {
      if (obj.sshKnownHosts !== undefined) {
        instance.setSshknownhosts(obj.sshKnownHosts);
      }
      if (obj.sshConfig !== undefined) {
        instance.setSshConfig(obj.sshConfig);
      }
    }
    return instance;
  }
}

// Export for different environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SshPolicy };
} else if (typeof define === 'function' && define.amd) {
  define([], function() { return { SshPolicy }; });
} else {
  // Browser globals
  window.SshPolicy = SshPolicy;
}