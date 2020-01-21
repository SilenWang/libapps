// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

import {WasshWasiRuntime} from './wassh_wasi_runtime.js';
import * as Process from './js/process.js';
import * as SyscallHandler from './js/syscall_handler.js';
import * as WASI from './js/wasi.js';

export class DirectWasiUnstable extends SyscallHandler.DirectWasiUnstable {
  constructor(...args) {
    super(...args);
    this.term = document.getElementById('terminal');
    this.td = new TextDecoder();
  }

  handle_fd_write(fd, buf) {
    this.term.innerText += this.td.decode(buf, {stream: true});
    return WASI.errno.ESUCCESS;
  }
}

export class RemoteReceiverWasiUnstable extends SyscallHandler.Base {
  constructor(...args) {
    super(...args);
    this.term = document.getElementById('terminal');
    this.td = new TextDecoder();
  }

  handle_fd_write(fd, buf) {
    this.term.innerText += this.td.decode(buf, {stream: true});
    return WASI.errno.ESUCCESS;
  }

  handle_random_get(sab) {
    // The crypto calls cannot operate on shared memory, so an additional copy
    // to a non-shared type is required. Other types of syscall will be able to
    // operate directly on the memory supplied.
    // https://github.com/w3c/webcrypto/issues/213
    const bytes = new Uint8Array(sab);
    const temp = new Uint8Array(bytes.length);
    crypto.getRandomValues(temp);
    bytes.set(temp);
    return WASI.errno.ESUCCESS;
  }
}

window.onload = async function() {
  const term = document.getElementById('terminal');

  const prog = './test.wasm';
//  const prog = '../ssh_client/output/plugin/wasm/ssh-keygen.wasm';
//  const prog = '../ssh_client/output/plugin/wasm/ssh.wasm';
  const argv = [
    prog, '--help',
//    prog, '-t', 'ed25519', '-f', './id_ed25519', '-N', '',
  ];
  const environ = {
    'HOME': '/',
    'USER': 'wassh',
    'TERM': 'xterm',
  };

  const settings = {
    executable: prog,
    argv: argv,
    environ: environ,
  };

  term.innerText += `> Loading ${prog}\n`;
  let proc;
  if (0) {
    settings.handlers = [
      new DirectWasiUnstable(),
    ];
    const runtime = new WasshWasiRuntime(settings);
    proc = new Process.Foreground(runtime, settings);
  } else {
    settings.handler = new RemoteReceiverWasiUnstable();
    proc = new Process.Background('./wassh_worker.js', settings);
  }
  term.innerText += `> Running ${prog}\n`;
  const ret = await proc.run();
  //term.innerText += `\n> finished: ret = ${ret}`;
};
