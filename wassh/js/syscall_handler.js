// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

import * as SyscallEntry from '../../wasi-js-bindings/js/syscall_entry.js';
import * as SyscallHandler from '../../wasi-js-bindings/js/syscall_handler.js';
import * as WASI from '../../wasi-js-bindings/js/wasi.js';

/**
 */
class FdMap extends Map {
  constructor() {
    super([
      [0, '/dev/stdin'],
      [1, '/dev/stdout'],
      [2, '/dev/stderr'],
      // WASI requires the pre-opened paths start at 3.
      [3, '/'],
      [4, '/dev/'],
    ]);
    this.next_ = 50;
  }

  next() {
    return this.next_++;
  }
}

export class DirectWasiUnstable extends SyscallHandler.DirectWasiUnstable {
  constructor(...args) {
    super(...args);
    this.term = document.getElementById('terminal');
    this.td = new TextDecoder();
    this.fds = new FdMap();
  }

  handle_fd_close(fd) {
    if (!this.fds.has(fd)) {
      return WASI.errno.EBADF;
    }

    this.fds.delete(fd);
    return WASI.errno.ESUCCESS;
  }

  handle_fd_prestat_get(fd) {
    if (!this.fds.has(fd)) {
      return WASI.errno.EBADF;
    }

    // This func only operates on dirs.
    const path = this.fds.get(fd);
    if (!path.endsWith('/')) {
      return WASI.errno.ENOTDIR;
    }

    return {
      ret: WASI.errno.ESUCCESS,
      path: path,
    };
  }

  handle_fd_fdstat_get(fd) {
    if (!this.fds.has(fd)) {
      return WASI.errno.EBADF;
    }

    // This func only operates on dirs.
    const path = this.fds.get(fd);
    if (!path.endsWith('/')) {
      return WASI.errno.ENOTDIR;
    }

    return {
      filetype: WASI.filetype.DIRECTORY,
      rights_base: BigInt(0xffffffffff),
      rights_inheriting: BigInt(0xffffffffff),
    };
  }

  handle_fd_prestat_dir_name(fd) {
    if (!this.fds.has(fd)) {
      return {ret: WASI.errno.EBADF};
    }

    // This func only operates on dirs.
    const path = this.fds.get(fd);
    if (!path.endsWith('/')) {
      return {ret: WASI.errno.ENOTDIR};
    }

    return {
      ret: WASI.errno.ESUCCESS,
      path: path,
    };
  }

  handle_fd_write(fd, buf) {
    this.term.innerText += this.td.decode(buf, {stream: true});
    return WASI.errno.ESUCCESS;
  }

  handle_path_open(dirfd, dirflags, path, o_flags, fs_rights_base,
                   fs_rights_inheriting, fs_flags) {
    if (!this.fds.has(dirfd)) {
      return WASI.errno.EBADF;
    }

    const dirpath = this.fds.get(dirfd);
    if (!dirpath.endsWith('/')) {
      return WASI.errno.ENOTDIR;
    }
    this.debug(`  dirpath = "${dirpath}"`);

    const fd = this.fds.next();
    this.fds.set(fd, dirpath + path);
    this.debug(`  -> fd=${fd} path="${dirpath + path}"`);
    return {fd};
  }
}

export class RemoteReceiverWasiUnstable extends DirectWasiUnstable { // SyscallHandler.Base {
  constructor(...args) {
    super(...args);
    this.term = document.getElementById('terminal');
    this.td = new TextDecoder();
  }

  handle_fd_write(fd, buf) {
    this.term.innerText += this.td.decode(buf, {stream: true});
    return WASI.errno.ESUCCESS;
  }

  handle_random_get(sab) {
    // The crypto calls cannot operate on shared memory, so an additional copy
    // to a non-shared type is required. Other types of syscall will be able to
    // operate directly on the memory supplied.
    // https://github.com/w3c/webcrypto/issues/213
    const bytes = new Uint8Array(sab);
    const temp = new Uint8Array(bytes.length);
    crypto.getRandomValues(temp);
    bytes.set(temp);
    return WASI.errno.ESUCCESS;
  }
}
