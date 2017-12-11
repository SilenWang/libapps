// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

// Hints for eslint.
/* global lib */

/**
 * Kick off the tests.
 */
window.onload = function() {
  lib.init(lib.f.alarm(function() {
    const testManager = new lib.TestManager();
    testManager.log.save = true;

    testManager.onTestRunComplete = (testRun) => {
      const status = document.querySelector('#status');
      const passed = document.querySelector('#passed');
      const failed = document.querySelector('#failed');

      status.innerText = 'Finished.';
      status.className = (testRun.failures.length == 0) ? 'good' : 'bad';

      passed.innerText = `${testRun.passes.length} tests passed.`;

      if (testRun.failures.length != 0) {
        failed.innerText = `ERROR: ${testRun.failures.length} tests failed!`;
        document.title = failed.innerText;
      } else {
        document.title = passed.innerText;
      }

      document.querySelector('#log').innerText = testRun.testManager.log.data;
    };

    testManager.testPreamble = (result, cx) => {
      const testRun = result.testRun;
      cx.window.document.title =
          `[${(testRun.passes.length + testRun.failures.length)}] ` +
          `${result.test.fullName}`;
    };

    const testRun = testManager.createTestRun({window: window});

    // Stop after the first failure to make it easier to debug in the
    // JS console.
    testRun.maxFailures = 1;

    testRun.selectPattern(testRun.ALL_TESTS);
    testRun.run();

    // For debugging.
    window.testManager = testManager;
    window.testRun = testRun;
  }), console.log.bind(console));
};
