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
libdot.MessageManager = class {
  /**
   * @param {!Array<string>} languages
   * @param {boolean=} useCrlf
   */
  constructor(languages, useCrlf = false) {
    /** @type {boolean} */
    this.useCrlf;

    /**
     * @private {!Object<string, string>}
     * @const
     */
    this.messages_;
  }

  /**
   * Add message definitions to the message manager.
   *
   * This takes an object of the same format of a Chrome messages.json file.
   *
   * @see https://developer.chrome.com/extensions/i18n-messages
   * @param {!libdot.MessageManager.Messages} defs The message to add to the
   *     database.
   */
  addMessages(defs) {}

  /**
   * Load language message bundles.  Loads in reverse order so that higher
   * priority languages overwrite lower priority.
   *
   * @param {string} pattern A url pattern containing a "$1" where the locale
   *     name should go.
   */
  async findAndLoadMessages(pattern) {}

  /**
   * Load messages from a messages.json file.
   *
   * @param {string} url The URL to load the messages from.
   * @return {!Promise<void>}
   */
  loadMessages(url) {}

  /**
   * Get a message by name, optionally replacing arguments too.
   *
   * @param {string} msgname String containing the name of the message to get.
   * @param {!Array<string>=} args Optional array containing the argument
   *     values.
   * @param {string=} fallback Optional value to return if the msgname is not
   *     found.  Returns the message name by default.
   * @return {string} The formatted translation.
   */
  get(msgname, args, fallback) {}

  /**
   * Process all of the "i18n" html attributes found in a given element.
   *
   * The real work happens in processI18nAttribute.
   *
   * @param {!HTMLDocument|!Element} node The element whose nodes will be
   *     translated.
   */
  processI18nAttributes(node) {}

  /**
   * Process the "i18n" attribute in the specified node.
   *
   * The i18n attribute should contain a JSON object.  The keys are taken to
   * be attribute names, and the values are message names.
   *
   * If the JSON object has a "_" (underscore) key, its value is used as the
   * textContent of the element.
   *
   * Message names can refer to other attributes on the same element with by
   * prefixing with a dollar sign.  For example...
   *
   *   <button id='send-button'
   *           i18n='{"aria-label": "$id", "_": "SEND_BUTTON_LABEL"}'
   *           ></button>
   *
   * The aria-label message name will be computed as "SEND_BUTTON_ARIA_LABEL".
   * Notice that the "id" attribute was appended to the target attribute, and
   * the result converted to UPPER_AND_UNDER style.
   *
   * @param {!Element} node The element to translate.
   */
  processI18nAttribute(node) {}
};

/**
 * @typedef {!Object<string, {
 *     message: string,
 *     description: (string|undefined),
 *     placeholders: ({content: string, example: string}|undefined),
 * }>}
 */
libdot.MessageManager.Messages;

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
