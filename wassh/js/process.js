// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview 
 */

import {Program} from './program.js';
import {SyscallLock} from './syscall_lock.js';
import * as WASI from './wasi.js';

export class Foreground {
  constructor(runtime, {executable, argv, environ} = {}) {
    this.runtime = runtime;
    this.executable = executable;
    this.argv = argv;
    this.environ = environ;
  }

  async run() {
    const program = new Program(this.executable);
    const instance = await program.instantiate(this.runtime.getImports());
    this.runtime.setInstance(instance);
    return program.run();
  }
}

export class Background {
  constructor(workerUri, {executable, argv, environ, handler} = {}) {
    this.workerUri = workerUri;
    this.worker = null;
    this.executable = executable;
    this.argv = argv;
    this.environ = environ;
    this.handler = handler;
    this.sab = new SharedArrayBuffer(8);
    this.lock = new SyscallLock(this.sab);
  }

  onMessageError(e) {
    console.error('>>>main onMessageError', e);
  }

  onError(e) {
    console.error('terminating process due to runtime error:', e);
    this.terminate();
  }

  postMessage(name, ...args) {
    console.debug(`main>>> postMessage ${name}`, args);
    this.worker.postMessage({name, argv: args});
  }

  onMessage(e) {
    console.debug('>>>main onMessage', e.data);

    const data = e.data;
    const {name, argv} = data;

    const method = `onMessage_${name}`;
    if (method in this) {
      try {
        this[method].apply(this, argv);
      } catch (e) {
        this.onError(`Error while handling ${name}: ${e}`);
      }
    } else {
      this.onError(`Unknown message "${name}"`);
    }
  }

  onMessage_error(msg) {
    console.error('terminating process due to worker error:', msg);
    this.terminate();
  }

  onMessage_syscall(syscall, ...args) {
    const method = `handle_${syscall}`;
    let ret = WASI.errno.ENOSYS;
    if (method in this.handler) {
      ret = this.handler[method].apply(this.handler, args);
    }
    this.lock.setRetcode(ret);
    this.lock.unlock();
  }

  terminate() {
    this.worker.terminate();
  }

  async run() {
    const w = new Worker(this.workerUri, {type: 'module'});
    this.worker = w;
    w.addEventListener('message', this.onMessage.bind(this));
    w.addEventListener('messageerror', this.onMessageError.bind(this));
//    w.addEventListener('error', this.onError.bind(this));
    this.postMessage('run', this.executable, this.argv, this.environ, this.sab, this.handler.getHandlers_());
  }
}
