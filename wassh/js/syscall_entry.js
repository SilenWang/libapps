// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview
 */

import * as WASI from './wasi.js';

function makeBigInt(lo, hi) {
  return BigInt(lo) | (BigInt(hi) << BigInt(32));
}

/**
 */
export class Base {
  constructor({sys_handlers, process}) {
    this.enableTrace_ = true;
    this.process_ = null;
    this.bindHandlers_(sys_handlers);
  }

  setProcess(process) {
    this.process_ = process;
  }

  getMem_(...args) {
    return this.process_.getMem(...args);
  }

  getView_(...args) {
    return this.process_.getView(...args);
  }

  debug(...args) {
    this.process_.debug(...args);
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
 * WASI syscalls.
 */
export class WasiUnstable extends Base {
  constructor(...args) {
    super(...args);
    this.namespace = 'wasi_unstable';
  }

  sys_environ_sizes_get(env_size, env_buf) {
    const ret = this.handle_environ_sizes_get();
    if (Number.isInteger(ret)) {
      return ret;
    }

    const dvSize = this.getView_(env_size, 4);
    const dvBuf = this.getView_(env_buf, 4);
    // Include one extra for NULL terminator.
    // XXX: Is this necessary ?
    dvSize.setUint32(0, ret.length + 1, true);
    dvBuf.setUint32(0, ret.size, true);
    return WASI.errno.ESUCCESS;
  }

  sys_environ_get(envp, env_buf) {
    const ret = this.handle_environ_get();
    if (Number.isInteger(ret)) {
      return ret;
    }

    const env = ret.env;
    const dvEnvp = this.getView_(envp, 4 * (env.length + 1));
    let ptr = env_buf;
    for (let i = 0; i < env.length; ++i) {
      const buf = this.getMem_(ptr);
      dvEnvp.setUint32(i * 4, ptr, true);
      const bytes = ret.env[i];
      buf.set(bytes);
      buf[bytes.length] = 0;
      ptr += bytes.length + 1;
    }
    // The NULL terminator.
    dvEnvp.setUint32(4 * env.length, 0, true);
    return WASI.errno.ESUCCESS;
  }

  sys_args_sizes_get(argc, argv_size) {
    const ret = this.handle_args_sizes_get();
    if (Number.isInteger(ret)) {
      return ret;
    }

    const dvSize = this.getView_(argc, 4);
    const dvBuf = this.getView_(argv_size, 4);
    dvSize.setUint32(0, ret.argc, true);
    dvBuf.setUint32(0, ret.argv_size, true);
    return WASI.errno.ESUCCESS;
  }

  sys_args_get(argv, argv_buf) {
    const ret = this.handle_args_get();
    if (Number.isInteger(ret)) {
      return ret;
    }

    const dvArgv = this.getView_(argv, 4 * ret.argv.length);
    let ptr = argv_buf;
    for (let i = 0; i < ret.argv.length; ++i) {
      const buf = this.getMem_(ptr);
      dvArgv.setUint32(i * 4, ptr, true);
      const bytes = ret.argv[i];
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
    const ret = this.handle_clock_res_get(clockid);
    if (Number.isInteger(ret)) {
      return ret;
    }

    dv.setBigUint64(0, ret.res, true);
    return WASI.errno.ESUCCESS;
  }

  sys_clock_time_get(clockid, precision, precisionHi, time) {
    // TODO: Figure out what to do with precision.
    const dv = this.getView_(time, 8);
    const ret = this.handle_clock_time_get(clockid);
    if (Number.isInteger(ret)) {
      return ret;
    }

    dv.setBigUint64(0, ret.now, true);
    return WASI.errno.ESUCCESS;
  }

  sys_fd_prestat_get(fd, buf) {
    const ret = this.handle_fd_prestat_get(fd);
    if (Number.isInteger(ret)) {
      return ret;
    }

    const dv = this.getView_(buf, 8);
    dv.setUint8(0, 0 /*__WASI_PREOPENTYPE_DIR*/, true);

    const te = new TextEncoder();
    dv.setUint32(4, te.encode(ret.path).length, true);
    return WASI.errno.ESUCCESS;
  }

  sys_fd_prestat_dir_name(fd, pathptr, path_len) {
    const ret = this.handle_fd_prestat_get(fd);
    if (Number.isInteger(ret)) {
      return ret;
    }

    const buf = this.getMem_(pathptr, pathptr + path_len);
    const te = new TextEncoder();
    te.encodeInto(ret.path, buf);
    return WASI.errno.ESUCCESS;
  }

  sys_fd_fdstat_get(fd, buf) {
    const ret = this.handle_fd_fdstat_get(fd);
    if (Number.isInteger(ret)) {
      return ret;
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
    dv.setUint8(0, ret.filetype, true);
    dv.setUint16(2, 0, true);
    dv.setBigUint64(8, ret.rights_base, true);
    dv.setBigUint64(16, ret.rights_inheriting, true);
    return WASI.errno.ESUCCESS;
  }

  sys_fd_close(fd) {
    return this.handle_fd_close(fd);
  }

  sys_fd_seek(fd, offset, whence, newoffset) {
    const ret = this.handle_fd_seek(fd, offset, whence);
    if (Number.isInteger(ret)) {
      return ret;
    }

    const dv = this.getView_(newoffset, 8);
    dv.setBigUint64(0, ret.newoffset, true);
    return WASI.errno.ESUCCESS;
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
    const buf = this.getMem_(pathptr, pathptr + path_len);
    const td = new TextDecoder();
    const path = td.decode(buf);
    this.debug(`  path = "${path}"`);

    const ret = this.handle_path_open(
        dirfd, dirflags, path, o_flags,
        makeBigInt(fs_rights_baseLo, fs_rights_baseHi),
        makeBigInt(fs_rights_inheritingLo, fs_rights_inheritingHi),
        fs_flags);
    if (Number.isInteger(ret)) {
      return ret;
    }

    const dv = this.getView_(fdptr, 4);
    dv.setUint32(0, ret.fd, true);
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
