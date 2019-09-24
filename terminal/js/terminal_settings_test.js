// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Test framework setup when run inside the browser.
 */

// Setup the mocha framework.
// TODO(juwa@google.com): Move preference manager into a module such that it is
// no longer a global variable.
mocha.setup({ui: 'bdd', globals: ['PreferenceManager', 'preferenceManager']});
mocha.checkLeaks();

(() => {
  // Catch any random errors before the test runner runs.
  let earlyError = null;
  /** Catch any errors. */
  window.onerror = function() { earlyError = Array.from(arguments); };

  window.addEventListener('DOMContentLoaded', (event) => {
    // Don't setup preference manager as terminal_settings_main does, instead
    // let it be mocked in the unit tests as required.
    mocha.run();

    if (earlyError !== null) {
      assert.fail(`uncaught exception detected:\n${earlyError.join('\n')}\n`);
    }
  });
})();
