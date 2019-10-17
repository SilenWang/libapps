// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports a constrained api for managing preferences.
 */
let preferenceManager = null;
let optionsProvider = null;

/**
 * Get the value of a preference.
 *
 * @param {string} name The preference to get.
 * @return {boolean|number|string} The preference's value.
 */
const getPreferenceValue = (name) => {
  lib.assert(preferenceManager !== null);
  return preferenceManager.get(name);
};

/**
 * Set a preference to a specific value.
 *
 * @param {string} name The preference to set.
 * @param {boolean|number|string} value The value to set.
 */
const setPreferenceValue = (name, value) => {
  lib.assert(preferenceManager !== null);
  preferenceManager.set(name, value);
};

/**
 * Get the allowed values of a preference or null if its unconstrained.
 *
 * @param {string} name The preference to get.
 * @return {!Array<string>} The allowed values.
 */
const getPreferenceOptions = (name) => {
  lib.assert(optionsProvider !== null);
  const options = optionsProvider(name);
  lib.assert(options !== null);
  return options;
};

/**
 * Register to observe preference changes.
 *
 * @param {string} name The name of preference you wish to observe..
 * @param {function((boolean|number|string))} observer The callback.
 */
const addPreferenceObserver = (name, observer) => {
  lib.assert(preferenceManager !== null);
  preferenceManager.addObserver(name, observer);
};

/**
 * Remove preference observer.
 *
 * @param {string} name The name of preference you wish to stop observing.
 * @param {function((boolean|number|string))} observer The observer to remove.
 */
const removePreferenceObserver = (name, observer) => {
  lib.assert(preferenceManager !== null);
  preferenceManager.removeObserver(name, observer);
};

/**
 * Set preference manager.
 *
 * @param {!lib.PreferenceManager} instance The preference manager.
 */
const setPreferenceManager = (instance) => {
  preferenceManager = instance;
};

/**
 * Set options provider.
 *
 * @param {function(string):?Array<string>} instance The provider.
 */
const setPreferenceOptionsProvider = (instance) => {
  optionsProvider = instance;
};

export {
  getPreferenceValue,
  setPreferenceValue,
  getPreferenceOptions,
  addPreferenceObserver,
  removePreferenceObserver,
  setPreferenceManager,
  setPreferenceOptionsProvider,
};
