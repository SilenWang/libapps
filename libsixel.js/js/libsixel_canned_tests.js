// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Sixel unit tests.
 */

/**
 * Helper function to load local data.
 *
 * @param {string} name The name of the local data file to load.
 */
const loadData = function(name) {
  // The fetch API doesn't support file:// on Chrome.
  // Wrap XMLHttpRequest in our own Promise.
  return new Promise((resolve, reject) => {
    const xhr = new window.XMLHttpRequest();

    let uri = `../test_data/${name}`;
    // Node wants a full path.
    if (typeof __dirname == 'string') {
      uri = `file://${__dirname}/${uri}`;
    }
    xhr.open('GET', uri);

    xhr.onreadystatechange = function() {
      if (this.readyState != 4) {
        return;
      }

      if (this.status == 200 || this.status == 0) {
        resolve(this.responseText);
      } else {
        reject();
      }
    };

    xhr.send(null);
  });
};

/**
 * Process the canned test data.
 *
 * @param {Object} name The current test name.
 * @param {string} data The input sixel data to process.
 * @param {string} json The expected sixel output.
 */
const testData = function(name, data, json) {
  const sixel = new Libsixel();
  sixel.parse(data);

  // In case the test fails, this helps with debugging.
  window.sixel = sixel;

  const document = window.document;
  const canvas = document.createElement('canvas');
  canvas.title = name;
  canvas.style.backgroundColor = 'black';
  sixel.outputCanvas(canvas);
  document.body.appendChild(canvas);
  document.body.appendChild(document.createElement('hr'));

  const ret = sixel.outputJson();

  // Small hack for adding new tests.
  if (json.length) {
    const exp = JSON.parse(json);

if (1) {
    for (let x = 0; x < exp.length; ++x) {
      for (let y = 0; y < exp[0].length; ++y) {
        assert.equal(exp[x][y], ret[x][y], `pixel ${x}x${y}`);
      }
    }
} else {
  assert.deepEqual(exp, ret);
}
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
    it(name, () => {
      return loadData(`${name}.six`)
        .then((data) => {
          return loadData(`${name}.json`)
            .then((json) => testData(name, data, json));
        });
    }).timeout(10000);
  });
});
