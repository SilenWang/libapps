// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview A session-local cache for smart card PINs used by the GSC agent
 * backend.
 */

// GSC stub (testing only).
if (!nassh.agent.backends.GSC) {
  nassh.agent.backends.GSC = function() {};
}

/**
 * A cache for smart card PINs used by the GSC backend.
 *
 * The PINs in the cache are encrypted at rest using a random Web Crypto
 * AES-CBC key.
 *
 * @constructor
 */
nassh.agent.backends.GSC.Cache = function() {
  /**
   * The underlying cache. The name of the card reader is used as the first
   * index, the key ID as the second. The actual cache entries consist of the
   * encrypted PIN and the initialization vector (IV) used for the AES
   * encryption in CBC mode.
   *
   * @member {?Object<!string, !Object<!string, {encryptedPin: !Uint8Array,
   *     iv: !Uint8Array}>>}
   * @private
   */
  this.cache_ = null;

  /**
   * The Web Crypto API AES-CBC CryptoKey that has been used to encrypt the PINs
   * in the cache. The key is randomly generated during initialization or after
   * the cache has been cleared.
   *
   * @member {?CryptoKey}
   * @private
   */
  this.cryptoKey_ = null;

  /**
   * Set to true if caching is enabled; false if caching is disabled and null if
   * the user has not yet made a decision.
   *
   * @member {?boolean}
   * @private
   */
  this.enabled_ = null;

  // Clear the cache on screen lock.
  if (chrome.idle) {
    chrome.idle.onStateChanged.addListener((state) => {
      if (state === 'locked') {
        this.clear_();
      }
    });
  }
};

/**
 * Initialize the cache and generate a new, non-extractable encryption key.
 *
 * @returns {!Promise.<void>}
 * @private
 */
nassh.agent.backends.GSC.Cache.prototype.init_ = async function() {
  this.cache_ = {};
  this.cryptoKey_ = await window.crypto.subtle.generateKey(
      {name: 'AES-CBC', length: 128}, false, ['encrypt', 'decrypt']);
};

/**
 * Clear the cache and delete the reference to the encryption key.
 *
 * @private
 */
nassh.agent.backends.GSC.Cache.prototype.clear_ = function() {
  this.cache_ = null;
  this.cryptoKey_ = null;
  this.enabled_ = null;
};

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
nassh.agent.backends.GSC.Cache.prototype.retrieve = async function(
    reader, keyId) {
  if (!this.cache_) {
    await this.init_();
  }
  if (reader in this.cache_) {
    const keyIdStr = new TextDecoder('utf-8').decode(keyId);
    if (keyIdStr in this.cache_[reader]) {
      const {encryptedPin, iv} = this.cache_[reader][keyIdStr];
      // Remove cache entry to be added again only if PIN verification succeeds.
      delete this.cache_[reader][keyIdStr];
      return new Uint8Array(await window.crypto.subtle.decrypt(
          {name: 'AES-CBC', iv}, this.cryptoKey_, encryptedPin));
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
nassh.agent.backends.GSC.Cache.prototype.store = async function(
    reader, keyId, pinBytes) {
  if (!this.cache_) {
    await this.init_();
  }
  if (!(reader in this.cache_)) {
    this.cache_[reader] = {};
  }
  // AES-CBC requires a new, cryptographically random IV for every operation.
  const iv = window.crypto.getRandomValues(new Uint8Array(16));
  const encryptedPin = await window.crypto.subtle.encrypt(
      {name: 'AES-CBC', iv}, this.cryptoKey_, pinBytes.buffer);
  pinBytes.fill(0);
  const keyIdStr = new TextDecoder('utf-8').decode(keyId);
  this.cache_[reader][keyIdStr] = {encryptedPin, iv};
};

/**
 * Check whether caching is enabled.
 *
 * @returns {?boolean} True if the user enabled caching; false if the user
 *     disabled caching; null if the user has not made a decision yet.
 */
nassh.agent.backends.GSC.Cache.prototype.isEnabled = function() {
  return this.enabled_;
};

/**
 * Enable or disable caching.
 *
 * Note: Caching can only be enabled or disabled once.
 *
 * @param {!boolean} enable
 */
nassh.agent.backends.GSC.Cache.prototype.setEnabled = function(enable) {
  if (this.enabled_ === null) {
    this.enabled_ = enable;
  }
};
