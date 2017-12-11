// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Sixel unit tests.
 */

import {Jsixel} from './jsixel.js';

/**
 * Process the canned test data.
 *
 * @param {string} name The current test name.
 * @param {string} data The input sixel data to process.
 * @param {string} json The expected sixel output.
 */
const testData = function(name, data, json) {
  const sixel = new Jsixel();
  sixel.parse(data);

  // In case the test fails, this helps with debugging.
  window.sixel = sixel;

  const document = window.document;
  const canvas = /** @type {!HTMLCanvasElement} */ (
      document.createElement('canvas'));
  canvas.title = name;
  canvas.style.backgroundColor = 'black';
  sixel.outputCanvas(canvas);
  // Append the canvas as we run so it's easier to review.
  document.body.appendChild(canvas);
  document.body.appendChild(document.createElement('hr'));

  const ret = sixel.outputJson();

  // Small hack for adding new tests.
  if (json.length) {
    const exp = JSON.parse(json);
    assert.deepEqual(exp, ret);
  } else {
    console.log(JSON.stringify(ret));
    assert.fail('Reference data missing: see console log for computed data');
  }

  // Mocha likes to detect leaks on us, so clean it up when we pass.
  delete window.sixel;
};

/**
 * Run all the canned tests.
 */
describe('canned tests', () => {
  [
    'biplane5',
    'boticelli',
    'cat2',
    'chess',
    'circle',
    'demo05',
    'erik',
    'gnuplot',
    'leonardo',
    'michael',
    'oriole',
    'oriole2',
    'rose16',
    'screen',
    'sem',
    'snake',
    'space',
    'testhlong',
    'testhshort',
    'time',
    'trontank',
    'wikiimage',
    'zx81',
  ].forEach((name) => {
    it(name, async () => {
      let res = await fetch(`../test_data/${name}.six`);
      const data = await res.text();
      res = await fetch(`../test_data/${name}.json`);
      const json = await res.text();
      testData(name, data, json);
    }).timeout(10000);
  });
});
