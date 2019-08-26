// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview chrome://terminal unit tests.
 */

describe('terminal_tests.js', () => {

before(function() {
console.log('before');
  window.chrome = window.chrome || {};
  chrome.tabs = chrome.tabs || {};
});

/**
 * Called before each test case in this suite.
 */
beforeEach(function(done) {
console.log('beforeEach');
});

/**
 * Restore any mocked out objects.
 *
 * Called after each test case in this suite.
 */
afterEach(function() {
console.log('afterEach');
});

/**
 */
it('test-init', function() {
console.log('test-init');
  });

});
