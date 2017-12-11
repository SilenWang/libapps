// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

// Hints for eslint.
/* global lib Libsixel */

/**
 * @fileoverview Sixel unit tests.
 */

Libsixel.CannedTests = new lib.TestManager.Suite('Libsixel.CannedTests');

/**
 * Helper function to add a canned test.
 *
 * Load the data files and then run the test.
 *
 * @param {string} name The name of the test data to load.
 */
Libsixel.CannedTests.addTest = function(name) {
  /* eslint no-invalid-this: "off" */
  lib.TestManager.Suite.addTest.apply(this, [name, function(result, cx) {
    this.loadData(result, `${name}.six`, (data) => {
      this.loadData(result, `${name}.json`, (json) => {
        this.testData(result, cx, data, json);
      });
    });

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
Libsixel.CannedTests.prototype.loadData = function(result, name, callback) {
  const xhr = new XMLHttpRequest();

  xhr.open('GET', `../test_data/${name}`);
  xhr.onreadystatechange = function() {
    if (this.readyState != 4) {
      return;
    }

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
Libsixel.CannedTests.prototype.testData = function(result, cx, data, json) {
  const sixel = new Libsixel();
  sixel.parse(data);

  // In case the test fails, this helps with debugging.
  cx.window.sixel = sixel;

  const document = cx.window.document;
  const canvas = document.createElement('canvas');
  canvas.title = result.test.testName;
  canvas.style.backgroundColor = 'black';
  sixel.outputCanvas(canvas);
  document.body.appendChild(canvas);
  document.body.appendChild(document.createElement('hr'));

  const ret = sixel.outputJson();

  // Small hack for adding new tests.
  if (json.length) {
    const exp = JSON.parse(json);

    for (let x = 0; x < exp.length; ++x) {
      for (let y = 0; y < exp[0].length; ++y) {
        result.assertEQ(exp[x][y], ret[x][y], `pixel ${x}x${y}`);
      }
    }

    result.pass();
  } else {
    console.log(JSON.stringify(ret));
    result.fail();
  }
};

Libsixel.CannedTests.addTest('biplane5');
Libsixel.CannedTests.addTest('boticelli');
Libsixel.CannedTests.addTest('cat2');
Libsixel.CannedTests.addTest('chess');
Libsixel.CannedTests.addTest('circle');
Libsixel.CannedTests.addTest('demo05');
Libsixel.CannedTests.addTest('erik');
Libsixel.CannedTests.addTest('gnuplot');
Libsixel.CannedTests.addTest('leonardo');
Libsixel.CannedTests.addTest('michael');
Libsixel.CannedTests.addTest('oriole');
Libsixel.CannedTests.addTest('oriole2');
Libsixel.CannedTests.addTest('rose16');
Libsixel.CannedTests.addTest('screen');
Libsixel.CannedTests.addTest('sem');
Libsixel.CannedTests.addTest('snake');
Libsixel.CannedTests.addTest('space');
Libsixel.CannedTests.addTest('testhlong');
Libsixel.CannedTests.addTest('testhshort');
Libsixel.CannedTests.addTest('time');
Libsixel.CannedTests.addTest('trontank');
Libsixel.CannedTests.addTest('wikiimage');
Libsixel.CannedTests.addTest('zx81');
