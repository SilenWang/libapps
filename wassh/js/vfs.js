// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Filesystem core APIs.
 * @suppress {moduleLoad}
 */

import {WASI} from '../../wasi-js-bindings/index.js';

/**
 * An abstraction for registering a handler for paths.
 *
 * This just contects the filesystem names (e.g. "/dev/null") with the class
 * that will handle actual filesystem operations on it.
 */
export class PathHandler {
  /**
   * @param {string} path The absolute path in the filesystem for this handler.
   * @param {!WASI_t.filetype=} filetype The WASI filetype.
   * @param {!typeof PathHandle=} handleCls The PathHandle class for handling
   *     open events.
   */
  constructor(path, filetype = WASI.filetype.UNKNOWN, handleCls = PathHandle) {
    this.path = path;
    this.filetype = filetype;
    this.handleCls = handleCls;
  }

  /**
   * @param {string} path
   * @param {!WASI_t.fdflags} fs_flags
   * @param {!WASI_t.oflags} o_flags
   * @return {!Promise<!PathHandle>}
   */
  async open(path, fs_flags, o_flags) {
    if (path !== this.path) {
      return WASI.errno.ENOTDIR;
    }
    const ret = new this.handleCls(this.path, this.filetype);
    await ret.init();
    return ret;
  }

  /**
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#filestat
   * @return {!WASI_t.filestat}
   */
  stat() {
    return /** @type {!WASI_t.filestat} */ ({
      filetype: this.filetype,
    });
  }
}

/**
 * An abstraction for an open file handle.
 */
export class PathHandle {
  constructor(path, filetype = WASI.filetype.UNKNOWN) {
    this.path = path;
    this.pos = 0n;
    this.filetype = filetype;
  }

  async init() {}

  async close() {}

  /**
   * @param {!TypedArray} buf
   * @return {!Promise<!WASI_t.errno|{nwritten: number}>}
   */
  async write(buf) {
    return WASI.errno.EBADF;
  }

  /**
   * @param {!TypedArray} buf
   * @param {number|bigint} offset
   * @return {!Promise<!WASI_t.errno|{nwritten: number}>}
   */
  async pwrite(buf, offset) {
    return WASI.errno.EBADF;
  }

  /**
   * @param {number} length
   * @return {!Promise<!WASI_t.errno|
   *                   {buf: !Uint8Array, nread: number}|
   *                   {buf: !Uint8Array}|
   *                   {nread: number}>}
   */
  async read(length) {
    return WASI.errno.EBADF;
  }

  /**
   * @param {number} length
   * @param {number|bigint} offset
   * @return {!Promise<!WASI_t.errno|
   *                   {buf: !Uint8Array, nread: number}|
   *                   {buf: !Uint8Array}|
   *                   {nread: number}>}
   */
  async pread(length, offset) {
    return WASI.errno.EBADF;
  }

  /**
   * @return {!WASI_t.errno|{offset: (number|bigint)}}
   */
  tell() {
    return {offset: this.pos};
  }

  /**
   * @param {number|bigint} offset
   * @param {!WASI_t.whence} whence
   * @return {!WASI_t.errno|{newoffset: bigint}}
   */
  seek(offset, whence) {
    return WASI.errno.EBADF;
  }

  /**
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#fdstat
   * @return {!WASI_t.fdstat|!Object}
   */
  stat() {
    return {
      fs_filetype: this.filetype,
      fs_flags: 0,
    };
  }
}

export class FileHandler extends PathHandler {}

export class FileHandle extends PathHandle {
  constructor(path, type = WASI.filetype.REGULAR_FILE) {
    super(path, type);
    this.data = new Uint8Array(0);
  }

  /** @override */
  async write(buf) {
    buf = new Uint8Array(buf);
    const ret = this.pwrite(buf, this.pos);
    this.pos += BigInt(buf.byteLength);
    return ret;
  }

  /** @override */
  async pwrite(buf, offset) {
    buf = new Uint8Array(buf);
    offset = Number(offset);
    if (this.data.length < offset + buf.length) {
      const data = new Uint8Array(offset + buf.length);
      data.set(this.data);
      this.data = data;
    }
    this.data.set(buf, offset);
    return {nwritten: buf.length};
  }

  /** @override */
  async read(length) {
    const ret = await this.pread(length, this.pos);
    this.pos += BigInt(ret.buf.length);
    return ret;
  }

  /** @override */
  async pread(length, offset) {
    length = Number(length);
    offset = Number(offset);
    return {buf: this.data.subarray(offset, offset + length)};
  }

  /** @override */
  tell() {
    return {offset: this.pos};
  }

  /** @override */
  seek(offset, whence) {
    let newoffset;
    switch (whence) {
      case WASI.whence.SET:
        newoffset = BigInt(offset);
        break;
      case WASI.whence.CUR:
        newoffset = this.pos + BigInt(offset);
        break;
      case WASI.whence.END:
        newoffset = BigInt(this.data.length + Number(offset));
        break;
      default:
        // Higher layers handled this, but make closure happy.
        return WASI.errno.EINVAL;
    }

    if (newoffset < 0) {
      return WASI.errno.EINVAL;
    }

    if (newoffset > this.data.length) {
      // If seeking beyond the end, zero pad it.
      const data = new Uint8Array(Number(newoffset));
      data.set(this.data);
      this.data = data;
    }

    this.pos = newoffset;
    return {newoffset: this.pos};
  }
}

export class DirectoryHandler extends PathHandler {
  constructor(path, type = WASI.filetype.DIRECTORY,
              handleCls = DirectoryHandle) {
    super(path, type, handleCls);
  }

  /** @override */
  async open(path, fs_flags, o_flags) {
    if (path !== this.path) {
      const ret = new FileHandle(path);
      await ret.init();
      return ret;
    }
    return PathHandler.prototype.open.call(this, path, fs_flags, o_flags);
  }
}

export class DirectoryHandle extends PathHandle {
  constructor(path) {
    super(path, WASI.filetype.DIRECTORY);
  }

  /** @override */
  async write(buf) {
    return WASI.errno.EISDIR;
  }

  /** @override */
  async pwrite(buf, offset) {
    return WASI.errno.EISDIR;
  }

  /** @override */
  async read(length) {
    return WASI.errno.EISDIR;
  }
}

/**
 * A directory handler backed by indexeddb-fs.
 */
export class IndexeddbFsDirectoryHandler extends DirectoryHandler {
  /**
   * @override
   * @param {string} path
   * @param {?IndexeddbFs} fileSystem
   */
  constructor(path, fileSystem) {
    super(path, WASI.filetype.DIRECTORY, IndexeddbFsDirectoryHandle);
    this.fs_ = fileSystem;
  }

  /** @override */
  async open(path, fs_flags, o_flags) {
    if (path !== this.path) {
      let details = null;
      try {
        details = await this.fs_.details(path);
      } catch (e) { /**/ }
      const exists = (details !== null);
      let doTruncate = (exists && o_flags & WASI.oflags.TRUNC);

      // Make sure directory settings match.
      if (o_flags & WASI.oflags.DIRECTORY) {
        if (!exists) {
          return WASI.oflags.EEXIST;
        } else if (details.type !== 'directory') {
          return WASI.oflags.ENOTDIR;
        }
      } else {
        if (exists && details.type === 'directory') {
          return WASI.oflags.EISDIR;
        }
      }

      // Make sure create settings match.
      if (o_flags & WASI.oflags.CREAT) {
        if (o_flags & WASI.oflags.EXCL) {
          // File cannot yet exist.
          if (exists) {
            return WASI.errno.EEXIST;
          }
        }

        // If file doesn't exist yet, create a stub file.
        if (!exists) {
          doTruncate = true;
        }
      } else {
        // File must exist.
        if (!exists) {
          return WASI.errno.ENOENT;
        }
      }

      // Handle truncation.
      if (doTruncate) {
        await this.fs_.writeFile(path, '');
      }

      const ret = new IndexeddbFsFileHandle(path, this.fs_);
      await ret.init();
      if (fs_flags & WASI.fdflags.APPEND) {
        ret.seek(0, WASI.whence.END);
      }
      return ret;
    }
    return PathHandler.prototype.open.call(this, path, fs_flags, o_flags);
  }
}

/**
 * A directory handle backed by indexeddb-fs.
 */
export class IndexeddbFsDirectoryHandle extends DirectoryHandle {
}

/**
 * An open file handle backed by indexeddb-fs.
 */
export class IndexeddbFsFileHandle extends FileHandle {
  constructor(path, fileSystem) {
    super(path, WASI.filetype.REGULAR_FILE);
    this.fs_ = fileSystem;
  }

  /** @override */
  async init() {
    const str = await this.fs_.readFile(this.path);
    const te = new TextEncoder();
    this.data = te.encode(str);
  }

  /** @override */
  async close() {
    const td = new TextDecoder();
    await this.fs_.writeFile(this.path, td.decode(this.data));
  }
}

export class CwdHandler extends DirectoryHandler {
  constructor(target) {
    // NB: This has to be '.' so the WASI layers can find the cwd node.
    // TODO(vapier): Check this is true and document properly.
    super('.');
    // TODO(vapier): Figure out relationship between path & target.
    this.target = target;
  }

  /**
   * @suppress {checkTypes}
   * @override
   */
  async open(path, fs_flags, o_flags) {
    const ret = await DirectoryHandler.prototype.open.call(
        this, path, fs_flags, o_flags);
    ret.target = this.target;
    return ret;
  }
}

export class DevNullHandler extends PathHandler {
  constructor(path = '/dev/null', filetype = WASI.filetype.CHARACTER_DEVICE,
              handleCls = DevNullHandle) {
    super(path, filetype, handleCls);
  }
}

export class DevNullHandle extends PathHandle {
  /** @override */
  async write(buf) {
    return {nwritten: buf.length};
  }

  /** @override */
  async pwrite(buf, offset) {
    return {nwritten: buf.length};
  }

  /** @override */
  async read(length) {
    return {nread: 0};
  }

  /** @override */
  async pread(length, offset) {
    return {nread: 0};
  }

  /** @override */
  seek(offset, whence) {
    return {newoffset: 0n};
  }
}

class PathMap extends Map {
}

/**
 */
class FdMap extends Map {
  constructor() {
    super();
    this.next_ = 0;
  }

  open(handle) {
    const fd = this.next();
    this.set(fd, handle);
    return fd;
  }

  dup(oldfd) {
    const handle = this.get(oldfd);
    if (handle === undefined) {
      return false;
    }

    // NB: Not quite right.
    return this.open(handle);
  }

  dup2(oldfd, newfd) {
    const handle = this.get(oldfd);
    if (handle === undefined) {
      return false;
    }

    if (oldfd === newfd) {
      return true;
    }

    const oldhandle = this.get(newfd);
    if (oldhandle !== undefined) {
      oldhandle.close();
    }

    // NB: Not quite right.
    this.set(newfd, handle);
    return true;
  }

  next() {
    while (1) {
      const fd = this.next_++;
      if (!this.has(fd)) {
        return fd;
      }
    }
  }
}

/**
 * The main virtual filesystem instance.
 *
 * This glues all the worlds together.
 */
export class VFS {
  constructor({trace = false}) {
    this.fds_ = new FdMap();
    this.paths_ = new PathMap();
    this.trace_ = trace;
  }

  debug(...args) {
    console.log(...args);
  }

  initStdio(handle) {
    const fd = this.openHandle(handle);
    this.fds_.dup2(fd, 0);
    this.fds_.dup2(fd, 1);
    this.fds_.dup2(fd, 2);
    if (fd > 2) {
      this.close(fd);
    }
  }

  addHandler(handler) {
    this.paths_.set(handler.path, handler);
  }

  getFileHandle(fd) {
    return this.fds_.get(fd);
  }

  stat(path) {
    const handler = this.paths_.get(path);
    if (!handler) {
      return WASI.errno.ENOENT;
    }
    return handler.stat();
  }

  openHandle(handle) {
    return this.fds_.open(handle);
  }

  /**
   * @param {string} path
   * @param {!WASI_t.fdflags} fs_flags
   * @param {!WASI_t.oflags} o_flags
   * @return {!Promise<!WASI_t.errno|{fd: number}>}
   */
  async open(path, fs_flags, o_flags) {
    let handler = this.paths_.get(path);
    if (!handler) {
      // Let the parent directory handle it.
      const parts = path.split('/');
      let parent = '/';
      for (let i = 0; i < parts.length - 1; ++i) {
        if (i > 1) {
          parent += '/';
        }
        parent += parts[i];
        if (this.paths_.has(parent)) {
          handler = this.paths_.get(parent);
        }
      }

      if (!handler) {
        return WASI.errno.ENOENT;
      }
    }

    const handle = await handler.open(path, fs_flags, o_flags);
    if (typeof handle === 'number') {
      return handle;
    }
    const fd = this.openHandle(handle);
    return {fd};
  }

  /**
   * @param {!WASI_t.fd} dfd
   * @param {!WASI_t.lookupflags} dirflags
   * @param {string} path
   * @param {!WASI_t.fdflags} fs_flags
   * @param {!WASI_t.oflags} o_flags
   * @return {!Promise<!WASI_t.errno|{fd: number}>}
   */
  async openat(dfd, dirflags, path, fs_flags, o_flags) {
    let dirpath = '';
    if (path[0] !== '/') {
      let dfh = this.getFileHandle(dfd);
      if (dfh === undefined) {
        return WASI.errno.EBADF;
      }

      if (dfh.filetype !== WASI.filetype.DIRECTORY) {
        return WASI.errno.ENOTDIR;
      }
      if (dfh.path === '.') {
        dfh = this.paths_.get(dfh.target);
      }
      dirpath = dfh.path;
    }

    return this.open(dirpath + path, fs_flags, o_flags);
  }

  close(fd) {
    const fh = this.getFileHandle(fd);
    if (fh !== undefined) {
      this.fds_.delete(fd);
      fh.close();
      return WASI.errno.ESUCCESS;
    } else {
      return WASI.errno.EBADF;
    }
  }

  dup(oldfd) {
    const fd = this.fds_.dup(oldfd);
    if (fd === false) {
      return WASI.errno.EBADF;
    }
    return {fd};
  }

  dup2(oldfd, newfd) {
    return this.fds_.dup2(oldfd, newfd) ?
        WASI.errno.ESUCCESS : WASI.errno.EBADF;
  }
}
