// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview The wassh WASI runtime glue layers.
 */

import * as SyscallEntry from './js/syscall_entry.js';
import * as SyscallHandler from './js/syscall_handler.js';
import * as WASI from './js/wasi.js';

export class WasshWasiWorker {
  async run(prog_path, syscall_lock) {
    this.runtime = new WasshWasiRuntime({
      argv: [prog_path],
      environ: {
        'HOME': '/',
        'USER': 'wassh',
        'TERM': 'xterm',
      },
      io: {
        write: this.write,
        debug: (str) => console.log(str),
      },
      syscall: {
        lock_sab: syscall_lock,
      }
    });

    // TODO(ajws@): investigate if we can back the memory supplied to the WASM
    // runtime with a SharedArrayBuffer
    const imports = this.runtime.getImports();

    this.runtime.io.write(`> Loading ${prog_path}\n`);
    let instance;
    try {
      const result =
          await WebAssembly.instantiateStreaming(fetch(prog_path), imports);
      this.instance = result.instance;
      this.runtime.setInstance(this.instance);
    } catch (e) {
      this.runtime.io.write(`> Loading failure: ${e}\n`);
      return;
    }
    try {
      this.runtime.io.write(`> Running ${prog_path}\n`);
      this.instance.exports._start();
      // If we get here, the program returned 0 from main.
      // If it returned non-zero, or called exit() with any value (0 or
      // nonzero), then proc_exit will be used instead.
      this.runtime.io.write('\n> exited normally');
    } catch (e) {
      this.runtime.io.write(`\n> Runtime failure: ${e}\n${e.stack}`);
    }
  }

  // Post back to the main therad to update the UI.
  write(str) {
    self.postMessage({type: 'console_event', message: str});
  }
}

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
  constructor({argv, environ, handlers, io} = {argv: [], environ: {}}) {
    this.argv = argv;
    this.environ = environ;
    this.io = io;
    this.instance = null;
    if (!handlers) {
      handlers = [new SyscallHandler.DirectWasiUnstable()];
    }
    this.wasi_unstable = new SyscallEntry.WasiUnstable({
      handlers: handlers,
      runtime: this,
    });
    this.wassh_experimental = new SyscallEntryWasshExperimental({runtime: this});
    this.fds = new FdMap();

    // This Lock operates on the shared memory allocated in the SyscallHandler
    // on the main thread.
    //this.lock_sab = options.syscall.lock_sab;
    //this.syscall_lock = new SyscallLock(this.lock_sab);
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

class SyscallHandlerWasiUnstable {
  handle_random_get(bytes) {
    // The crypto calls cannot operate on shared memory, so additional copy to a
    // non-shared type required. Other types of syscall will be able to operate
    // directly on the memory supplied.
    const temp = bytes.slice(0);
    crypto.getRandomValues(temp);
    bytes.set(temp);

    return WASI.errno.ESUCCESS;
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
