// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview nassh.Buffer tests.
 */

describe('nassh_buffer_tests.js', () => {

/**
 * Check behavior of empty buffers.
 */
it('buffer-empty', () => {
  const buffer = new nassh.Buffer();

  // No data available.
  assert.equal(0, buffer.getQueuedBytes());
  // Read data that doesn't exist.
  const data = buffer.read(100);
  // The buffer should be empty.
  assert.equal(0, data.length);
  assert.deepStrictEqual(new Uint8Array(0), data);
  // Internal length should be still be zero.
  assert.equal(0, buffer.getQueuedBytes());
  // Acking data that doesn't exist shouldn't confuse it.
  buffer.ack(10);
  assert.equal(0, buffer.getQueuedBytes());
});

/**
 * Check autoacking behavior.
 */
it('buffer-autoack', () => {
  const buffer = new nassh.Buffer(true);

  // Write some data to the buffer.
  buffer.write(new Uint8Array([1, 2]));
  buffer.write(new Uint8Array([3]));
  // Make sure our counters are correct.
  assert.equal(3, buffer.getQueuedBytes());
  assert.equal(3, buffer.queued_.length);

  // Read out a byte and check the counters.
  let data = buffer.read(1);
  assert.deepStrictEqual(new Uint8Array([1]), data);
  assert.equal(2, buffer.getQueuedBytes());
  assert.equal(2, buffer.queued_.length);

  // Read out the rest of the data and check the counters.
  data = buffer.read(2);
  assert.deepStrictEqual(new Uint8Array([2, 3]), data);
  assert.equal(0, buffer.getQueuedBytes());
  assert.equal(0, buffer.queued_.length);
});

/**
 * Check manual acking behavior.
 */
it('buffer-manual-ack', () => {
  const buffer = new nassh.Buffer();

  // Write some data to the buffer.
  buffer.write(new Uint8Array([5, 6, 7]));
  assert.equal(3, buffer.getQueuedBytes());

  // Read it out and verify the ack counts.
  buffer.read(1);
  assert.equal(2, buffer.getQueuedBytes());
  assert.equal(3, buffer.queued_.length);

  // Read out the rest of the data and check the counters.
  buffer.read(2);
  assert.equal(0, buffer.getQueuedBytes());
  assert.equal(3, buffer.queued_.length);

  // Check ack handling.
  buffer.ack(1);
  assert.equal(2, buffer.queued_.length);
  buffer.ack(2);
  assert.equal(0, buffer.queued_.length);
});

/**
 * Check automatic buffer growing.
 */
it('buffer-grow', () => {
  const buffer = new nassh.Buffer();
  const basesize = buffer.buffer_.byteLength;

  // Fill the buffer.
  buffer.write(new Uint8Array(basesize).fill(10));
  assert.equal(basesize, buffer.getQueuedBytes());
  assert.equal(basesize, buffer.buffer_.byteLength);

  // Add some more data and check the growth.
  buffer.write(new Uint8Array([1, 2, 3]));
  assert.equal(basesize + 1024, buffer.buffer_.byteLength);

  // Read out most data to verify buffer doesn't move.
  assert.deepStrictEqual(new Uint8Array(basesize).fill(10),
                         buffer.read(basesize));
  assert.equal(basesize + 1024, buffer.buffer_.byteLength);
  assert.equal(3, buffer.getQueuedBytes());

  // Write some more data to check more growth.
  buffer.write(new Uint8Array(1024).fill(20));
  assert.equal(1027, buffer.getQueuedBytes());
  assert.equal(basesize + 2048, buffer.buffer_.byteLength);

  // Read out all the data.
  assert.deepStrictEqual(new Uint8Array([1, 2, 3]), buffer.read(3));
  assert.deepStrictEqual(new Uint8Array(1024).fill(20), buffer.read(1024));

  // Counters shouldn't change even as we ack.
  assert.equal(basesize + 2048, buffer.buffer_.byteLength);
  buffer.ack(basesize + 1027);
  assert.equal(basesize + 2048, buffer.buffer_.byteLength);
  assert.equal(0, buffer.readCount_);
});

});
