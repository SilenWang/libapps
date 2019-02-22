// Copyright 2018 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview SFTP utility tests.
 */

nassh.sftp.packets.Tests = new lib.TestManager.Suite('nassh.sftp.packets.Tests');

/**
 * Packet constructor & basic API test.
 */
nassh.sftp.packets.Tests.addTest('sftpPacket', function(result, cx) {
  let packet = new nassh.sftp.Packet();
  result.assertEQ(0, packet.offset_);
  result.assertEQ(0, packet.getLength());
  result.assertEQ('', packet.toString());
  let ret = packet.toArrayBuffer();
  result.assert(ret instanceof ArrayBuffer);
  result.assertEQ(new Uint8Array([]), new Uint8Array(ret));
  result.assertEQ(true, packet.eod());

  packet = new nassh.sftp.Packet(lib.codec.stringToCodeUnitArray('abc'));
  result.assertEQ(0, packet.offset_);
  result.assertEQ(3, packet.getLength());
  result.assertEQ('abc', packet.toString());
  result.assertEQ(new Uint8Array([97, 98, 99]), packet.toByteArray());
  result.assertEQ(false, packet.eod());

  result.pass();
});

/**
 * Checks for adding uint8's.
 */
nassh.sftp.packets.Tests.addTest('sftpPacketSetUint8', function(result, cx) {
  const packet = new nassh.sftp.Packet();

  // Start with a NUL byte.
  packet.setUint8(0);
  result.assertEQ(1, packet.getLength());
  result.assertEQ(new Uint8Array([0x00]), packet.toByteArray());

  // Then some more edge case bytes.
  packet.setUint8(127);
  packet.setUint8(255);
  result.assertEQ(3, packet.getLength());
  result.assertEQ(new Uint8Array([0x00, 0x7f, 0xff]), packet.toByteArray());

  // Then a value that's too large for uint8.
  packet.setUint8(0xabcdef);
  result.assertEQ(4, packet.getLength());
  result.assertEQ(new Uint8Array([0x00, 0x7f, 0xff, 0xef]),
                  packet.toByteArray());

  result.pass();
});

/**
 * Checks for adding uint32's.
 */
nassh.sftp.packets.Tests.addTest('sftpPacketSetUint32', function(result, cx) {
  const packet = new nassh.sftp.Packet();

  // Start with a NUL byte.
  packet.setUint32(0);
  result.assertEQ(4, packet.getLength());
  result.assertEQ(new Uint8Array([0x00, 0x00, 0x00, 0x00]),
                  packet.toByteArray());

  // Then some more edge case bytes.
  packet.setUint32(0x7faabbcc);
  packet.setUint32(0xffffffff);
  result.assertEQ(12, packet.getLength());
  result.assertEQ(
      new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x7f, 0xaa, 0xbb, 0xcc,
                      0xff, 0xff, 0xff, 0xff]),
      packet.toByteArray());

  // Then a value that's too large for uint32.
  packet.setUint32(0xaabbccddeeff);
  result.assertEQ(16, packet.getLength());
  result.assertEQ(
      new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x7f, 0xaa, 0xbb, 0xcc,
                      0xff, 0xff, 0xff, 0xff, 0xcc, 0xdd, 0xee, 0xff]),
      packet.toByteArray());

  result.pass();
});

/**
 * Checks for adding uint64's.
 */
nassh.sftp.packets.Tests.addTest('sftpPacketSetUint64', function(result, cx) {
  const packet = new nassh.sftp.Packet();

  // Start with a NUL byte.
  packet.setUint64(0);
  result.assertEQ(8, packet.getLength());
  result.assertEQ(
      new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]),
      packet.toByteArray());

  // Then some more edge case bytes.
  packet.setUint64(0xffffffff);
  result.assertEQ(16, packet.getLength());
  result.assertEQ(
      new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
                      0x00, 0x00, 0x00, 0x00, 0xff, 0xff, 0xff, 0xff]),
      packet.toByteArray());

  // We can't actually test 64-bit values since JavaScript doesn't have a
  // native int type that large.
  packet.setUint64(0xaabbccddeeff);
  result.assertEQ(24, packet.getLength());
  result.assertEQ(
      new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
                      0x00, 0x00, 0x00, 0x00, 0xff, 0xff, 0xff, 0xff,
                      0x00, 0x00, 0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff]),
      packet.toByteArray());

  result.pass();
});

/**
 * Checks for adding binary strings.
 */
nassh.sftp.packets.Tests.addTest('sftpPacketSetString', function(result, cx) {
  const packet = new nassh.sftp.Packet();

  // Start with a NUL byte.
  packet.setString('\u{0}');
  result.assertEQ(5, packet.getLength());
  result.assertEQ(
      new Uint8Array([0x00, 0x00, 0x00, 0x01, 0x00]),
      packet.toByteArray());

  // Then another binary string.
  packet.setString('abc\xff');
  result.assertEQ(13, packet.getLength());
  result.assertEQ(
      new Uint8Array([0x00, 0x00, 0x00, 0x01, 0x00,
                      0x00, 0x00, 0x00, 0x04, 97, 98, 99, 0xff]),
      packet.toByteArray());

  result.pass();
});

/**
 * Checks for adding strings.
 */
nassh.sftp.packets.Tests.addTest('sftpPacketSetUtf8String', function(result, cx) {
  const packet = new nassh.sftp.Packet();

  // Start with a NUL byte.
  packet.setUtf8String('\u{0}');
  result.assertEQ(5, packet.getLength());
  result.assertEQ('\x00\x00\x00\x01\x00', packet.packet_);

  // Then another normal string.
  packet.setUtf8String('abcdß');
  result.assertEQ(15, packet.getLength());
  result.assertEQ(
      new Uint8Array([0x00, 0x00, 0x00, 0x01, 0x00,
                      0x00, 0x00, 0x00, 0x06, 97, 98, 99, 100, 0xc3, 0x9f]),
      packet.toByteArray());

  result.pass();
});

/**
 * Checks for adding data.
 */
nassh.sftp.packets.Tests.addTest('sftpPacketSetData', function(result, cx) {
  const packet = new nassh.sftp.Packet();

  // Start with a NUL byte.
  packet.setData(new Uint8Array([0x00]));
  result.assertEQ(1, packet.getLength());
  result.assertEQ(new Uint8Array([0x00]), packet.toByteArray());

  // Then another normal string.
  packet.setData(lib.codec.stringToCodeUnitArray('abcd'));
  result.assertEQ(5, packet.getLength());
  result.assertEQ(new Uint8Array([0x00, 97, 98, 99, 100]),
                  packet.toByteArray());

  result.pass();
});

/**
 * Checks for reading uint8's.
 */
nassh.sftp.packets.Tests.addTest('sftpPacketGetUint8', function(result, cx) {
  const packet = new nassh.sftp.Packet([0x00, 0x7f, 0xff]);
  result.assertEQ(3, packet.getLength());

  // Read a bunch of numbers.
  result.assertEQ(0, packet.getUint8());
  result.assertEQ(false, packet.eod());

  result.assertEQ(0x7f, packet.getUint8());
  result.assertEQ(false, packet.eod());

  result.assertEQ(0xff, packet.getUint8());
  result.assertEQ(true, packet.eod());

  // Check short read.
  try {
    packet.getUint8();
    result.fail();
  } catch(e) {
    result.pass();
  }
});

/**
 * Checks for reading uint32's.
 */
nassh.sftp.packets.Tests.addTest('sftpPacketGetUint32', function(result, cx) {
  const packet = new nassh.sftp.Packet(
      [0x00, 0x00, 0x00, 0x00, 0x7f, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]);
  result.assertEQ(12, packet.getLength());

  // Read a bunch of numbers.
  result.assertEQ(0, packet.getUint32());
  result.assertEQ(false, packet.eod());

  result.assertEQ(0x7fffffff, packet.getUint32());
  result.assertEQ(false, packet.eod());

  result.assertEQ(0xffffffff, packet.getUint32());
  result.assertEQ(true, packet.eod());

  // Check short read.
  try {
    packet.getUint32();
    result.fail();
  } catch(e) {
    result.pass();
  }
});

/**
 * Checks for reading uint64's.
 */
nassh.sftp.packets.Tests.addTest('sftpPacketGetUint64', function(result, cx) {
  const packet = new nassh.sftp.Packet(
      [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
       0x00, 0x00, 0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff]);
  result.assertEQ(16, packet.getLength());

  // Read a bunch of numbers.
  result.assertEQ(0, packet.getUint64());
  result.assertEQ(false, packet.eod());

  result.assertEQ(0xaabbccddeeff, packet.getUint64());
  result.assertEQ(true, packet.eod());

  // Check short read.
  try {
    packet.getUint64();
    result.fail();
  } catch(e) {
    result.pass();
  }
});

/**
 * Checks for reading binary strings.
 */
nassh.sftp.packets.Tests.addTest('sftpPacketGetString', function(result, cx) {
  const packet = new nassh.sftp.Packet(
      [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x04, 97, 98, 99, 0xff]);
  result.assertEQ(12, packet.getLength());

  // Read the binary strings.
  result.assertEQ('', packet.getString());
  result.assertEQ(false, packet.eod());

  result.assertEQ('abc\xff', packet.getString());
  result.assertEQ(true, packet.eod());

  // Check short read.
  try {
    packet.getString();
    result.fail();
  } catch(e) {
    result.pass();
  }
});

/**
 * Checks for reading strings.
 */
nassh.sftp.packets.Tests.addTest('sftpPacketGetUtf8String', function(result, cx) {
  const packet = new nassh.sftp.Packet(
      [0x00, 0x00, 0x00, 0x00,
       0x00, 0x00, 0x00, 0x06, 97, 98, 99, 100, 0xc3, 0x9f]);

  // Read the strings.
  result.assertEQ('', packet.getUtf8String());
  result.assertEQ(false, packet.eod());

  result.assertEQ('abcdß', packet.getUtf8String());
  result.assertEQ(true, packet.eod());

  // Check short read.
  try {
    packet.getUtf8String();
    result.fail();
  } catch(e) {
    result.pass();
  }
});

/**
 * Checks for reading data.
 */
nassh.sftp.packets.Tests.addTest('sftpPacketGetData', function(result, cx) {
  const packet = new nassh.sftp.Packet([97, 98, 99, 100]);
  result.assertEQ(4, packet.getLength());

  // Read the strings.
  result.assertEQ(new Uint8Array([97, 98, 99, 100]), packet.getData());
  result.assertEQ(true, packet.eod());

  result.assertEQ(new Uint8Array(), packet.getData());
  result.assertEQ(true, packet.eod());

  result.pass();
});
