// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview 
 */

import {WasshWasiRuntime} from './wassh_wasi_runtime.js';
import * as BackgroundWorker from './js/worker.js';
import * as Process from './js/process.js';
import * as SyscallHandler from './js/syscall_handler.js';

class Runner extends BackgroundWorker.Base {
  newProcess(executable, argv, environment) {
    const runtime = new WasshWasiRuntime({
      argv: argv,
      environ: environment,
      handlers: [
        new SyscallHandler.DirectWasiUnstable(),
        new SyscallHandler.LocalSenderWasiUnstable(),
      ],
    });

    return new Process.Foreground(runtime, {executable, argv, environment});
  }
}

const runner = new Runner();
runner.bind();
