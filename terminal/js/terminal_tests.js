// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview chrome://terminal unit tests.
 */

describe('terminal_tests.js', () => {

/**
 * Check tab discarding is cancelled in init.
 */
it('updates-tabs-in-init', function() {
  assert.isTrue(fakes.tabsUpdateCalled);
});

});
