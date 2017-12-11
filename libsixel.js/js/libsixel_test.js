// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

// Add a global shortcut to the assert API.
const assert = chai.assert;

/**
 * Kick off the tests.
 */
window.onload = function() {
  mocha.checkLeaks();
  mocha.run();
};
