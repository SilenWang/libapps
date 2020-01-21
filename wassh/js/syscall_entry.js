// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview
 */

import * as WASI from './wasi.js';

/**
 */
export class Base {
  constructor({handlers, runtime}) {
    this.enableTrace_ = true;
    this.runtime = runtime;
    this.bindHandlers_(handlers);
  }

  getMem_(...args) {
    return this.runtime.getMem(...args);
  }

  getView_(...args) {
    return this.runtime.getView(...args);
  }

  debug(...args) {
    this.runtime.debug(...args);
  }

  traceCall(func, prefix, ...args) {
    this.debug(`${prefix}(${args.join(', ')})`);
    const ret = func(...args);
    this.debug(`  -> ${WASI.errno.strerror(ret)}`);
    return ret;
  }

  createTracer_(func, prefix) {
    if (this.enableTrace_) {
      return this.traceCall.bind(this, func, prefix);
    } else {
      return func;
    }
  }

  enosysStub_() {
    return WASI.errno.ENOSYS;
  }

  /**
   * Bind handlers to this object.
   *
   * This will populate this instance with "handle_xxx" methods for each
   * syscall.  If the |handlers| provide a relevant implementation, we'll use
   * it, otherwise we'll fallback to a stub that returns ENOSYS.
   *
   * @param handlers {Array<!Object>} Array of SyscallHandler objects.
   */
  bindHandlers_(handlers = []) {
    if (!Array.isArray(handlers)) {
      handlers = [handlers];
    }

    this.getSyscalls_().forEach((key) => {
      const method = `handle_${key.slice(4)}`;
      let i;
      for (i = 0; i < handlers.length; ++i) {
        const handler = handlers[i];
        if (method in handler) {
          this[method] = this.createTracer_(
              handler[method].bind(handler), `handler: ${method}`);
          break;
        }
      }
      if (i == handlers.length) {
        this[method] = this.createTracer_(
            this.enosysStub_, 'handler: enosysStub_');
      }
    });
  }

  getSyscalls_() {
    // TODO: This only checks methods the class defined directly, not methods
    // it might have inherited.  Only way around this would be to walk the
    // prototype inheritance chain ourselves.  Or force classes to define the
    // set of syscalls it supports (somehow).
    return Object.getOwnPropertyNames(Object.getPrototypeOf(this))
      .filter((key) => key.startsWith('sys_'));
  }

  getImports() {
    const entries = {};
    this.getSyscalls_().forEach((key) => {
      entries[key.slice(4)] = this.createTracer_(
          this[key].bind(this), `entry: ${key}`);
    });
    const ret = {};
    ret[this.namespace] = entries;
    return ret;
  }
}

/**
 * How many nanoseconds in one millisecond.
 */
const kNanosecToMillisec = 1000000;

/**
 * WASI syscalls.
 */
export class WasiUnstable extends Base {
  constructor(...args) {
    super(...args);
    this.namespace = 'wasi_unstable';
    this.argv = this.runtime.argv;
  }

  flattenEnviron_() {
    const ret = [];
    Object.entries(this.runtime.environ).forEach(
        ([key, val]) => ret.push(`${key}=${val}`));
    return ret;
  }

  sys_environ_sizes_get(env_size, env_buf) {
    const dvSize = this.getView_(env_size, 4);
    const dvBuf = this.getView_(env_buf, 4);
    const env = this.flattenEnviron_();
    const te = new TextEncoder();
    // Include one extra for NULL terminator.
    dvSize.setUint32(0, env.length + 1, true);
    const count = env.reduce((acc, str) => acc + te.encode(str).length + 1);
    dvBuf.setUint32(0, count, true);
    return WASI.errno.ESUCCESS;
  }

  sys_environ_get(envp, env_buf) {
    const env = this.flattenEnviron_();
    const dvEnvp = this.getView_(envp, 4 * (env.length + 1));
    let ptr = env_buf;
    const te = new TextEncoder();
    for (let i = 0; i < env.length; ++i) {
      const buf = this.getMem_(ptr);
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

  sys_args_sizes_get(argc, argv_size) {
    const dvSize = this.getView_(argc, 4);
    const dvBuf = this.getView_(argv_size, 4);
    const te = new TextEncoder();
    dvSize.setUint32(0, this.argv.length, true);
    dvBuf.setUint32(0, this.argv.reduce((acc, str) => acc + te.encode(str).length + 1, 0), true);
    return WASI.errno.ESUCCESS;
  }

  sys_args_get(argv, argv_buf) {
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

  sys_proc_exit(status) {
    this.handle_proc_exit(status);

    // Handler shouldn't return, but just in case.
    throw Error(`Exit ${status}`);
  }

  sys_proc_raise(sig) {
    this.handle_proc_raise(status);

    // Handler shouldn't return, but just in case.
    throw Error(`Signaled ${sig}`);
  }

  /**
   * Fill the supplied buffer with random bytes.
   *
   * @param {number} buf Offset of the buffer to fill in WASM memory.
   * @param {number} buf_len Length of buf in bytes.
   * @return {WASI.errno} The result from the syscall handler.
   */
  sys_random_get(buf, buf_len) {
    const bytes = this.getMem_(buf, buf + buf_len);
    return this.handle_random_get(bytes);
  }

  sys_sched_yield() {
    return this.handle_sched_yield();
  }

  sys_clock_res_get(clockid, resolution) {
    const dv = this.getView_(resolution, 8);
    switch (clockid) {
      case WASI.clock.REALTIME:
        // JavaScript's Date.now is millisecond resolution.
        // performance.now provides microseconds, but browsers have disabled it
        // due to security concerns.
        dv.setBigUint64(0, BigInt(kNanosecToMillisec), true);
        return WASI.errno.ESUCCESS;
      case WASI.clock.MONOTONIC:
        // performance.now is guaranteed to be monotonic.
        dv.setBigUint64(0, BigInt(1), true);
        return WASI.errno.ESUCCESS;
      default:
        return WASI.errno.EINVAL;
    }
  }

  sys_clock_time_get(clockid, precision, precisionHi, time) {
    const dv = this.getView_(time, 8);
    switch (clockid) {
      case WASI.clock.REALTIME: {
        // Convert milliseconds to nanoseconds.
        const now = BigInt(Date.now()) * BigInt(kNanosecToMillisec);
        dv.setBigUint64(0, now, true);
        return WASI.errno.ESUCCESS;
      }
      case WASI.clock.MONOTONIC: {
        const now = BigInt(Math.floor(performance.now() * 1000000000));
        dv.setBigUint64(0, now, true);
        return WASI.errno.ESUCCESS;
      }
      default:
        return WASI.errno.EINVAL;
    }
  }

  sys_fd_prestat_get(fd, buf) {
    if (!this.runtime.fds.has(fd)) {
      return WASI.errno.EBADF;
    }

    // This func only operates on dirs.
    const path = this.runtime.fds.get(fd);
    if (!path.endsWith('/')) {
      return WASI.errno.ENOTDIR;
    }

    const dv = this.getView_(buf, 8);
    dv.setUint8(0, 0 /*__WASI_PREOPENTYPE_DIR*/, true);

    // NB: This doesn't handle non-ASCII correctly.
    dv.setUint32(4, path.length, true);

    return WASI.errno.ESUCCESS;
  }

  sys_fd_prestat_dir_name(fd, pathptr, path_len) {
    if (!this.runtime.fds.has(fd)) {
      return WASI.errno.EBADF;
    }

    // This func only operates on dirs.
    const path = this.runtime.fds.get(fd);
    if (!path.endsWith('/')) {
      return WASI.errno.ENOTDIR;
    }

    const buf = this.getMem_(pathptr, pathptr + path_len);
    const te = new TextEncoder();
    te.encodeInto(path, buf);

    return WASI.errno.ESUCCESS;
  }

  sys_fd_fdstat_get(fd, buf) {
    if (!this.runtime.fds.has(fd)) {
      return WASI.errno.EBADF;
    }

    // This func only operates on dirs.
    const path = this.runtime.fds.get(fd);
    if (!path.endsWith('/')) {
      return WASI.errno.ENOTDIR;
    }

    const dv = this.getView_(buf, 24);
    /*
    typedef struct __wasi_fdstat_t {
      __wasi_filetype_t fs_filetype;         u8
      u8 pad;
      __wasi_fdflags_t fs_flags;             u16
      u32 pad;
      __wasi_rights_t fs_rights_base;        u64
      __wasi_rights_t fs_rights_inheriting;  u64
    } __wasi_fdstat_t;
    */
    dv.setUint8(0, WASI.filetype.DIRECTORY, true);
    dv.setUint16(2, 0, true);
    dv.setBigUint64(8, BigInt(0xffffffffff), true);
    dv.setBigUint64(16, BigInt(0xffffffffff), true);
    return WASI.errno.ESUCCESS;
  }

  sys_fd_close(fd) {
    if (!this.runtime.fds.has(fd)) {
      return WASI.errno.EBADF;
    }

    this.runtime.fds.delete(fd);
    return WASI.errno.ESUCCESS;
  }

  sys_fd_seek(...args) {
    return WASI.errno.ENOSYS;
  }

  sys_fd_sync(fd) {
    return this.handle_fd_sync(fd);
  }

  sys_fd_write(fd, iovs, iovs_len, nwritten) {
    // const fn = fd == 1 ? console.error : console.info;
    let ret = 0;
    for (let i = 0; i < iovs_len; ++i) {
      const dv = this.getView_(iovs + (8 * i), 8);
      const bufptr = dv.getUint32(0, true);
      const buflen = dv.getUint32(4, true);
      if (buflen == 0) {
        continue;
      }
      const buf = this.getMem_(bufptr, bufptr + buflen);
      // TODO: Handle return value.
      this.handle_fd_write(fd, buf);
      ret += buflen;
    }
    const dvWritten = this.getView_(nwritten, 4);
    dvWritten.setUint32(0, ret, true);
    return WASI.errno.ESUCCESS;
  }

  sys_fd_filestat_get(...args) {
    return WASI.errno.ENOSYS;
  }

  sys_fd_fdstat_set_flags(...args) {
    return WASI.errno.ENOSYS;
  }

  sys_fd_read(fd, iovs, iovs_len, nread) {
    const dv = this.getView_(nread, 4);
    dv.setUint32(0, 0, true);
    return WASI.errno.ENOSYS;
  }

  sys_path_open(dirfd, dirflags, pathptr, path_len, o_flags,
                fs_rights_baseLo, fs_rights_baseHi,
                fs_rights_inheritingLo, fs_rights_inheritingHi,
                fs_flags, fdptr) {
    if (!this.runtime.fds.has(dirfd)) {
      return WASI.errno.EBADF;
    }

    const dirpath = this.runtime.fds.get(dirfd);
    if (!dirpath.endsWith('/')) {
      return WASI.errno.ENOTDIR;
    }
    this.debug(`  dirpath = "${dirpath}"`);

    const buf = this.getMem_(pathptr, pathptr + path_len);
    const td = new TextDecoder();
    const path = td.decode(buf);
    this.debug(`  path = "${path}"`);
    const fd = this.runtime.fds.next();
    const dv = this.getView_(fdptr, 4);
    dv.setUint32(0, fd, true);
    this.runtime.fds.set(fd, dirpath + path);
    this.debug(`  -> fd=${fd} path="${dirpath + path}"`);

    return WASI.errno.ESUCCESS;
  }

  sys_path_create_directory(...args) {
    return WASI.errno.ENOSYS;
  }

  sys_path_link(...args) {
    return WASI.errno.ENOSYS;
  }

  sys_path_unlink_file(...args) {
    return WASI.errno.ENOSYS;
  }

  sys_path_rename(...args) {
    return WASI.errno.ENOSYS;
  }

  sys_path_filestat_get(...args) {
    return WASI.errno.ENOSYS;
  }

  sys_poll_oneoff(...args) {
    return WASI.errno.ENOSYS;
  }

  sys_path_remove_directory(...args) {
    return WASI.errno.ENOSYS;
  }

  sys_fd_readdir(...args) {
    return WASI.errno.ENOSYS;
  }

  sys_sock_recv(...args) {
    return WASI.errno.ENOSYS;
  }

  sys_sock_shutdown(...args) {
    return WASI.errno.ENOSYS;
  }
}
