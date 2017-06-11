// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview A dummy backend for the SSH agent from which all other backends
 * derive.
 */

nassh.agent.backends = {};

/**
 * Base class for SSH agent backends compatible with nassh.agent.Agent.
 *
 * @param {!hterm.Terminal} term - Reference to hterm.
 * @constructor
 * @interface
 */
nassh.agent.Backend = function(term) {
};

/**
 * The unique ID of the backend. This is used to reference the backend in the
 * relay options and must not match the regexp /^[a-z]{32}$/.
 *
 * @readonly
 * @const {!string}
 */
nassh.agent.Backend.BACKEND_ID = 'stub';

// Register the backend for use by nassh.agent.Agent.
nassh.agent.registerBackend(nassh.agent.Backend);

/**
 * Called once when the client connects to the agent.
 * The backend should check whether it is fully operational and run
 * initializations that can fail.
 *
 * @returns {!Promise<void>|!Promise<!Error>} A resolving promise if the
 *     backend initialized successfully; a rejecting promise otherwise.
 */
nassh.agent.Backend.prototype.ping = function() {
  return Promise.resolve();
};

/**
 * Called when the client sends an AGENTC_REQUEST_IDENTITIES request.
 * @see https://tools.ietf.org/id/draft-miller-ssh-agent-00.html#rfc.section.4.4
 *
 * @returns {!Promise<!Array<!Identity>>|!Promise<!Error>} A promise
 *     resolving to an array of SSH identities; a rejecting promise with an
 *      error message if the request could not be handled.
 */
nassh.agent.Backend.prototype.requestIdentities = function() {
  return Promise.reject(new Error('requestIdentities: not implemented'));
};

/**
 * Called when the client sends an AGENTC_SIGN_REQUEST request.
 * @see https://tools.ietf.org/id/draft-miller-ssh-agent-00.html#rfc.section.4.5
 *
 * @param {!Uint8Array} keyBlob - The key blob of the key requested to perform
 *     the signature.
 * @param {!Uint8Array} data - The challenge data to be signed.
 * @param {!Uint8Array} flags - A bitfield of signature flags.
 *
 * @returns {!Promise<!Uint8Array>|!Promise<!Error>} A promise resolving to
 *     the computed signature; a rejecting promise with an error message if the
 *     request could not be handled.
 */
nassh.agent.Backend.prototype.signRequest = function(keyBlob, data, flags) {
  return Promise.reject(new Error('signRequest: not implemented'));
};
