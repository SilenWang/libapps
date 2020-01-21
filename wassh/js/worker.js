// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview 
 */

import * as Process from './process.js';

export class Base {
  constructor() {
  }

  newProcess(executable, argv, environment) {
    return new Process.Foreground({}, {executable, argv, environment});
  }

  bind() {
    // Save a ref for console debugging.
    globalThis['runner_'] = this;
    addEventListener('message', this.onMessage.bind(this));
  }

  postError(...args) {
    console.debug('worker>>> error', args);
    postMessage({name: 'error', argv: args});
  }

  postMessage(name, ...args) {
    console.debug(`worker>>> postMessage ${name}`, args);
    this.worker.postMessage({name, argv: args});
  }

  /**
   * @param {MessageEvent} e The message sent to us.
   */
  async onMessage(e) {
    console.debug('>>>worker onMessage', e.data);

    const data = e.data;
    const {name, argv} = data;

    const method = `onMessage_${name}`;
    if (method in this) {
      try {
        await this[method].apply(this, argv);
      } catch (e) {
        this.postError(`Error while handling ${name}: ${e}`);
      }
    } else {
      this.postError(`Unknown message "${name}"`);
    }
  }

  async onMessage_run(executable, argv, environment) {
    const proc = this.newProcess(executable, argv, environment);
    await proc.run();
    // Receive the program path and the shared buffer for the lock from the main thread.
  /*
    switch (type) {
      let prog_path = e.data.prog_path;
      let syscall_retcode_sab = e.data.retcode_sab;
      let syscall_lock_sab = e.data.lock_sab;
      w.run(prog_path, syscall_lock_sab);
    }
  */
  }
}
