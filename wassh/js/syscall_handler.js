// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview
 */

import * as WASI from './wasi.js';
import {SyscallLock} from './syscall_lock.js';

function* getAllPropertyNames(obj) {
  while (obj) {
    const keys = Object.getOwnPropertyNames(obj);
    for (let i = 0; i < keys.length; ++i) {
      yield keys[i];
    }
    obj = Object.getPrototypeOf(obj);
  }
}

/**
 */
export class Base {
  constructor() {
    this.process_ = null;
  }

  setProcess(process) {
    this.process_ = process;
  }

  debug(...args) {
    this.process_.debug(...args);
  }

  getHandlers_() {
    const gen = getAllPropertyNames(this);
    return new Set({
      [Symbol.iterator]: function* () {
        while (1) {
          const ele = gen.next();
          if (ele.value && ele.value.startsWith('handle_')) {
            yield ele.value;
          }
          if (ele.done) {
            break;
          }
        }
      },
    });
  }
}

// Receive syscall requets from WASI runtimes, assumes the message has been
// posted in an event type, which is passed to inbound() to dispatch it to the
// correct function.
export class ProxyWasiUnstable extends Base {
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

export class RemoteReceiverWasiUnstable extends Base {
  handle_random_get(bytes) {
    crypto.getRandomValues(bytes);
    return WASI.errno.ESUCCESS;
  }
}

/**
 * How many nanoseconds in one millisecond.
 */
const kNanosecToMillisec = 1000000;

export class DirectWasiUnstable extends Base {
  handle_args_sizes_get() {
    const te = new TextEncoder();
    const argv = this.process_.argv;
    return {
      argc: argv.length,
      argv_size: argv.reduce((acc, str) => acc + te.encode(str).length + 1, 0),
    };
  }

  handle_args_get() {
    const te = new TextEncoder();
    return {argv: this.process_.argv.map((arg) => te.encode(arg))};
  }

  handle_clock_res_get(clockid) {
    switch (clockid) {
      case WASI.clock.REALTIME:
        // JavaScript's Date.now is millisecond resolution.
        // performance.now provides microseconds, but browsers have disabled it
        // due to security concerns.
        return {res: BigInt(kNanosecToMillisec)};
      case WASI.clock.MONOTONIC:
        // performance.now is guaranteed to be monotonic.
        return {res: BigInt(1)};
      default:
        return WASI.errno.EINVAL;
    }
  }

  handle_clock_time_get(clockid) {
    switch (clockid) {
      case WASI.clock.REALTIME: {
        // Convert milliseconds to nanoseconds.
        return {now: BigInt(Date.now()) * BigInt(kNanosecToMillisec)};
      }
      case WASI.clock.MONOTONIC: {
        return {now: BigInt(Math.floor(performance.now() * 1000000000))};
      }
      default:
        return WASI.errno.EINVAL;
    }
  }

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

  flattenEnviron_() {
    const ret = [];
    Object.entries(this.process_.environ).forEach(
        ([key, val]) => ret.push(`${key}=${val}`));
    return ret;
  }

  handle_environ_get(output) {
    const te = new TextEncoder()
    const env = this.flattenEnviron_();
    return {env: env.map((arg) => te.encode(arg))};
  }

  handle_environ_sizes_get(output) {
    const te = new TextEncoder()
    const env = this.flattenEnviron_();
    return {
      length: env.length,
      size: env.reduce((acc, str) => acc + te.encode(str).length + 1),
    };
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
