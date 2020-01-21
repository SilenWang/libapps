// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview 
 */

// Locking type that's more analagous to a Win32-style signal. This class
// creates locking semantics and a return code around a piece of shared memory
// supplied at construction time. This lets two threads share a communications
// channel, as one thread can lock() and wait() while another thread performs
// the unlock() when execution in the original thread should continue.

export class SyscallLock {
  static UNLOCKED = 0;
  static LOCKED = 1;

  // Must have space for 2 Int32 types in this shared memory buffer, the lock
  // will live at lock_index in the shared_buffer, the return code will live at
  // retcode_index.
  constructor(buffer, offset = 0) {
    // NB: We don't verify offset, or buffer length, of offset alignment as
    // Int32Array does it for us.
    if (!(buffer instanceof SharedArrayBuffer)) {
      throw new Error('buffer must be a SharedArrayBuffer');
    }

    this.i32 = new Int32Array(buffer, offset, 2);
    this.lock_index = 0;
    this.retcode_index = 1;
  }

  // Sets the lock_index to LOCKED, the caller must *not* already hold the lock
  // TODO(ajws@): check if the lock is already held
  lock() {
    return Atomics.compareExchange(
        this.i32, this.lock_index, this.UNLOCKED, this.LOCKED) == this.UNLOCKED;
  }

  // Blocks execution while lock_index is in the LOCKED state
  wait() {
    Atomics.wait(this.i32, this.lock_index, this.LOCKED);
  }

  // Unlock lock_index, this does not check to see if the lock is currenly held
  // by anyone
  unlock() {
    Atomics.store(this.i32, this.lock_index, this.UNLOCKED);
    Atomics.notify(this.i32, this.lock_index);
  }

  // Store retcode
  set_retcode(retcode) {
    Atomics.store(this.i32, this.retcode_index, retcode);
  }

  // Retrieve the retcode from the shared array buffer
  get_retcode() {
    return Atomics.load(this.i32, this.retcode_index);
  }
}
