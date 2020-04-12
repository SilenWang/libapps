// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Scatter/gather buffer implementation.
 */

/**
 * A buffer using the scatter/gather pattern.
 */
nassh.buffer.ScatGat = class extends nassh.buffer.Interface {
  /** @inheritDoc */
  constructor(autoack = false) {
    super(autoack);
    this.queue_ = {};
    this.writePos_ = 0;
    this.readPos_ = 0;
    this.readOffset_ = 0;
    this.ackPos_ = 0;
    this.ackOffset_ = 0;
  }

  /** @inheritDoc */
  write(buffer) {
    const u8 = new Uint8Array(buffer);
    this.queue_[this.writePos_++] = u8;
    this.unreadCount_ += u8.length;
  }

  /** @inheritDoc */
  read(length) {
    let written = 0;
    const ret = new Uint8Array(length);

    while (written < length && this.readPos_ in this.queue_) {
      const output = ret.subarray(written);
      const curr = this.queue_[this.readPos_];
      const input = curr.subarray(
          this.readOffset_, this.readOffset_ + output.length);
      output.set(input);
      written += input.length;
      if (input.length + this.readOffset_ === curr.length) {
        ++this.readPos_;
        this.readOffset_ = 0;
      } else {
        this.readOffset_ += input.length;
      }
    }

    if (this.autoack_) {
      while (this.ackPos_ < this.readPos_) {
        delete this.queue_[this.ackPos_++];
      }
      this.ackOffset_ = this.readOffset_;
    }

    this.unreadCount_ -= written;
    return ret.subarray(0, written);
  }

  /** @inheritDoc */
  ack(length) {
    let acked = 0;
    while (acked < length) {
      const curr = this.queue_[this.ackPos_];
      if (!curr) {
        break;
      }
      const togo = length - acked;
      if (curr.length - this.ackOffset_ <= togo) {
        acked += curr.length - this.ackOffset_;
        delete this.queue_[this.ackPos_++];
        this.ackOffset_ = 0;
      } else {
        acked += togo;
        this.ackOffset_ += togo;
      }
    }
  }
};
