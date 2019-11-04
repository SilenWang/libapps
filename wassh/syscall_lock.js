// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
export class SyscallLock{
  static MIN_SIZE_BYTES = 8;
  static UNLOCKED = 0;
  static LOCKED = 1;

  constructor(shared_buffer){
    if(shared_buffer.byteLength < SyscallLock.MIN_SIZE_BYTES){
      throw new Error("shared buffer too small to instantiate SyscallLock, minimum size is :" + SyscallLock.MIN_SIZE_BYTES);
    }

    this.sab_arr = new Int32Array(shared_buffer);
    this.lock_index = 0;
    this.retcode_index = 1;
  }

  lock(){
    return SyscallLock.UNLOCKED === Atomics.compareExchange(this.sab_arr,
                                                            this.lock_index,
                                                            SyscallLock.UNLOCKED,
                                                            SyscallLock.LOCKED);
  }

  wait(){
    Atomics.wait(this.sab_arr, this.lock_index, SyscallLock.LOCKED);
  }

  unlock(){
    Atomics.store(this.sab_arr, this.lock_index, SyscallLock.UNLOCKED);
    Atomics.notify(this.sab_arr, this.lock_index);
  }

  set_retcode(retcode){
    Atomics.store(this.sab_arr, this.retcode_index, retcode);
  }

  get_retcode(){
    return Atomics.load(this.sab_arr, this.retcode_index);
  }
}
