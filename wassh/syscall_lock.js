// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Shared locking structure suitable for synchronising syscalls
 * between webworkers.
 */

/**
 * Locking type that's more analagous to a Win32-style signal. This class
 * creates locking semantics and a return code around a piece of shared memory
 * supplied at construction time. This lets two threads share a communications
 * channel, as one thread can lock() and wait() while another thread performs
 * the unlock() when execution in the original thread should continue.
 *
 * @class SyscallLock
 */
export class SyscallLock {
  static MIN_SIZE_BYTES = 8;
  static UNLOCKED = 0;
  static LOCKED = 1;

  /**
   * Creates an instance of SyscallLock.
   * @param {SharedArrayBuffer} shared_buffer - Shared memory this lock operates
   *     on.
   * @memberof SyscallLock
   */
  constructor(shared_buffer) {
    // Must have space for 2 Int32 types in this shared memory buffer, the lock
    // will live at |lock_index| in the shared_buffer, the return code will live
    // at |retcode_index|.
    if (shared_buffer.byteLength < SyscallLock.MIN_SIZE_BYTES) {
      throw new Error(
          `Buffer too small to insantiate SyscallLock, min size is : ${
              SyscallLock.MIN_SIZE_BYTES}`);
    }

    this.sabArr = new Int32Array(shared_buffer);
    this.lockIndex = 0;
    this.retcodeIndex = 1;
  }

  /**
   * Sets |this.lock_index| to LOCKED, the caller must *not* already hold the
   * lock when making this call.
   *
   * @returns {Boolean} True if the lock was acquired, False otherwise.
   * @memberof SyscallLock
   */
  lock() {
    // TODO(ajws@): check if the lock is already held
    return SyscallLock.UNLOCKED === Atomics.compareExchange(
                                        this.sabArr,
                                        this.lockIndex,
                                        SyscallLock.UNLOCKED,
                                        SyscallLock.LOCKED);
  }

  /**
   * Blocks execution of the caller while lock_index remains in the LOCKED
   * state.
   *
   * @memberof SyscallLock
   */
  wait() { Atomics.wait(this.sabArr, this.lockIndex, SyscallLock.LOCKED); }

  /**
   * Unlock lock_index, this does not check to see if the lock is currenly held
   * by anyone
   *
   * @memberof SyscallLock
   */
  unlock() {
    Atomics.store(this.sabArr, this.lockIndex, SyscallLock.UNLOCKED);
    Atomics.notify(this.sabArr, this.lockIndex);
  }

  /**
   * Set the return code for a syscall.
   *
   * @param {number} retcode - Must be be able to fit into an Int32, should be
   * one of the values of ./wasi/errno.js.
   * @memberof SyscallLock
   */
  set_retcode(retcode) {
    Atomics.store(this.sabArr, this.retcodeIndex, retcode);
  }

  /**
   * Get the returncode of the last syscall made using this lock.
   *
   * @returns {number} A syscall result from ./wasi/errno.js.
   * @memberof SyscallLock
   */
  get_retcode() { return Atomics.load(this.sabArr, this.retcodeIndex); }
}
