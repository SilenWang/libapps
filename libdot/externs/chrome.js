// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Externs definitions for chrome extensions APIs.
 * @externs
 */

const chrome = {};

/** @constructor */
function StorageArea() {}

StorageArea.prototype.clear = function() {};

/**
 * @param {(string|!Array<string>)} keys
 * @param {function(!Object)=) opt_callback
 */
StorageArea.prototype.get = function(keys, opt_callback) {};

/**
 * @param {(string|!Array<string>)} keys
 * @param {function()=} opt_callback
 */
StorageArea.prototype.remove = function(keys, opt_callback) {};

/**
 * @param {!Object<string>} items
 * @param {function()=} opt_callback
 */
StorageArea.prototype.set = function(items, opt_callback) {};

/** @const */
chrome.storage = {};


/** @type {!StorageArea} */
chrome.storage.sync;


/** @type {!StorageArea} */
chrome.storage.local;


/** @type {!StorageArea} */
chrome.storage.managed;


/** @type {!StorageChangeEvent} */
chrome.storage.onChanged;

/** @const */
chrome.tabs = {};

/** @param {function({id:string})} callback */
chrome.tabs.getCurrent = function(callback) {};

/**
 * @param {string} id
 * @param {{autoDiscardable: boolean}} opts
 */
chrome.tabs.update = function(id, opts) {};
