// Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Test framework setup when run inside the browser.
 */

// Setup the mocha framework.
mocha.setup('bdd');
mocha.checkLeaks();

// Add a global shortcut to the assert API.
const assert = chai.assert;

// Catch any random errors before the test runner runs.
let earlyError = null;

/**
 * Catch any errors.
 *
 * @param {*} args Whatever arguments are passed in.
 */
window.onerror = function(...args) {
  earlyError = Array.from(args);
};

/* For debugging purposes. */
let hterm;
// This is eval is ugly, but closure-compiler doesn't support import() yet, and
// it's here only for live debugging.  So hide it.
// eslint-disable-next-line no-eval
eval(`import('../js/index.js').then((m) => { hterm = m; });`);

/** Run the test framework once everything is finished. */
window.onload = async function() {
  await lib.init();
  mocha.run();
};

describe('hterm_test.js', () => {

  /** Make sure no general framework errors happened (e.g. syntax errors). */
  it('uncaught framework errors', () => {
    if (earlyError !== null) {
      assert.fail(`uncaught exception detected:\n${earlyError.join('\n')}`);
    }
  });

});
