// Copyright 2018 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Various codec test suites.
 */

describe('lib_codec_tests.js', () => {

/**
 * Test code unit array conversions to strings.
 */
it('codeUnitArrayToString', () => {
  // Check typed array handling.
  const u8 = new Uint8Array([97, 115, 100, 102]);
  assert.equal('asdf', lib.codec.codeUnitArrayToString(u8));

  // Check UTF-16 pairs.
  const u16 = new Uint16Array([55358, 57052]);
  assert.equal('\u{1fadc}', lib.codec.codeUnitArrayToString(u16));
});

/**
 * Test string conversions to code unit arrays.
 */
it('stringToCodeUnitArray', () => {
  let ret;

  // Check default Uint16Array handling with single byte values.
  ret = lib.codec.stringToCodeUnitArray('asdf');
  assert.deepStrictEqual(new Uint16Array([97, 115, 100, 102]), ret);
  // Check UTF-16 pairs.
  assert.deepStrictEqual(
      new Uint16Array([55358, 57052]),
      lib.codec.stringToCodeUnitArray('\u{1fadc}'));

  // Check Uint8Array handling.
  ret = lib.codec.stringToCodeUnitUint8Array('asdf');
  assert.deepStrictEqual(new Uint8Array([97, 115, 100, 102]), ret);
  assert.isTrue(ArrayBuffer.isView(ret));
  // UTF-16 pairs will be invalid - this is expected.
  assert.deepStrictEqual(
      new Uint8Array([62, 220]),
      lib.codec.stringToCodeUnitUint8Array('\u{1fadc}'));

});

});
