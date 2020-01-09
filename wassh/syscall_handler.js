// This requires the use of --enable-experimental-web-platform-features.
// Importing web workers as modules in their own right should land in
// Chrome 80.
import * as WASI from './wasi.js';
import {SyscallLock} from './syscall_lock.js';


// Receive syscall requets from WASI runtimes, assumes the message has been
// posted in an event type, which is passed to inbound() to dispatch it to the
// correct function.
export class SyscallHandler{
  constructor(){
    // this sharedArraybuffer holds both the lock token and the syscall result
    this.sab = new SharedArrayBuffer(SyscallLock.MIN_SIZE_BYTES);
    this.syscall_lock = new SyscallLock(this.sab);
  }

  // handles incoming syscall requets from the worker, the worker must place the
  // name of the target syscall function in 'name' and any parameters to the
  // function must be supplied in an iterable type, even when there is only one
  // parameter
  inbound(e) {
    console.log('SyscallHandler: Message received from main script');
    console.log(`passed data is ${e.data}`);

    let target_function = e.data.name;
    let target_params = e.data.params;

    // lookup function
    let f = this[target_function];

    // if not found indicate to the caller we don't handle this syscall
    let retcode = WASI.errno.ENOSYSCALL;
    if (f) {
      retcode = f.apply(this, target_params);
    }
    this.syscall_lock.set_retcode(retcode);

    // unblock the caller, who must have acquired the lock and now be in the
    // waiting state with successive calls to lock() and wait()
    this.syscall_lock.unlock();
  }

  random_get(region){
    console.log("entered random get in syscallworker");

    // The crypto calls cannot operate on shared memory, so additional copy to a
    // non-shared type required. Other types of syscall will be able to operate
    // directly on the memory supplied.
    let temp = region.slice(0);
    self.crypto.getRandomValues(temp);
    region.set(temp);

    return WASI.errno.ESUCCESS;
  }
}
