// Copyright 2022 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Tests for stat.
 */

import {Process, SyscallEntry, SyscallHandler, util, WASI} from '../../wasi-js-bindings/index.js';
import * as WasshSyscallHandler from '../js/syscall_handler.js';

describe('stat.js', () => {

/**
 * A handler just to capture output.
 */
class TestSyscallHandler extends WasshSyscallHandler.RemoteReceiverWasiPreview1 {
  constructor(...args) {
    console.log('before super');
    super(...args);
    console.log('after super');
    this.stdout = '';
    this.stderr = '';
    this.td = new TextDecoder();
  }

  /** @override */
  handle_fd_write(fd, buf) {
    switch (fd) {
      case 1:
        this.stdout += this.td.decode(buf, {stream: true});
        return WASI.errno.ESUCCESS;

      case 2:
        this.stderr += this.td.decode(buf, {stream: true});
        return WASI.errno.ESUCCESS;
    }

    return WASI.errno.EINVAL;
  }
}

/**
 * The format the WASM program outputs.
 *
 * @typedef {{
 *   argc: number,
 *   argv: !Array<string>,
 *   mem: !Object,
 * }}
 */
const TestData = {};

/**
 * Helper function to run the wasm module & return output.
 *
 * @param {!ArrayBuffer} prog The program to run.
 * @param {!Array<string>=} argv The program arguments.
 * @return {!Object} The program results.
 */
async function run(prog, argv) {
  const handler = new TestSyscallHandler();
  const sys_handlers = [handler];
  const proc = new Process.Foreground({
    executable: prog,
    argv: argv,
    sys_handlers: sys_handlers,
    sys_entries: [
      new SyscallEntry.WasiPreview1({sys_handlers,
        'trace': true,
      }),
    ],
  });
  const ret = await proc.run();
  assert.equal(handler.stderr, '');
  return {
    returncode: ret,
    stdout: handler.stdout,
    stderr: handler.stderr,
  };
}

/**
 * Load some common state that all tests in here want.
 */
before(async function() {
  /**
   * Fetch & read the body once to speed up the tests.
   *
   * @type {!ArrayBuffer}
   */
  this.prog = await fetch('stat.wasm')
    .then((response) => response.arrayBuffer());
});

/**
 * Call stat.
 */
it('stat', async function() {
  console.log('running program');
  const result = await run(this.prog);
  console.log('program finished');
  console.log('stdout:', result.stdout);
  // TODO: assert.equal something like retcode.
});

});
