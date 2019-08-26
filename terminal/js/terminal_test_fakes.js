// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

const fakes = {};
fakes.tabsUpdateCalled = false;

window.chrome = window.chrome || {};

// chrome.tabs.
chrome.tabs = chrome.tabs || {};

/** @param {function(string)} callback */
chrome.tabs.getCurrent = function(callback) {
  setTimeout(callback.bind(null, 'test-tab-id'), 0);
};

/**
 * @param {string} tabId
 * @param {!Object} options
 */
chrome.tabs.update = function(tabId, options) {
  fakes.tabsUpdateCalled = true;
};

// chrome.windows.
chrome.windows = chrome.windows || {};

/** chrome.windows.get. */
chrome.windows.get = function() {};
