// This requires the use of --enable-experimental-web-platform-features.
// Importing web workers as modules in their own right should land in
// Chrome 80.
import * as WASI from './wasi.js'
import {SyscallLock} from './syscall_lock.js'

export class SyscallHandler{
  constructor(){
    // this sharedArraybuffer holds both the lock token and the syscall result
    this.sab = new SharedArrayBuffer(8);
    this.syscall_lock = new SyscallLock(this.sab);
  }

  inbound(e) {
    console.log('SyscallHandler: Message received from main script');
    console.log(`passed data is ${e.data}`);

    let target_function = e.data.name;
    let target_params = e.data.params;

    let f = this[target_function];
    let retcode = WASI.errno.ENOSYSCALL;
    if (f) {
      retcode = f.apply(this, target_params);
    }
    this.syscall_lock.set_retcode(retcode);
    this.syscall_lock.unlock();
  }

  random_get(region){
    console.log("entered random get in syscallworker");

    // The crypto calls cannot operate on shared memory, so additional copy to a
    // non-shared type required.
    let temp = region.slice(0);
    self.crypto.getRandomValues(temp);
    region.set(temp);

    console.log("region according to random_get is " + region);
    return WASI.errno.ESUCCESS;
  }
}
