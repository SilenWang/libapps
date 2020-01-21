// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview The wassh WASI runtime glue layers.
 */

import * as SyscallEntry from './js/syscall_entry.js';
import * as SyscallHandler from './js/syscall_handler.js';
import * as WASI from './js/wasi.js';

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
 * ArrayBuffer,offset combination. On reflection this is rather heavyweight, and
 * we could simply attach a '.offset' property to the SharedArrayBuffers that
 * are passed to the main therad.
 */
class TrackedMemoryRegion {
  constructor(sharedArray, offset) {
    this.sharedArray = sharedArray;
    this.offset = offset;
  }
}

/**
 * The runtime glue between the JS & WASM worlds.
 */
export class WasshWasiRuntime {
  constructor({argv, environ, handlers} = {argv: [], environ: {}}) {
    this.argv = argv;
    this.environ = environ;
    this.instance = null;
    if (!handlers) {
      handlers = [new SyscallHandler.DirectWasiUnstable()];
    }
    this.wasi_unstable = new SyscallEntry.WasiUnstable({
      handlers: handlers,
      runtime: this,
    });
    this.wassh_experimental = new SyscallEntryWasshExperimental({
      runtime: this,
    });
    this.fds = new FdMap();
  }

  debug(...args) {
    console.log(...args);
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
   * Construct a TrackedMemoryRegion from the WASM memory. This type retains its
   * offset, so that it can be written back to the WASM memory after
   * modification.
   *
   * @param {number} base Starting offset in WASM memory to copy from.
   * @param {number} end End offset in WASM memory.
   * @return {TrackedMemoryRegion} A new TrackedMemoryRegion.
   */
  getSharedMem(base, end) {
    const shared = new SharedArrayBuffer(end - base);
    const uint8 = new Uint8Array(shared);
    const original = this.getMem(base, end);
    uint8.set(original);
    return new TrackedMemoryRegion(uint8, base);
  }

  /**
   * Get a u8 view into the WASM memory.
   *
   * @param {number} base Starting offset in WASM memory to copy from.
   * @param {number} end End offset in WASM memory.
   * @return {Uint8Array}
   */
  getMem(base, end) {
    return new Uint8Array(this.instance.exports.memory.buffer)
        .subarray(base, end);
  }

  getView(base, length) {
    return new DataView(this.instance.exports.memory.buffer, base, length);
  }
}

/**
 * WASSH syscall extensions.
 */
class SyscallEntryWasshExperimental extends SyscallEntry.Base {
  constructor(runtime) {
    super(runtime);
    this.namespace = 'wassh_experimental';
  }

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
