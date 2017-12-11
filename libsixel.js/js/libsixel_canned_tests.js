// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Sixel unit tests.
 */

libsixel.CannedTests = new lib.TestManager.Suite('libsixel.CannedTests');

/**
 * Helper function to add a canned test.
 *
 * Load the data files and then run the test.
 *
 * @param {string} name The name of the test data to load.
 */
libsixel.CannedTests.addTest = function(name) {
  lib.TestManager.Suite.addTest.apply(this, [name, function(result, cx) {
    this.loadData(result, `${name}.six`, (data) =>
        this.loadData(result, `${name}.json`, (json) =>
            this.testData(result, cx, data, json)));

    result.requestTime(5000);
  }]);
};

/**
 * Helper function to load local data.
 *
 * @param {lib.TestManager.Result} result The current test status.
 * @param {string} name The name of the local data file to load.
 * @param {function(string)} callback Function to call with loaded data.
 */
libsixel.CannedTests.prototype.loadData = function(result, name, callback) {
  const xhr = new XMLHttpRequest();

  xhr.open('GET', `../test_data/${name}`);
  xhr.onreadystatechange = function() {
    if (this.readyState != 4)
      return;

    result.assert(this.status == 200 || this.status == 0);
    callback(this.responseText);
  };

  xhr.send(null);
};

/**
 * Process the canned test data.
 *
 * @param {lib.TestManager.Result} result The current test status.
 * @param {Object} cx The current test context.
 * @param {string} data The input sixel data to process.
 * @param {string} json The expected sixel output.
 */
libsixel.CannedTests.prototype.testData = function(result, cx, data, json) {
  const sixel = new libsixel();
  sixel.parse(data);

  // In case the test fails, this helps with debugging.
  cx.window.sixel = sixel;

  const canvas = cx.window.document.createElement('canvas');
  canvas.title = result.test.testName;
  canvas.style.backgroundColor = 'black';
  sixel.outputCanvas(canvas);
  document.body.appendChild(canvas);
  document.body.appendChild(cx.window.document.createElement('hr'));

  const ret = sixel.outputJson();

  // Small hack for adding new tests.
  if (json.length) {
    const exp = JSON.parse(json);

    for (let x = 0; x < exp.length; ++x)
      for (let y = 0; y < exp[0].length; ++y)
        result.assertEQ(exp[x][y], ret[x][y], `pixel ${x}x${y}`);

    result.pass();
  } else {
    console.log(JSON.stringify(ret));
    result.fail();
  }
};

libsixel.CannedTests.addTest('biplane5');
libsixel.CannedTests.addTest('boticelli');
libsixel.CannedTests.addTest('cat2');
libsixel.CannedTests.addTest('chess');
libsixel.CannedTests.addTest('circle');
libsixel.CannedTests.addTest('demo05');
libsixel.CannedTests.addTest('erik');
libsixel.CannedTests.addTest('gnuplot');
libsixel.CannedTests.addTest('leonardo');
libsixel.CannedTests.addTest('michael');
libsixel.CannedTests.addTest('oriole');
libsixel.CannedTests.addTest('oriole2');
libsixel.CannedTests.addTest('rose16');
libsixel.CannedTests.addTest('screen');
libsixel.CannedTests.addTest('sem');
libsixel.CannedTests.addTest('snake');
libsixel.CannedTests.addTest('space');
libsixel.CannedTests.addTest('testhlong');
libsixel.CannedTests.addTest('testhshort');
libsixel.CannedTests.addTest('time');
libsixel.CannedTests.addTest('trontank');
libsixel.CannedTests.addTest('wikiimage');
libsixel.CannedTests.addTest('zx81');
