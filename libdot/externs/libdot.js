// Copyright 2022 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Externs definitions for libdot.
 *
 * @externs
 */

var libdot = {};

/** @interface */
libdot.Storage = class {
  /**
   * Register a function to observe storage changes.
   *
   * @param {function(!Object<string, !StorageChange>)} callback The function to
   *     invoke when the storage changes.
   */
  addObserver(callback) {}

  /**
   * Unregister a change observer.
   *
   * @param {function(!Object<string, !StorageChange>)} callback A previously
   *     registered callback.
   */
  removeObserver(callback) {}

  /**
   * Delete everything in this storage.
   */
  async clear() {}

  /**
   * Return the current value of a storage item.
   *
   * @param {string} key The key to look up.
   * @return {!Promise<*>} A promise resolving to the requested item.
   */
  async getItem(key) {}

  /**
   * Fetch the values of multiple storage items.
   *
   * @param {?Array<string>} keys The keys to look up.  Pass null for all keys.
   * @return {!Promise<!Object<string, *>>} A promise resolving to the requested
   *     items.
   */
  async getItems(keys) {}

  /**
   * Set a value in storage.
   *
   * You don't have to wait for the set to complete in order to read the value
   * since the local cache is updated synchronously.
   *
   * @param {string} key The key for the value to be stored.
   * @param {*} value The value to be stored.  Anything that can be serialized
   *     with JSON is acceptable.
   */
  async setItem(key, value) {}

  /**
   * Set multiple values in storage.
   *
   * You don't have to wait for the set to complete in order to read the value
   * since the local cache is updated synchronously.
   *
   * @param {!Object} obj A map of key/values to set in storage.
   */
  async setItems(obj) {}

  /**
   * Remove an item from storage.
   *
   * @param {string} key The key to be removed.
   */
  async removeItem(key) {}

  /**
   * Remove multiple items from storage.
   *
   * @param {!Array<string>} keys The keys to be removed.
   */
  async removeItems(keys) {}
};
