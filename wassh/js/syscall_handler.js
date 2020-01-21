// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview 
 */

import * as WASI from './wasi.js'
import {SyscallLock} from './syscall_lock.js'


// Receive syscall requets from WASI runtimes, assumes the message has been
// posted in an event type, which is passed to inbound() to dispatch it to the
// correct function.
export class DispatchWasiUnstable {
  constructor() {
    // this sharedArraybuffer holds both the lock token and the syscall result
    this.sab = new SharedArrayBuffer(8);
    this.syscall_lock = new SyscallLock(this.sab);
  }

  // handles incoming syscall requets from the worker, the worker must place the
  // name of the target syscall function in 'name' and any parameters to the
  // function must be supplied in an iterable type, even when there is only one
  // parameter
  inbound(e) {
    console.log('SyscallHandler: Message received from main script');
    console.log(`passed data is ${e.data}`);

    const target_function = `sys_${e.data.name}`;
    const target_params = e.data.params;

    // lookup function
    const func = this[target_function];

    // if not found indicate to the caller we don't handle this syscall
    let retcode = WASI.errno.ENOSYS;
    if (func) {
      retcode = func.apply(this, target_params);
    }
    this.syscall_lock.set_retcode(retcode);

    // unblock the caller, who must have acquired the lock and now be in the
    // waiting state with successive calls to lock() and wait()
    this.syscall_lock.unlock();
  }

  fhandle_random_get(bytes) {
    // The crypto calls cannot operate on shared memory, so additional copy to a
    // non-shared type required. Other types of syscall will be able to operate
    // directly on the memory supplied.
    const temp = bytes.slice(0);
    crypto.getRandomValues(temp);
    bytes.set(temp);

    return WASI.errno.ESUCCESS;
  }
}

export class DirectWasiUnstable {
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
