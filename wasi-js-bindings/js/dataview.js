// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview DataView supporting WASI structures.
 */

import * as WASI from './wasi.js';

const u8 = 'Uint8';
// const s8 = 'Int8';
const u16 = 'Uint16';
// const s16 = 'Int16';
const u32 = 'Uint32';
// const s32 = 'Int32';
const u64 = 'BigUint64';
// const s64 = 'BigInt64';

/**
 * DataView with methods for working with WASI structures.
 *
 * @implements {WasiViewInterface}
 */
export class WasiView extends DataView {
  /**
   * Helper for reading out a packed structure.
   *
   * @suppress {checkTypes} Closure doesn't like the this[] lookup.
   * @param {!Object} spec A specification for the structure to process.
   * @param {number} byteOffset Byte offset into the buffer to process.
   * @param {boolean=} littleEndian The endian of this structure.
   * @return {!Object} The structure read out.
   */
  get_(spec, byteOffset, littleEndian = false) {
    const ret = {struct_size: spec.struct_size};
    for (const [name, field] of Object.entries(spec.fields)) {
      ret[name] = this[`get${field.type}`](
          byteOffset + field.offset, littleEndian);
    }
    return ret;
  }

  /**
   * Helper for writing out a packed structure.
   *
   * @suppress {checkTypes} Closure doesn't like the this[] lookup.
   * @param {!Object} spec A specification for the structure to process.
   * @param {number} byteOffset Byte offset into the buffer to process.
   * @param {!Object} value The structure to write out.
   * @param {boolean=} littleEndian The endian of this structure.
   */
  set_(spec, byteOffset, value, littleEndian = false) {
    for (const [name, field] of Object.entries(spec.fields)) {
      this[`set${field.type}`](
          byteOffset + field.offset, value[name], littleEndian);
    }
  }

  /** @override */
  getDirent(byteOffset, littleEndian = false) {
    return /** @type {!WASI_t.dirent} */ (
        this.get_(WasiView.dirent_t, byteOffset, littleEndian));
  }

  /** @override */
  setDirent(byteOffset, value, littleEndian = false) {
    this.set_(WasiView.dirent_t, byteOffset, value, littleEndian);
  }

  /** @override */
  getEvent(byteOffset, littleEndian = false) {
    return /** @type {!WASI_t.event} */ (
        this.get_(WasiView.event_t, byteOffset, littleEndian));
  }

  /** @override */
  setEvent(byteOffset, value, littleEndian = false) {
    this.set_(WasiView.event_t, byteOffset, value, littleEndian);
  }

  /** @override */
  getEventFdReadWrite(byteOffset, littleEndian = false) {
    return /** @type {!WASI_t.event_fd_readwrite} */ (
        this.get_(WasiView.event_fd_readwrite_t, byteOffset, littleEndian));
  }

  /** @override */
  setEventFdReadWrite(byteOffset, value, littleEndian = false) {
    this.set_(WasiView.event_fd_readwrite_t, byteOffset, value, littleEndian);
  }

  /** @override */
  getFdstat(byteOffset, littleEndian = false) {
    return /** @type {!WASI_t.fdstat} */ (
        this.get_(WasiView.fdstat_t, byteOffset, littleEndian));
  }

  /** @override */
  setFdstat(byteOffset, value, littleEndian = false) {
    this.set_(WasiView.fdstat_t, byteOffset, value, littleEndian);
  }

  /** @override */
  getFilestat(byteOffset, littleEndian = false) {
    return /** @type {!WASI_t.filestat} */ (
        this.get_(WasiView.filestat_t, byteOffset, littleEndian));
  }

  /** @override */
  setFilestat(byteOffset, value, littleEndian = false) {
    this.set_(WasiView.filestat_t, byteOffset, value, littleEndian);
  }

  /** @override */
  getIovec(byteOffset, littleEndian = false) {
    return /** @type {!WASI_t.iovec} */ (
        this.get_(WasiView.iovec_t, byteOffset, littleEndian));
  }

  /** @override */
  setIovec(byteOffset, value, littleEndian = false) {
    this.set_(WasiView.iovec_t, byteOffset, value, littleEndian);
  }

  /** @override */
  getSubscriptionClock(byteOffset, littleEndian = false) {
    return /** @type {!WASI_t.subscription_clock} */ (
        this.get_(WasiView.subscription_clock_t, byteOffset, littleEndian));
  }

  /** @override */
  setSubscriptionClock(byteOffset, value, littleEndian = false) {
    this.set_(WasiView.subscription_clock_t, byteOffset, value, littleEndian);
  }

  /** @override */
  getSubscriptionFdReadWrite(byteOffset, littleEndian = false) {
    return /** @type {!WASI_t.subscription_fd_readwrite} */ (
        this.get_(WasiView.subscription_fd_readwrite_t, byteOffset,
                  littleEndian));
  }

  /** @override */
  setSubscriptionFdReadWrite(byteOffset, value, littleEndian = false) {
    this.set_(WasiView.subscription_fd_readwrite_t, byteOffset, value,
              littleEndian);
  }

  /** @override */
  getSubscription(byteOffset, littleEndian = false) {
    const ret = {
      userdata: this.getBigUint64(byteOffset, littleEndian),
      u: {
        tag: /** @type {!WASI_t.eventtype} */ (this.getUint8(byteOffset + 8)),
      },
      struct_size: 48,
    };
    switch (ret.u.tag) {
      case WASI.eventtype.CLOCK:
        ret.u.clock = this.getSubscriptionClock(byteOffset + 16, littleEndian);
        break;
      case WASI.eventtype.FD_READ:
        ret.u.fd_read = this.getSubscriptionFdReadWrite(
            byteOffset + 16, littleEndian);
        break;
      case WASI.eventtype.FD_WRITE:
        ret.u.fd_write = this.getSubscriptionFdReadWrite(
            byteOffset + 16, littleEndian);
        break;
      default:
        throw new Error(`Unknown tag ${ret.u.tag}`);
    }
    return ret;
  }

  /** @override */
  setSubscription(byteOffset, value, littleEndian = false) {
//    this.set_(WasiView.subscription_t, byteOffset, value, littleEndian);
  }
}

/*
 * Move all these structures to class fields once JS supports it:
 * https://github.com/tc39/proposal-class-fields
 */

/*
 * typedef struct __wasi_dirent_t {
 *   __wasi_dircookie_t d_next;  u64
 *   __wasi_inode_t d_ino;       u64
 *   uint32_t d_namlen;          u32
 *   __wasi_filetype_t d_type;   u8
 *   <pad>                       u8
 *   <pad>                       u16
 * } __wasi_dirent_t;
 */
WasiView.dirent_t = {
  fields: {
    d_next: {offset: 0, type: u64},
    d_ino: {offset: 8, type: u64},
    d_namlen: {offset: 16, type: u32},
    d_type: {offset: 20, type: u8},
  },
  struct_size: 24,
};

/*
 * typedef struct __wasi_event_t {
 *   __wasi_userdata_t userdata;                u64
 *   __wasi_errno_t error;                      u16
 *   __wasi_eventtype_t type;                   u8
 *   <pad>                                      u8+u32
 *   __wasi_event_fd_readwrite_t fd_readwrite;  u64+u16
 * } __wasi_event_t;
 */
WasiView.event_t = {
  fields: {
    userdata: {offset: 0, type: u64},
    error: {offset: 8, type: u16},
    type: {offset: 10, type: u8},
    fd_readwrite: {offset: 16, type: 'EventFdReadWrite'},
  },
  struct_size: 32,
};

/*
 * typedef struct __wasi_event_fd_readwrite_t {
 *   __wasi_filesize_t nbytes;     u64
 *   __wasi_eventrwflags_t flags;  u16
 * } __wasi_event_fd_readwrite_t;
 */
WasiView.event_fd_readwrite_t = {
  fields: {
    nbytes: {offset: 0, type: u64},
    flags: {offset: 8, type: u16},
  },
  struct_size: 16,
};

/*
 * typedef struct __wasi_fdstat_t {
 *   __wasi_filetype_t fs_filetype;         u8
 *   <pad>                                  u8
 *   __wasi_fdflags_t fs_flags;             u16
 *   <pad>                                  u32
 *   __wasi_rights_t fs_rights_base;        u64
 *   __wasi_rights_t fs_rights_inheriting;  u64
 * } __wasi_fdstat_t;
 */
WasiView.fdstat_t = {
  fields: {
    fs_filetype: {offset: 0, type: u8},
    fs_flags: {offset: 2, type: u16},
    fs_rights_base: {offset: 8, type: u64},
    fs_rights_inheriting: {offset: 16, type: u64},
  },
  struct_size: 24,
};

/*
 * typedef struct __wasi_filestat_t {
 *   __wasi_device_t dev;         u64
 *   __wasi_inode_t ino;          u64
 *   __wasi_filetype_t filetype;  u8
 *   <pad>                        u8
 *   __wasi_linkcount_t nlink;    u64
 *   __wasi_filesize_t size;      u64
 *   __wasi_timestamp_t atim;     u64
 *   __wasi_timestamp_t mtim;     u64
 *   __wasi_timestamp_t ctim;     u64
 * } __wasi_filestat_t;
 */
WasiView.filestat_t = {
  fields: {
    dev: {offset: 0, type: u64},
    ino: {offset: 8, type: u64},
    filetype: {offset: 16, type: u8},
    nlink: {offset: 24, type: u64},
    size: {offset: 32, type: u64},
    atim: {offset: 40, type: u64},
    mtim: {offset: 48, type: u64},
    ctim: {offset: 56, type: u64},
  },
  struct_size: 64,
};

/*
 * typedef struct __wasi_iovec_t {
 *   void *buf;       u32
 *   size_t buf_len;  u32
 * } __wasi_iovec_t;
 */
WasiView.ciovec_t =
WasiView.iovec_t = {
  fields: {
    buf: {offset: 0, type: u32},
    buf_len: {offset: 4, type: u32},
  },
  struct_size: 8,
};

/*
 * typedef struct __wasi_subscription_clock_t {
 *   __wasi_clockid_t id;           u32
 *   <pad>                          u32
 *   __wasi_timestamp_t timeout;    u64
 *   __wasi_timestamp_t precision;  u64
 *   __wasi_subclockflags_t flags;  u16
 * } __wasi_subscription_clock_t;
 */
WasiView.subscription_clock_t = {
  fields: {
    id: {offset: 0, type: u32},
    timeout: {offset: 8, type: u64},
    precision: {offset: 16, type: u64},
    flags: {offset: 24, type: u16},
  },
  struct_size: 32,
};

/*
 * typedef struct __wasi_subscription_fd_readwrite_t {
 *   __wasi_fd_t file_descriptor;  u32
 * } __wasi_subscription_fd_readwrite_t;
 */
WasiView.subscription_fd_readwrite_t = {
  fields: {
    file_descriptor: {offset: 0, type: u32},
  },
  struct_size: 4,
};
