// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview
 */

import * as WASI from './wasi.js';
import {SyscallLock} from './syscall_lock.js';

/**
 */
export class Base {
  getHandlers_() {
    // TODO: This only checks methods the class defined directly, not methods
    // it might have inherited.  Only way around this would be to walk the
    // prototype inheritance chain ourselves.  Or force classes to define the
    // set of syscalls it supports (somehow).
    return Object.getOwnPropertyNames(Object.getPrototypeOf(this))
      .filter((key) => key.startsWith('handle_'));
  }
}

// Receive syscall requets from WASI runtimes, assumes the message has been
// posted in an event type, which is passed to inbound() to dispatch it to the
// correct function.
export class LocalSenderWasiUnstable extends Base {
  constructor(worker, sab, handlers) {
    super();

    this.worker = worker;
    this.syscallLock = new SyscallLock(sab);

    handlers.forEach((handler) => {
      if (handler.startsWith('handle_') && !(handler in this)) {
        this[handler] = this.dispatch_.bind(this, handler.slice(7));
      }
    });
  }

  dispatch_(...args) {
    if (!this.syscallLock.lock()) {
      throw new Error('Overlapped syscall');
    }
    this.worker.postMessage('syscall', ...args);
    this.syscallLock.wait();
    return this.syscallLock.getRetcode();
  }

  handle_random_get(bytes) {
    const sab = new SharedArrayBuffer(bytes.length);
    const ret = this.dispatch_('random_get', sab);
    bytes.set(new Uint8Array(sab));
    return ret;
  }
}

export class RemoteReceiverWasiUnstable {
  handle_random_get(bytes) {
    crypto.getRandomValues(bytes);
    return WASI.errno.ESUCCESS;
  }
}

export class DirectWasiUnstable {
  handle_fd_sync(fd) {
    return WASI.errno.ESUCCESS;
  }

  handle_proc_exit(status) {
    throw Error(`Exit ${status}`);
  }

  handle_proc_raise(sig) {
    throw Error(`Signaled ${sig}`);
  }

  handle_random_get(bytes) {
    crypto.getRandomValues(bytes);
    return WASI.errno.ESUCCESS;
  }

  handle_sched_yield() {
    return WASI.errno.ESUCCESS;
  }
}

/**
 * Helper class for people implementing their first handler.
 */
export class ConsoleStubWasiUnstable extends DirectWasiUnstable {
  handle_fd_write(fd, buf) {
    console.log(`fd_write fd=${fd} buf=`, buf);
    return WASI.errno.ESUCCESS;
  }
}
