// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

import {WasshWasiRuntime} from './wassh_wasi_runtime.js';
import * as Process from './js/process.js';

export class RemoteReceiverWasiUnstable {
  handle_random_get(bytes) {
    crypto.getRandomValues(bytes);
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

/*
  const runtime = new WasshWasiRuntime({
    argv: argv,
    environ: environ,
    io: {
      write: (str) => term.innerText += str,
      debug: (str) => console.log(str),
    },
  });
*/
//{imports: runtime.getImports()});

//  const proc = new Process.Foreground( runtime,
  const proc = new Process.Background(    './wassh_worker.js',
  {
    executable: prog,
    argv: argv,
    environment: environ,
    handler: new RemoteReceiverWasiUnstable(),
  });
  await proc.run();
  return;

  write(`> Loading ${prog}\n`);
  let instance;
  try {
    const result = await WebAssembly.instantiateStreaming(
        fetch(prog), runtime.getImports(),
    );
    instance = result.instance;
    runtime.setInstance(instance);
  } catch (e) {
    write(`> Loading failure: ${e}\n`);
    return;
  }
  try {
    write(`> Running ${prog}\n`);
    instance.exports._start();
    // If we get here, the program returned 0 from main.
    // If it returned non-zero, or called exit() with any value (0 or nonzero),
    // then proc_exit will be used instead.
    write('\n> exited normally');
  } catch (e) {
    write(`\n> Runtime failure: ${e}\n${e.stack}`);
  }
};
