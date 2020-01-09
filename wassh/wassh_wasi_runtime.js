// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview The wassh WASI runtime glue layers.
 */

import * as WASI from './wasi.js';
import {SyscallLock} from './syscall_lock.js';

export class WasshWasiWorker {
  async run(prog_path, syscall_sab, fs_sab){
    this.runtime = new WasshWasiRuntime({
      argv: [prog_path, '127.0.0.1'],
      environ: {
        'HOME': '/',
        'USER': 'wassh',
        'TERM': 'xterm',
      },
      io: {
        write: this.write,
        debug: (str) => console.log(str),
      },
      syscall:{
        lock_sab: syscall_sab, // This shared memory will be used by the
                                // WasiUnstable instance to construct the
                                // shared SyscallLock instance.
	fs_sab: fs_sab,
      }
    });

    // TODO(ajws@): Investigate if we can back the memory supplied to the WASM
    // runtime with a SharedArrayBuffer.
    const imports = {
      'wasi_unstable': {},
      'wassh_experimental': {},
    };

    // TODO(vapier): Not clear why we need to explicitly rebind.
    Object.keys(imports).forEach((api) => {
      Object.getOwnPropertyNames(this.runtime[api].__proto__).forEach((key) => {
        if (key.endsWith('_') || key == 'constructor') {
          return;
        }
        imports[api][key] = this.runtime[api][key].bind(this.runtime[api]);
      });
    });

    this.runtime.io.write(`> Loading ${prog_path}\n`);
    let instance;
    try {
      const result =
          await WebAssembly.instantiateStreaming(fetch(prog_path), imports);
      this.instance = result.instance;
      this.runtime.setInstance(this.instance);
    } catch (e) {
      this.runtime.io.write(`> Loading failure: ${e}\n`);
      return;
    }
    try {
      this.runtime.io.write(`> Running ${prog_path}\n`);
      this.instance.exports._start();
      // If we get here, the program returned 0 from main.
      // If it returned non-zero, or called exit() with any value (0 or
      // nonzero), then proc_exit will be used instead.
      this.runtime.io.write('\n> exited normally');
    } catch (e) {
      this.runtime.io.write(`\n> Runtime failure: ${e}\n${e.stack}`);
    }
  }

  // post back to the main therad to update the UI
  write(str){
    self.postMessage({type:"console_event", message:str});
  }
}


// Implements a SharedArrayBuffer,offset combination. On reflection this is
// rather heavyweight, and we could simply attach a '.offset' property to the
// SharedArrayBuffers that are passed to the main therad.
class TrackedMemoryRegion{
  constructor(shared_array, offset){
    this.shared_array = shared_array;
    this.offset = offset;
  }
}

/**
 * The runtime glue between the JS & WASM worlds.
 */
export class WasshWasiRuntime {
  constructor(options = {}) {
    this.argv = options.argv || [];
    this.environ = options.environ || {};
    this.io = options.io;
    this.instance = null;
    this.wasi_unstable = new WasiUnstable(this);
    this.wassh_experimental = new WasshExperimental(this);

    // This Lock operates on the shared memory allocated in the main
    // SyscallHandler.
    let lock_sab = options.syscall.lock_sab;
    this.syscall_lock = new SyscallLock(lock_sab);

    let fs_sab = options.syscall.fs_sab;
    this.fs_lock = new SyscallLock(fs_sab);

    this.init_fs();
  }

  setInstance(instance) {
    this.instance = instance;
  }

  init_fs(){
    this.pass_to_filesystem_handler("init", []);
  }

  pass_to_syscall_handler(method_name, params){
    this.pass_to_worker(this.syscall_lock, "syscall", method_name, params);
  }

  pass_to_filesystem_handler(method_name, params){
    this.pass_to_worker(this.fs_lock, "filesystem", method_name, params);
  }

  pass_to_worker(lock, type, method_name, params){
    // Aquire the shared lock, the SyscallWorker will unlock this when it has
    // finished servicing our request.

    if(!lock.lock()){
      throw new Error("Overlapped syscall");
    }

    this.io.debug("lock obtained");

    // The incoming array can contian Trackedmemoryregion types, these must be
    // replaced with their sharedarraybuffer instances so the syscall handlers
    // can operate only on memory regions without knowledge of this type.
    // TODO(ajws@): just add a .offset property to the passed region instead.
    let cleaned_array = params.map(p => {
      if(p.constructor === TrackedMemoryRegion){
        return p.shared_array;
      }
      else{
        return p;
      }
    });

    // Invoke the syscall handler
    postMessage({
      "type": type,
      "name" : method_name,
      "params" : cleaned_array,
    });

    this.io.debug("syscall handler message posted");
    // Wait for the SyscallWorker to unlock us, indicating it has completed operation.
    lock.wait();
    this.io.debug("syscall handler complete, unlocked");

    // Get retcode.
    let retcode = lock.get_retcode();
    if(retcode === WASI.errno.ENOSYSCALL){
      throw new Error("Unhandled syscall");
    }

    // Writeback the updated memory.
    params.forEach((param) => {
      if(param.constructor !== TrackedMemoryRegion){
        return;
      }

      let to_update = this.getMem(param.offset,
                                  param.offset + param.shared_array.byteLength);
      to_update.set(param.shared_array);

    }, this);

    this.io.debug("syscall worker has completed");

    // We're done, pass the return code of the syscall back to the WASM runtime.
    return retcode;
  }

  /**
   * Get a u8 view into the WASM memory.
   */

  getSharedMem(base, end){
    let shared = new SharedArrayBuffer(end - base);
    let uint8 = new Uint8Array(shared);
    let original = this.getMem(base, end);
    uint8.set(original);
    return new TrackedMemoryRegion(uint8, base);
  }

  getMem(base, end) {
    return new Uint8Array(this.instance.exports.memory.buffer).subarray(
        base, end);
  }

  getView(base, length) {
    const dv = new DataView(this.instance.exports.memory.buffer, base, length);
    dv.setUint64 = function(offset, value, endian) {
      this.setUint32(offset, value, endian);
      this.setUint32(offset + 4, value / 0x100000000, endian);
    };
    return dv;
  }
}

/**
 * WASI syscalls.
 */
export class WasiUnstable {
  constructor(runtime) {
    this.runtime = runtime;
    this.argv = runtime.argv;
  }

  getSharedMem_(...args){
    return this.runtime.getSharedMem(...args);
   }

  getMem_(...args) {
    return this.runtime.getMem(...args);
  }

  getView_(...args) {
    return this.runtime.getView(...args);
  }

  flattenEnviron_() {
    const ret = [];
    Object.entries(this.runtime.environ).forEach(
        ([key, val]) => ret.push(`${key}=${val}`));
    return ret;
  }

  environ_sizes_get(env_size, env_buf) {
    this.runtime.io.debug(`environ_sizes_get(${env_size}, ${env_buf})`);
    const dvSize = this.getView_(env_size, 4);
    const dvBuf = this.getView_(env_buf, 4);
    const env = this.flattenEnviron_();
    // Include one extra for NULL terminator.
    dvSize.setUint32(0, env.length + 1, true);
    // TODO: The length here is wrong as it's counting UTF-16 codeunits, not bytes.
    dvBuf.setUint32(0, env.reduce((acc, str) => acc + str.length + 1, 0), true);
    return WASI.errno.ESUCCESS;
  }

  environ_get(envp, env_buf) {
    this.runtime.io.debug(`environ_get(${envp}, ${env_buf})`);
    const env = this.flattenEnviron_();
    const dvEnvp = this.getView_(envp, 4 * (env.length + 1));
    let ptr = env_buf;
    const te = new TextEncoder();
    for (let i = 0; i < env.length; ++i) {
      const buf = this.getMem_(ptr)
      dvEnvp.setUint32(i * 4, ptr, true);
      const bytes = te.encode(env[i]);
      buf.set(bytes);
      buf[bytes.length] = 0;
      ptr += bytes.length + 1;
    }
    // The NULL terminator.
    dvEnvp.setUint32(4 * env.length, 0, true);
    return WASI.errno.ESUCCESS;
  }
  args_sizes_get(argc, argv_size) {
    this.runtime.io.debug(`args_sizes_get(${argc}, ${argv_size})`);
    const dvSize = this.getView_(argc, 4);
    const dvBuf = this.getView_(argv_size, 4);
    dvSize.setUint32(0, this.argv.length, true);
    // TODO: The length here is wrong as it's counting UTF-16 codeunits, not bytes.
    dvBuf.setUint32(0, this.argv.reduce((acc, str) => acc + str.length + 1, 0), true);
    return WASI.errno.ESUCCESS;
  }
   args_get(argv, argv_buf) {
    this.runtime.io.debug(`args_get(${argv}, ${argv_buf})`);
    const dvArgv = this.getView_(argv, 4 * this.argv.length);
    let ptr = argv_buf;
    const te = new TextEncoder();
    for (let i = 0; i < this.argv.length; ++i) {
      const buf = this.getMem_(ptr);
      dvArgv.setUint32(i * 4, ptr, true);
      const bytes = te.encode(this.argv[i]);
      buf.set(bytes);
      buf[bytes.length] = 0;
      ptr += bytes.length + 1;
    }
    return WASI.errno.ESUCCESS;
  }

  proc_exit(status) {
    this.runtime.io.debug(`proc_exit(${status})`);
    if(status != 0){
      throw Error(`Exit ${status}`);
    }
  }

  proc_raise(sig) {
    this.runtime.io.debug(`proc_raise(${sig})`);
    throw Error(`Signaled ${sig}`);
  }

  // Landing point for arc4random's seeding call.
  random_get(buf, buf_len) {
    this.runtime.io.debug(`entered random_get(${buf}, ${buf_len})`);

    //TODO(ajws@): work out if we can dynamically get the calling function's
    //name inside pass_to_worker_(), preventing the caller from having to type
    //the name of their own function.

    // We construct a shared view of the WASM runtime's memory. The
    // SyscallHandler will operate on this shared memory and pass_to_worker will
    // write any updates back to the WASM runtime.
    return this.runtime.pass_to_syscall_handler("random_get",
						[this.getSharedMem_(buf, buf + buf_len)]);
  }

  sched_yield() {
    this.runtime.io.debug(`sched_yield()`);
    return WASI.errno.ESUCCESS;
  }

  clock_res_get(clockid, resolution) {
    this.runtime.io.debug(`clock_res_get(${clockid}, ${resolution})`);
    const dv = this.getView_(resolution, 8);
    switch (clockid) {
    case WASI.clock.REALTIME:
      // JavaScript's Date.now is millisecond resolution.
      // performance.now provides microseconds, but browsers have disabled it
      // due to security concerns.
      dv.setUint64(0, 1000000, true);
      return WASI.errno.ESUCCESS;
    case WASI.clock.MONOTONIC:
      // performance.now is guaranteed to be monotonic.
      dv.setUint64(0, 1, true);
      return WASI.errno.ESUCCESS;
    default:
      return WASI.errno.EINVAL;
    }
  }

  clock_time_get(clockid, precision, precisionHi, time) {
    this.runtime.io.debug(`clock_time_get(${clockid}, ${precision}, ${time})`);
    const dv = this.getView_(time, 8);
    switch (clockid) {
    case WASI.clock.REALTIME: {
      // Convert milliseconds to nanoseconds.
      const now = Date.now() * 1000000;
      dv.setUint64(0, now, true);
      return WASI.errno.ESUCCESS;
    }
    case WASI.clock.MONOTONIC: {
      const now = performance.now() * 1000000000;
      dv.setUint64(0, now, true);
      return WASI.errno.ESUCCESS;
    }
    default:
      return WASI.errno.EINVAL;
    }
  }

  fd_prestat_get(fd, buf) {
    this.runtime.io.debug(`fd_prestat_get(${fd}, ${buf})`);
    return this.runtime.pass_to_filesystem_handler("fd_prestat_get", [fd, this.getSharedMem_(buf, buf+8)]);
  }

  fd_prestat_dir_name(fd, pathptr, path_len) {
    this.runtime.io.debug(`fd_prestat_dir_name(${fd}, ${pathptr}, ${path_len})`);
    return this.runtime.pass_to_filesystem_handler("fd_prestat_dir_name", [fd, this.getSharedMem_(pathptr, pathptr + path_len)]);
  }

  fd_fdstat_get(fd, buf) {
    this.runtime.io.debug(`fd_fdstat_get(${fd}, ${buf})`);
    //TODO find an equivalent of sizeof() so we don't have to hardcode 24 as the size of a wasi_fdstat_t
    return this.runtime.pass_to_filesystem_handler("fd_fdstat_get", [fd, this.getSharedMem_(buf, buf+24)]);
  }

  fd_close(...args) {
    this.runtime.io.debug(`fd_close(${args})`);
    return this.runtime.pass_to_filesystem_handler("fd_close", ...args);
  }

  fd_seek(...args) {
    this.runtime.io.debug(`fd_seek(${args})`);
    return this.runtime.pass_to_filesystem_handler("fd_seek", ...args);
  }

  fd_sync(fd) {
    this.runtime.io.debug(`fd_sync(${fd})`);
    return this.runtime.pass_to_filesystem_handler("fd_sync", [fd]);
  }

  fd_write(fd, iovs, iovs_len, nwritten) {
    this.runtime.io.debug(`fd_write(${fd}, ${iovs}, ${iovs_len})`);
    return this.runtime.pass_to_filesystem_handler("fd_write", [fd, iovs, iovs_len, nwritten]);
  }

  fd_filestat_get(fd, statbuf) {
    this.runtime.io.debug(`fd_filestat_get(${fd}, ${statbuf})`);
    return this.runtime.pass_to_filesystem_handler("fd_filestat_get", [statbuf]);
  }

  fd_fdstat_set_flags(...args) {
    this.runtime.io.debug(`fd_fdstat_set_flags(${args})`);
    return this.runtime.pass_to_filesystem_handler("fd_fdstat_set_flags", ...args);
  }

  fd_read(fd, iovs, iovs_len, nread) {
    this.runtime.io.debug(`fd_read(${fd}, ${iovs}, ${iovs_len}, ${nread})`);
    return this.runtime.pass_to_filesystem_handler("fd_read", [fd, iovs, iovs_len, nread]);
  }

  path_open(dirfd, dirflags, pathptr, path_len, o_flags,
                fs_rights_baseLo, fs_rights_baseHi,
                fs_rights_inheritingLo, fs_rights_inheritingHi,
                fs_flags, fdptr) {
    this.runtime.io.debug(`path_open(${dirfd}, ${dirflags}, ${pathptr}, ${path_len}, ` +
			  `${o_flags}, ...${fs_rights_baseLo}, ...${fs_rights_inheritingLo}, ` +
			  `${fs_flags}, ${fdptr})`);

    return this.runtime.pass_to_filesystem_handler("path_open", [dirfd, dirflags, pathptr,
				      path_len, o_flags, fs_rights_baseLo,
				      fs_rights_baseHi, fs_rights_inheritingLo,
				      fs_rights_inheritingHi, fs_flags, fdptr]);
  }

  path_create_directory(...args) {
    this.runtime.io.debug(`path_create_directory(${args})`);
    return this.runtime.pass_to_filesystem_handler("path_create_directory", ...args);
  }

  path_link(...args) {
    this.runtime.io.debug(`path_link(${args})`);
    return this.runtime.pass_to_filesystem_handler("path_link", ...args);
  }

  path_unlink_file(...args) {
    this.runtime.io.debug(`path_unlink_file(${args})`);
    return this.runtime.pass_to_filesystem_handler("path_unlink_file", ...args);
  }

  path_rename(...args) {
    this.runtime.io.debug(`path_rename(${args})`);
    return this.runtime.pass_to_filesystem_handler("path_rename", ...args);
  }

  path_filestat_get(...args) {
    this.runtime.io.debug(`path_filestat_get(${args})`);
    return this.runtime.pass_to_filesystem_handler("path_filestat_get", ...args);
  }

  poll_oneoff(...args) {
    this.runtime.io.debug(`poll_oneoff(${args})`);
    return WASI.errno.ENOSYS;
  }

  path_remove_directory(...args) {
    this.runtime.io.debug(`path_remove_directory(${args})`);
    return this.runtime.pass_to_filesystem_handler("path_remove_directory", ...args);
  }

  fd_readdir(...args) {
    this.runtime.io.debug(`fd_readdir(${args})`);
    return this.runtime.pass_to_filesystem_handler("fd_readdir", ...args);
  }

  sock_recv(...args) {
    this.runtime.io.debug(`sock_recv(${args})`);
    return this.runtime.pass_to_filesystem_handler("sock_recv", ...args);
  }

  sock_shutdown(...args) {
    this.runtime.io.debug(`sock_shutdown(${args})`);
    return this.runtime.pass_to_filesystem_handler("sock_shutdown", ...args);
  }
}


/**
 * WASSH syscall extensions.
 */
class WasshExperimental {
  constructor(runtime) {
    this.runtime = runtime;
  }

  sock_create(sock, domain, type) {
    this.runtime.io.debug(`sock_create(${sock}, ${domain}, ${type})`);
    return this.runtime.pass_to_syscall_handler("sock_create", [sock, domain, type]);
  }

  sock_connect(sock, domain, addr, port) {
    this.runtime.io.debug(`sock_connect(${sock}, ${domain}, ${addr}, ${port})`);
    return this.runtime.pass_to_syscall_handler("sock_connect",
				       [sock, domain, addr, port]);
  }

  test_func(...args) {
    this.runtime.io.debug(`test_func(${args})`);
    return WASI.errno.ENOSYS;
  }
}

let w = new WasshWasiWorker();

addEventListener('message', function(e){
  let type = e.data.type;

  // Receive the program path and the shared buffer for the lock from the main thread.
  if(type === 'run'){
    let prog_path = e.data.prog_path;
    let syscall_lock_sab = e.data.lock_sab;
    let filesystem_lock_sab = e.data.fs_sab;
    w.run(prog_path, syscall_lock_sab, filesystem_lock_sab);
  }
}, false);
