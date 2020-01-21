// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview
 */

export class WasiView extends DataView {
  // https://github.com/WebAssembly/WASI/blob/master/phases/snapshot/docs.md#fdstat
  setFdstat(byteOffset, value, littleEndian = false) {
    /*
    typedef struct __wasi_fdstat_t {
      __wasi_filetype_t fs_filetype;         u8
      u8 pad;
      __wasi_fdflags_t fs_flags;             u16
      u32 pad;
      __wasi_rights_t fs_rights_base;        u64
      __wasi_rights_t fs_rights_inheriting;  u64
    } __wasi_fdstat_t;
    */
    this.setUint8(byteOffset, value.filetype, littleEndian);
    this.setUint16(byteOffset + 2, 0, littleEndian);
    this.setBigUint64(byteOffset + 8, value.rights_base, littleEndian);
    this.setBigUint64(byteOffset + 16, value.rights_inheriting, littleEndian);
  }

  // https://github.com/WebAssembly/WASI/blob/master/phases/snapshot/docs.md#filestat
  setFilestat(byteOffset, value, littleEndian = false) {
  }

  getIovec(byteOffset, littleEndian = false) {
    return {
      buf: this.getUint32(byteOffset, littleEndian),
      buf_len: this.getUint32(byteOffset + 4, littleEndian),
      length: 8,
    };
  }
}
