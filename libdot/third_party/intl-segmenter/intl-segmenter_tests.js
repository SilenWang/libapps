// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Internationalization functions test suite.
 */

lib.intl = {};

lib.intl.Tests = new lib.TestManager.Suite('Intl.Segmenter.Tests');

/**
 * Check handling of ascii characters.
 */
lib.intl.Tests.addTest('segmenter-ascii', function(result, cx) {
  const segmenter = new Intl.Segmenter('en');
  const it = segmenter.segment('asdf');
  let ret = it.next();
  result.assertEQ(false, ret.done);
  result.assertEQ('a', ret.value.segment);
  ret = it.next();
  result.assertEQ(false, ret.done);
  result.assertEQ('s', ret.value.segment);
  ret = it.next();
  result.assertEQ(false, ret.done);
  result.assertEQ('d', ret.value.segment);
  ret = it.next();
  result.assertEQ(false, ret.done);
  result.assertEQ('f', ret.value.segment);
  ret = it.next();
  result.assertEQ(true, ret.done);
  result.assertEQ(undefined, ret.value);

  result.pass();
});

/**
 * Check handling of narrow non-ascii characters.
 */
lib.intl.Tests.addTest('segmenter-narrow', function(result, cx) {
  const segmenter = new Intl.Segmenter('en');
  const it = segmenter.segment('\u{a0}d\u{1ffe}');
  let ret = it.next();
  result.assertEQ('\u{a0}', ret.value.segment);
  ret = it.next();
  result.assertEQ('d', ret.value.segment);
  ret = it.next();
  result.assertEQ('\u{1ffe}', ret.value.segment);
  ret = it.next();
  result.assertEQ(undefined, ret.value);

  result.pass();
});

/**
 * Check handling of combining characters.
 */
lib.intl.Tests.addTest('segmenter-combining', function(result, cx) {
  const segmenter = new Intl.Segmenter('en');
  const it = segmenter.segment('\u{30a}\u{30a}A\u{30a}b');
  let ret = it.next();
  result.assertEQ('\u{30a}\u{30a}', ret.value.segment);
  ret = it.next();
  result.assertEQ('A\u{30a}', ret.value.segment);
  ret = it.next();
  result.assertEQ('b', ret.value.segment);
  ret = it.next();
  result.assertEQ(undefined, ret.value);

  result.pass();
});

/**
 * Check handling of control characters.
 */
lib.intl.Tests.addTest('segmenter-control', function(result, cx) {
  const segmenter = new Intl.Segmenter('en');
  const it = segmenter.segment('\u{1}\u{2}\u{4}a\u{5}b');
  let ret = it.next();
  result.assertEQ('\u{1}', ret.value.segment);
  ret = it.next();
  result.assertEQ('\u{2}', ret.value.segment);
  ret = it.next();
  result.assertEQ('\u{4}', ret.value.segment);
  ret = it.next();
  result.assertEQ('a', ret.value.segment);
  ret = it.next();
  result.assertEQ('\u{5}', ret.value.segment);
  ret = it.next();
  result.assertEQ('b', ret.value.segment);
  ret = it.next();
  result.assertEQ(undefined, ret.value);

  result.pass();
});
