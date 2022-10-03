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

/** @interface */
libdot.PreferenceManager = class {
  /**
   * @param {!libdot.Storage} storage
   * @param {string=} prefix
   */
  constructor(storage, prefix = '/') {
    /** @type {!libdot.Storage} */
    this.storage;
  }

  /**
   * Update prefix and reset and reload storage, then notify prefix observers,
   * and all pref observers with new values.
   *
   * @param {string} prefix
   * @param {function()=} callback Optional function to invoke when completed.
   */
  setPrefix(prefix, callback) {}

  /**
   * Read the backing storage for these preferences.
   *
   * You should do this once at initialization time to prime the local cache
   * of preference values.  The preference manager will monitor the backing
   * storage for changes, so you should not need to call this more than once.
   *
   * This function recursively reads storage for all child preference managers
   * as well.
   *
   * This function is asynchronous, if you need to read preference values, you
   * *must* wait for the callback.
   *
   * @param {function()=} callback Optional function to invoke when the read
   *     has completed.
   */
  readStorage(callback = undefined) {}

  /**
   * Define a preference.
   *
   * This registers a name, default value, and onChange handler for a
   * preference.
   *
   * @param {string} name The name of the preference.  This will be prefixed by
   *     the prefix of this PreferenceManager before written to local storage.
   * @param {string|number|boolean|!Object|!Array|null} value The default value
   *     of this preference.  Anything that can be represented in JSON is a
   *     valid default value.
   * @param {function(*, string, !libdot.PreferenceManager)=} onChange A
   *     function to invoke when the preference changes.  It will receive the
   *     new value, the name of the preference, and a reference to the
   *     PreferenceManager as parameters.
   */
  definePreference(name, value, onChange = undefined) {}

  /**
   * Define multiple preferences with a single function call.
   *
   * @param {!Array<*>} defaults An array of 3-element arrays.  Each three
   *     element array should contain the [key, value, onChange] parameters for
   *     a preference.
   */
  definePreferences(defaults) {}

  /**
   * Define an ordered list of child preferences.
   *
   * Child preferences are different from just storing an array of JSON objects
   * in that each child is an instance of a preference manager.  This means you
   * can observe changes to individual child preferences, and get some
   * validation that you're not reading or writing to an undefined child
   * preference value.
   *
   * @param {string} listName A name for the list of children.  This must be
   *     unique in this preference manager.  The listName will become a
   *     preference on this PreferenceManager used to store the ordered list of
   *     child ids.  It is also used in get/add/remove operations to identify
   *     the list of children to operate on.
   * @param {function(!libdot.PreferenceManager, string)} childFactory A
   *     function that will be used to generate instances of these children.
   *     The factory function will receive the parent PreferenceManager object
   *     and a unique id for the new child preferences.
   */
  defineChildren(listName, childFactory) {}

  /**
   * Register a callback to be invoked when PreferenceManager prefix changes.
   *
   * @param {function(string, !libdot.PreferenceManager)} observer The function
   *     to invoke.  It will receive the new prefix, and a reference to the
   *     PreferenceManager as parameters.
   */
  addPrefixObserver(observer) {}

  /**
   * Unregister an observer callback.
   *
   * @param {function(string, !libdot.PreferenceManager)} observer A previously
   *     registered callback.
   */
  removePrefixObserver(observer) {}

  /**
   * Register to observe preference changes.
   *
   * @param {string} name The name of preference you wish to observe..
   * @param {function(*, string, !libdot.PreferenceManager)} observer The
   *     callback.
   */
  addObserver(name, observer) {}

  /**
   * Register to observe preference changes.
   *
   * @param {?function()} global A callback that will happen for every
   *     preference.  Pass null if you don't need one.
   * @param {!Object} map A map of preference specific callbacks.  Pass null if
   *     you don't need any.
   */
  addObservers(global, map) {}

  /**
   * Remove preference observer.
   *
   * @param {string} name The name of preference you wish to stop observing.
   * @param {function(*, string, !libdot.PreferenceManager)} observer The
   *     observer to remove.
   */
  removeObserver(name, observer) {}

  /**
   * Dispatch the change observers for all known preferences.
   *
   * It may be useful to call this after readStorage completes, in order to
   * get application state in sync with user preferences.
   *
   * This can be used if you've changed a preference manager out from under
   * a live object, for example when switching to a different prefix.
   */
  notifyAll() {}

  /**
   * Create a new child PreferenceManager for the given child list.
   *
   * The optional hint parameter is an opaque prefix added to the auto-generated
   * unique id for this child.  Your child factory can parse out the prefix
   * and use it.
   *
   * @param {string} listName The child list to create the new instance from.
   * @param {?string=} prefix Optional prefix to include in the child id.
   * @param {string=} id Optional id to override the generated id.
   * @return {!libdot.PreferenceManager} The new child preference manager.
   */
  createChild(listName, prefix = undefined, id = undefined) {}

  /**
   * Remove a child preferences instance.
   *
   * Removes a child preference manager and clears any preferences stored in it.
   *
   * @param {string} listName The name of the child list containing the child to
   *     remove.
   * @param {string} id The child ID.
   */
  removeChild(listName, id) {}

  /**
   * Return a child PreferenceManager instance for a given id.
   *
   * If the child list or child id is not known this will return the specified
   * default value or throw an exception if no default value is provided.
   *
   * @param {string} listName The child list to look in.
   * @param {string} id The child ID.
   * @param {!libdot.PreferenceManager=} defaultValue The value to return if the
   *     child is not found.
   * @return {!libdot.PreferenceManager} The specified child PreferenceManager.
   */
  getChild(listName, id, defaultValue = undefined) {}

  /**
   * Reset a preference to its default state.
   *
   * This will dispatch the onChange handler if the preference value actually
   * changes.
   *
   * @param {string} name The preference to reset.
   */
  reset(name) {}

  /**
   * Reset all preferences back to their default state.
   */
  resetAll() {}

  /**
   * Return true if two values should be considered not-equal.
   *
   * If both values are the same scalar type and compare equal this function
   * returns false (no difference), otherwise return true.
   *
   * This is used in places where we want to check if a preference has changed.
   * Compare complex values (objects or arrays) using JSON serialization.
   * Objects with more than a single primitive property may not have the same
   * JSON serialization, but for our purposes with default objects, this is OK.
   *
   * @param {*} a A value to compare.
   * @param {*} b A value to compare.
   * @return {boolean} Whether the two are not equal.
   */
  diff(a, b) {}

  /**
   * Change the default value of a preference.
   *
   * This is useful when subclassing preference managers.
   *
   * The function does not alter the current value of the preference, unless
   * it has the old default value.  When that happens, the change observers
   * will be notified.
   *
   * @param {string} name The name of the parameter to change.
   * @param {*} newValue The new default value for the preference.
   */
  changeDefault(name, newValue) {}

  /**
   * Change the default value of multiple preferences.
   *
   * @param {!Object} map A map of name -> value pairs specifying the new
   *     default values.
   */
  changeDefaults(map) {}

  /**
   * Set a preference to a specific value.
   *
   * This will dispatch the onChange handler if the preference value actually
   * changes.
   *
   * @param {string} name The preference to set.
   * @param {*} newValue The value to set.  Anything that can be represented in
   *     JSON is a valid value.
   * @param {function()=} onComplete Callback when the set call completes.
   * @param {boolean=} saveToStorage Whether to commit the change to the backing
   *     storage or only the in-memory record copy.
   * @return {!Promise<void>} Promise which resolves once all observers are
   *     notified.
   */
  set(name, newValue, onComplete = undefined, saveToStorage = true) {}

  /**
   * Get the value of a preference.
   *
   * @param {string} name The preference to get.
   * @return {*} The preference's value.
   */
  get(name) {}

  /**
   * Get the default value of a preference.
   *
   * @param {string} name The preference to get.
   * @return {*} The preference's default value.
   */
  getDefault(name) {}

  /**
   * Get the boolean value of a preference.
   *
   * @param {string} name The preference to get.
   * @return {boolean}
   */
  getBoolean(name) {}

  /**
   * Get the number value of a preference.
   *
   * @param {string} name The preference to get.
   * @return {number}
   */
  getNumber(name) {}

  /**
   * Get the string value of a preference.
   *
   * @param {string} name The preference to get.
   * @return {string}
   */
  getString(name) {}

  /**
   * Return all non-default preferences as a JSON object.
   *
   * This includes any nested preference managers as well.
   *
   * @return {!Object} The JSON preferences.
   */
  exportAsJson() {}

  /**
   * Import a JSON blob of preferences previously generated with exportAsJson.
   *
   * This will create nested preference managers as well.
   *
   * @param {!Object} json The JSON settings to import.
   * @return {!Promise<void>} A promise that resolves once the import completes.
   */
  async importFromJson(json) {}
};
