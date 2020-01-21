// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview The wassh WASI runtime glue layers.
 */

import * as WASI from './js/wasi.js';
import * as SyscallEntry from './js/syscall_entry.js';
import * as SyscallHandler from './js/syscall_handler.js';

/**
 */
class FdMap extends Map {
  constructor() {
    super([
      [0, '/dev/stdin'],
      [1, '/dev/stdout'],
      [2, '/dev/stderr'],
      // WASI requires the pre-opened paths start at 3.
      [3, '/'],
      [4, '/dev/'],
    ]);
    this.next_ = 50;
  }

  next() {
    return this.next_++;
  }
}

/**
 * The runtime glue between the JS & WASM worlds.
 */
export class WasshWasiRuntime {
  constructor({argv, environ, io} = {argv: [], environ: {}}) {
    this.argv = argv;
    this.environ = environ;
    this.io = io;
    this.instance = null;
    this.wasi_unstable = new SyscallEntry.WasiUnstable({
      handlers: [
        new SyscallHandler.DirectWasiUnstable(),
        new SyscallHandler.DispatchWasiUnstable(),
      ],
      runtime: this,
    });
    this.wassh_experimental = new WasshExperimentalSyscallEntry({runtime: this});
    this.fds = new FdMap();
  }

  debug(...args) {
    this.io.debug(...args);
  }

  setInstance(instance) {
    this.instance = instance;
  }

  /**
   * Return an imports object suitable for a new WASM instance.
   */
  getImports() {
    return Object.assign(this.wasi_unstable.getImports(),
                         this.wassh_experimental.getImports());
  }

  /**
   * Get a u8 view into the WASM memory.
   */
  getMem(base, end) {
    return new Uint8Array(this.instance.exports.memory.buffer).subarray(
        base, end);
  }

  getView(base, length) {
    const dv = new DataView(this.instance.exports.memory.buffer, base, length);
    dv.setUint64 = function(offset, value, endian) {
      // TODO: We require endian==true.
      if (endian) {
        this.setUint32(offset, value, endian);
        this.setUint32(offset + 4, value / 0x100000000, endian);
      } else {
        throw Error('setUint64 does not support big-endian');
      }
    };
    return dv;
  }
}

/**
 * WASSH syscall extensions.
 */
class WasshExperimentalSyscallEntry extends SyscallEntry.Base {
  namespace = 'wassh_experimental';

  sys_sock_create(sock, domain, type) {
    return WASI.errno.ENOSYS;
  }

  sys_sock_connect(sock, domain, addr, port) {
    return WASI.errno.ENOSYS;
  }

  sys_test_func(...args) {
    return WASI.errno.ENOSYS;
  }
}
