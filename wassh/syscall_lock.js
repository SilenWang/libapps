// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

// Locking type that's more analagous to a Win32-style signal. This class
// creates locking semantics and a return code around a piece of shared memory
// supplied at construction time. This lets two threads share a communications
// channel, as one thread can lock() and wait() while another thread performs
// the unlock() when execution in the original thread should continue.

export class SyscallLock{

  static MIN_SIZE_BYTES = Int32Array.BYTES_PER_ELEMENT * 2;
  static UNLOCKED = 0;
  static LOCKED = 1;

  // Must have space for 2 Int32 types in this shared memory buffer, the lock
  // will live at lock_index in the shared_buffer, the return code will live at
  // retcode_index.
  constructor(shared_buffer){
    if(shared_buffer.byteLength < SyscallLock.MIN_SIZE_BYTES){
      throw new Error("shared buffer too small to instantiate SyscallLock, \
		      minimum size is :" + SyscallLock.MIN_SIZE_BYTES);
    }

    this.sab_arr = new Int32Array(shared_buffer);
    this.lock_index = 0;
    this.retcode_index = 1;
  }

  // Sets the lock_index to LOCKED, the caller must *not* already hold the lock
  lock(){
    if(SyscallLock.LOCKED === Atomics.load(this.sab_arr, this.lock_index)){
      throw new Error("Multiple attempts at locking the syscall_lock made");
    }

    return SyscallLock.UNLOCKED === Atomics.compareExchange(this.sab_arr,
                                                            this.lock_index,
                                                            SyscallLock.UNLOCKED,
                                                            SyscallLock.LOCKED);
  }

  // Blocks execution while lock_index is in the LOCKED state
  wait(){
    Atomics.wait(this.sab_arr, this.lock_index, SyscallLock.LOCKED);
  }

  // Unlock lock_index, this does not check to see if the lock is currenly held
  // by anyone
  unlock(){
    Atomics.store(this.sab_arr, this.lock_index, SyscallLock.UNLOCKED);
    Atomics.notify(this.sab_arr, this.lock_index);
  }

  // Store retcode
  set_retcode(retcode){
    Atomics.store(this.sab_arr, this.retcode_index, retcode);
  }

  // Retrieve the retcode from the shared array buffer
  get_retcode(){
    return Atomics.load(this.sab_arr, this.retcode_index);
  }
}
