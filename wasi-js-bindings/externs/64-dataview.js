// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview DataView supporting WASI structures.
 */

/**
 * DataView with methods for working with WASI structures.
 *
 * @interface
 */
class WasiViewInterface {
  /**
   * Read a dirent structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#-dirent-struct
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   * @return {!WASI_t.dirent}
   */
  getDirent(byteOffset, littleEndian = false) {}

  /**
   * Write a dirent structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#-dirent-struct
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {!WASI_t.dirent} value The structure to write.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   */
  setDirent(byteOffset, value, littleEndian = false) {}

  /**
   * Read an event structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#event
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   * @return {!WASI_t.event}
   */
  getEvent(byteOffset, littleEndian = false) {}

  /**
   * Write an event structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#event
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {!WASI_t.event} value The structure to write.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   */
  setEvent(byteOffset, value, littleEndian = false) {}

  /**
   * Read an event_fd_readwrite structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#event_fd_readwrite
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   * @return {!WASI_t.event_fd_readwrite}
   */
  getEventFdReadWrite(byteOffset, littleEndian = false) {}

  /**
   * Write an event_fd_readwrite structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#event_fd_readwrite
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {!WASI_t.event_fd_readwrite} value The structure to write.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   */
  setEventFdReadWrite(byteOffset, value, littleEndian = false) {}

  /**
   * Read a fdstat structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#fdstat
   * @param {number} byteOffset Byte offset to write the structure.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   * @return {!WASI_t.fdstat}
   */
  getFdstat(byteOffset, littleEndian = false) {}

  /**
   * Write a fdstat structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#fdstat
   * @param {number} byteOffset Byte offset to write the structure.
   * @param {!WASI_t.fdstat} value The structure to write.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   */
  setFdstat(byteOffset, value, littleEndian = false) {}

  /**
   * Write a filestat structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#filestat
   * @param {number} byteOffset Byte offset to write the structure.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   * @return {!WASI_t.filestat}
   */
  getFilestat(byteOffset, littleEndian = false) {}

  /**
   * Write a filestat structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#filestat
   * @param {number} byteOffset Byte offset to write the structure.
   * @param {!WASI_t.filestat} value The structure to write.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   */
  setFilestat(byteOffset, value, littleEndian = false) {}

  /**
   * Read an iovec/ciovec structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#-iovec-struct
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#-ciovec-struct
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   * @return {!WASI_t.iovec}
   */
  getIovec(byteOffset, littleEndian = false) {}

  /**
   * Write an iovec/ciovec structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#-iovec-struct
   * @see https://github.com/WebAssembly/WASI/blob/HEAD/phases/snapshot/docs.md#-ciovec-struct
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {!WASI_t.iovec} value The structure to write.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   */
  setIovec(byteOffset, value, littleEndian = false) {}

  /**
   * Read a subscription structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/master/phases/snapshot/docs.md#subscription
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   * @return {!WASI_t.subscription}
   */
  getSubscription(byteOffset, littleEndian = false) {}

  /**
   * Write a subscription structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/master/phases/snapshot/docs.md#subscription
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {!WASI_t.subscription} value The structure to write.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   */
  setSubscription(byteOffset, value, littleEndian = false) {}

  /**
   * Read a subscription clock structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/master/phases/snapshot/docs.md#subscription_clock
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   * @return {!WASI_t.subscription_clock}
   */
  getSubscriptionClock(byteOffset, littleEndian = false) {}

  /**
   * Write a subscription clock structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/master/phases/snapshot/docs.md#subscription_clock
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {!WASI_t.subscription_clock} value The structure to write.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   */
  setSubscriptionClock(byteOffset, value, littleEndian = false) {}

  /**
   * Read a subscription fd read/write structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/master/phases/snapshot/docs.md#subscription_fd_readwrite
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   * @return {!WASI_t.subscription_fd_readwrite}
   */
  getSubscriptionFdReadWrite(byteOffset, littleEndian = false) {}

  /**
   * Write a subscription fd read/write structure.
   *
   * @see https://github.com/WebAssembly/WASI/blob/master/phases/snapshot/docs.md#subscription_fd_readwrite
   * @param {number} byteOffset Byte offset to read the structure.
   * @param {!WASI_t.subscription_fd_readwrite} value The structure to write.
   * @param {boolean=} littleEndian Whether to write as LE instead of BE.
   */
  setSubscriptionFdReadWrite(byteOffset, value, littleEndian = false) {}
}

/** @implements {WasiViewInterface} */
class WasiView extends DataView {
  getDirent(byteOffset, littleEndian = false) {}
  setDirent(byteOffset, value, littleEndian = false) {}
  getEvent(byteOffset, littleEndian = false) {}
  setEvent(byteOffset, value, littleEndian = false) {}
  getEventFdReadWrite(byteOffset, littleEndian = false) {}
  setEventFdReadWrite(byteOffset, value, littleEndian = false) {}
  getFdstat(byteOffset, littleEndian = false) {}
  setFdstat(byteOffset, value, littleEndian = false) {}
  getFilestat(byteOffset, littleEndian = false) {}
  setFilestat(byteOffset, value, littleEndian = false) {}
  getIovec(byteOffset, littleEndian = false) {}
  setIovec(byteOffset, value, littleEndian = false) {}
  getSubscription(byteOffset, littleEndian = false) {}
  setSubscription(byteOffset, value, littleEndian = false) {}
  getSubscriptionClock(byteOffset, littleEndian = false) {}
  setSubscriptionClock(byteOffset, value, littleEndian = false) {}
  getSubscriptionFdReadWrite(byteOffset, littleEndian = false) {}
  setSubscriptionFdReadWrite(byteOffset, value, littleEndian = false) {}
}
