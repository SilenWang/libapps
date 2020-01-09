import * as WASI from './wasi.js';
import {SyscallLock} from './syscall_lock.js';

class FdMap extends Map {
  constructor() {
    super([
      [0, '/dev/stdin'],
      [1, '/dev/stdout'],
      [2, '/dev/stderr'],
      // WASI requires the pre-opened paths start at 3.
      [3, '/'],
    ]);
    this.next_ = 50;
  }

  next() {
    return this.next_++;
  }
}

class WasiDataView extends DataView{
  constructor(buf){
    super(buf);
  }

  setUint64(offset, value, endian){
    this.setUint32(offset, value, endian);
    this.setUint32(offset + 4, value / 0x100000000, endian);
  }
}

export class FileSystem{
  constructor(){
    this.sab = new SharedArrayBuffer(SyscallLock.MIN_SIZE_BYTES);
    this.lock = new SyscallLock(this.sab);

    this.fs = undefined;
    this.fs_max_size = 10 * 1024 * 1024;

    this.fds = new FdMap();
  }

  inbound(e){
    console.log('FileSystem: Message received from main script');
    console.log(`passed data is ${e.data}`);

    let target_function = e.data.name;
    let target_params = e.data.params;

    let f = this[target_function];
    let retcode = WASI.errno.ENOSYSCALL;
    if(f){
      retcode = f.apply(this, target_params);
    }

    this.lock.set_retcode(retcode);
    this.lock.unlock();
  }

  init(){
    let success = function(e){
      this.fs = e;
      this.lock.unlock();
    }.bind(this);

    let failure = function(e){
      throw new Error("Unable to access persistent filesystem");
    };

    webkitRequestFileSystem(PERSISTENT, this.fs_max_size,  success, failure);
  }

  fd_prestat_get(fd, buf) {
    console.log(`fd_prestat_get(${fd}, ${buf})`);

    if (!this.fds.has(fd)) {
      return WASI.errno.EBADF;
    }

    // This func only operates on dirs.
    const path = this.fds.get(fd);
    if (!path.endsWith('/')) {
      return WASI.errno.ENOTDIR;
    }


    const dv = new WasiDataView(buf.buffer);
    dv.setUint8(0, 0 /*__WASI_PREOPENTYPE_DIR*/, true);

    // NB: This doesn't handle non-ASCII correctly.
    dv.setUint32(4, path.length, true);

    return WASI.errno.ESUCCESS;
  }

  fd_prestat_dir_name(fd, path_buf) {
    console.log(`fd_prestat_dir_name(${fd}, ${path_buf})`);

    if (!this.fds.has(fd)) {
      return WASI.errno.EBADF;
    }

    // This func only operates on dirs.
    const path = this.fds.get(fd);
    if (!path.endsWith('/')) {
      return WASI.errno.ENOTDIR;
    }

    const buf = new Uint8Array(path_buf);
    const te = new TextEncoder();
    te.encodeInto(path, buf);
    path_buf.set(buf);

    return WASI.errno.ESUCCESS;
  }

  fd_fdstat_get(fd, buf) {
    console.log(`fd_fdstat_get(${fd}, ${buf})`);

    if (!this.fds.has(fd)) {
      return WASI.errno.EBADF;
    }

    // This func only operates on dirs.
    const path = this.fds.get(fd);
    if (!path.endsWith('/')) {
      return WASI.errno.ENOTDIR;
    }

    const dv = new WasiDataView(buf.buffer);
//    const dv = this.getView_(buf, 24);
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
    dv.setUint64(8, 0xffffffffff, true);
    dv.setUint64(16, 0xffffffffff, true);
    return WASI.errno.ESUCCESS;
  }

  fd_close(...args) {
    console.log(`fd_close(${args})`);
    return WASI.errno.ENOSYS;
  }

  fd_seek(...args) {
    console.log(`fd_seek(${args})`);
    return WASI.errno.ENOSYS;
  }

  fd_sync(fd) {
    console.log(`fd_sync(${fd})`);
    return WASI.errno.ESUCCESS;
  }

  fd_write(fd, iovs, iovs_len, nwritten) {
    console.log(`fd_write(${fd}, ${iovs}, ${iovs_len})`);
    //const fn = fd == 1 ? console.error : console.info;
    let ret = 0;
    for (let i = 0; i < iovs_len; ++i) {
      const dv = this.getView_(iovs + (8 * i), 8);
      const bufptr = dv.getUint32(0, true);
      const buflen = dv.getUint32(4, true);
      const buf = this.getMem_(bufptr, bufptr + buflen);
      const td = new TextDecoder();
      console.log(`  {buf=${buf}, len=${buflen}}`);
      this.runtime.io.write(td.decode(buf));
      ret += buflen;
    }
    const dvWritten = this.getView_(nwritten, 4);
    dvWritten.setUint32(0, ret, true);
    return WASI.errno.ESUCCESS;
  }

  fd_filestat_get(fd, statbuf) {
    if (!this.fds.has(fd)) {
      return WASI.errno.EBADF;
    }


    console.log(`fd_filestat_get(${fd}, ${statbuf})`);
    return WASI.errno.ENOSYS;
  }

  fd_fdstat_set_flags(...args) {
    console.log(`fd_fdstat_set_flags(${args})`);
    return WASI.errno.ENOSYS;
  }

  fd_read(fd, iovs, iovs_len, nread) {
    console.log(`fd_read(${fd}, ${iovs}, ${iovs_len}, ${nread})`);
    const dv = this.getView_(nread, 4);
    dv.setUint32(0, 0, true);
    return WASI.errno.ENOSYS;
  }

  path_open(dirfd, dirflags, pathptr, path_len, o_flags,
                fs_rights_baseLo, fs_rights_baseHi,
                fs_rights_inheritingLo, fs_rights_inheritingHi,
                fs_flags, fdptr) {
    console.log(`path_open(${dirfd}, ${dirflags}, ${pathptr}, ${path_len}, ` +
          `${o_flags}, ...${fs_rights_baseLo}, ...${fs_rights_inheritingLo}, ` +
          `${fs_flags}, ${fdptr})`);

    if (!this.fds.has(dirfd)) {
      return WASI.errno.EBADF;
    }

    const dirpath = this.fds.get(dirfd);
    if (!dirpath.endsWith('/')) {
      return WASI.errno.ENOTDIR;
    }

    const buf = this.getMem_(pathptr, pathptr + path_len);
    const td = new TextDecoder();
    const path = td.decode(buf);
    console.log(`  path=${path}`);
    const fd = this.fds.next();
    const dv = this.getView_(fdptr, 4);
    dv.setUint32(0, fd, true);
    this.fds.set(fd, dirpath + path);

    return WASI.errno.ESUCCESS;
  }

  path_create_directory(...args) {
    console.log(`path_create_directory(${args})`);
    return WASI.errno.ENOSYS;
  }

  path_link(...args) {
    console.log(`path_link(${args})`);
    return WASI.errno.ENOSYS;
  }

  path_unlink_file(...args) {
    console.log(`path_unlink_file(${args})`);
    return WASI.errno.ENOSYS;
  }

  path_rename(...args) {
    console.log(`path_rename(${args})`);
    return WASI.errno.ENOSYS;
  }

  path_filestat_get(...args) {
    console.log(`path_filestat_get(${args})`);
    return WASI.errno.ENOSYS;
  }

  path_remove_directory(...args) {
    console.log(`path_remove_directory(${args})`);
    return WASI.errno.ENOSYS;
  }

  fd_readdir(...args) {
    console.log(`fd_readdir(${args})`);
    return WASI.errno.ENOSYS;
  }

}
