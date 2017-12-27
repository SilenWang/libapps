// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview A session-local cache for smart card PINs used by the GSC agent
 * backend.
 *
 * Note: The PINs are encrypted at rest using a Web Crypto AES key.
 */

nassh.agent.backends.GSC.Cache = {};
nassh.agent.backends.GSC.Cache.cache = null;
nassh.agent.backends.GSC.Cache.cryptoKey = null;
nassh.agent.backends.GSC.Cache.useCache = null;

/**
 * Initialize the cache and generate a new, non-extractable encryption key.
 *
 * @returns {!Promise.<void>}
 * @private
 */
nassh.agent.backends.GSC.Cache.init_ = async function() {
  nassh.agent.backends.GSC.Cache.cache = {};
  nassh.agent.backends.GSC.Cache.cryptoKey =
      await window.crypto.subtle.generateKey(
          {name: 'AES-CBC', length: 128}, false, ['encrypt', 'decrypt']);
};

/**
 * Clear the cache and delete the reference to the encryption key.
 *
 * @private
 */
nassh.agent.backends.GSC.Cache.clear_ = function() {
  nassh.agent.backends.GSC.Cache.cache = null;
  nassh.agent.backends.GSC.Cache.cryptoKey = null;
  nassh.agent.backends.GSC.Cache.useCache = null;
};

// Clear the cache on screen lock.
chrome.idle.onStateChanged.addListener(function(state) {
  if (state === 'locked') {
    nassh.agent.backends.GSC.Cache.clear_();
  }
});

/**
 * Retrieve the cached PIN for the given pair of reader and key ID.
 *
 * Note: The PIN bytes in the returned Uint8Array should be overwritten after
 * use.
 *
 * Note: In order to ensure consistency, upon successful retrieval the cached
 * PIN is deleted and should be added again to the cache after its validity has
 * been verified.
 *
 * @param {!string} reader The reader for which the PIN should be looked up.
 * @param {!Uint8Array} keyId The ID of the key to be looked up in the cache.
 * @returns {Promise.<?Uint8Array>} The PIN bytes encoded in UTF-8 if the PIN
 *     has been cached; null otherwise.
 */
nassh.agent.backends.GSC.Cache.retrieve = async function(reader, keyId) {
  if (!nassh.agent.backends.GSC.Cache.cache) {
    await nassh.agent.backends.GSC.Cache.init_();
  }
  if (reader in nassh.agent.backends.GSC.Cache.cache) {
    const keyIdStr = new TextDecoder('utf-8').decode(keyId);
    if (keyIdStr in nassh.agent.backends.GSC.Cache.cache[reader]) {
      const {encryptedPin, iv} =
          nassh.agent.backends.GSC.Cache.cache[reader][keyIdStr];
      // Remove cache entry to be added again only if PIN verification succeeds.
      delete nassh.agent.backends.GSC.Cache.cache[reader][keyIdStr];
      return new Uint8Array(await window.crypto.subtle.decrypt(
          {name: 'AES-CBC', iv},
          nassh.agent.backends.GSC.Cache.cryptoKey,
          encryptedPin));
    }
  }
  return null;
};

/**
 * Store the PIN for the given pair of reader and key ID in the cache.
 *
 * @param {!string} reader The reader for which the PIN should be looked up.
 * @param {!Uint8Array} keyId The ID of the key to be looked up in the cache.
 * @param {!Uint8Array} pinBytes
 * @returns {Promise.<void>}
 */
nassh.agent.backends.GSC.Cache.store = async function(reader, keyId, pinBytes) {
  if (!nassh.agent.backends.GSC.Cache.cache) {
    await nassh.agent.backends.GSC.Cache.init_();
  }
  if (!(reader in nassh.agent.backends.GSC.Cache.cache)) {
    nassh.agent.backends.GSC.Cache.cache[reader] = {};
  }
  // AES-CBC requires a new, cryptographically random IV for every operation.
  const iv = window.crypto.getRandomValues(new Uint8Array(16));
  const encryptedPin = await window.crypto.subtle.encrypt(
      {name: 'AES-CBC', iv},
      nassh.agent.backends.GSC.Cache.cryptoKey,
      pinBytes.buffer);
  pinBytes.fill(0);
  const keyIdStr = new TextDecoder('utf-8').decode(keyId);
  nassh.agent.backends.GSC.Cache.cache[reader][keyIdStr] = {encryptedPin, iv};
};
