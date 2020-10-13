// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Tests for the WasiView API.
 */

import {WasiView} from '../js/dataview.js';

describe('dataview.js', () => {

/**
 * Verify reading dirent works.
 */
it('getDirent', () => {
  const u8 = new Uint8Array(WasiView.dirent_t.struct_size);
  u8.set(Array.from(u8.keys()));
  const view = new WasiView(u8.buffer);
  const dirent = view.getDirent(0, true);
  assert.deepStrictEqual(dirent, {
    d_next: 0x0706050403020100n,
    d_ino: 0x0f0e0d0c0b0a0908n,
    d_namlen: 0x13121110,
    d_type: 0x14,
    struct_size: u8.length,
  });
});

/**
 * Verify writing dirent works.
 */
it('setDirent', () => {
  const u8 = new Uint8Array(WasiView.dirent_t.struct_size);
  u8.fill(0xee);
  const view = new WasiView(u8.buffer);
  view.setDirent(0, {
    d_next: 0x0706050403020100n,
    d_ino: 0x0f0e0d0c0b0a0908n,
    d_namlen: 0x13121110,
    d_type: /** @type {!WASI_t.filetype} */ (0x14),
  }, true);
  assert.deepStrictEqual(u8, new Uint8Array([
    0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07,
    0x08, 0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0x0e, 0x0f,
    0x10, 0x11, 0x12, 0x13,
    0x14,
    0xee, 0xee, 0xee,
  ]));
});

});
