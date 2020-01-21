// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview
 */

import * as Process from './process.js';

export class Base {
  constructor(worker) {
    this.worker = worker;
  }

  newProcess(executable, argv, environ) {
    return new Process.Foreground({executable, argv, environ});
  }

  bind() {
    // Save a ref for console debugging.
    globalThis['wassh_worker_'] = this;
    this.worker.addEventListener('message', this.onMessage.bind(this));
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
        this.postError(e); //`Error while handling ${name}: ${e}`, e);
      }
    } else {
      this.postError(`Unknown message "${name}"`);
    }
  }

  async onMessage_run(executable, argv, environ, sab, handlers) {
    const proc = this.newProcess(executable, argv, environ, sab, handlers);
    await proc.run();
  }
}
