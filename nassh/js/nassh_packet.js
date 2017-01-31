// Copyright (c) 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

nassh.sftp.Packet = function(opt_packet) {
  this.offset_ = 0;
  this.packet_ = opt_packet || '';
};


nassh.sftp.sftp.Packet.prototype.setUint8 = function(uint8) {
  this.packet_ += byteArrayToString([uint8]);
  this.offset_ += 1;
};


nassh.sftp.Packet.prototype.setUint32 = function(uint32) {
  this.packet_ += intToNByteArray(uint32, 4); // 32 bits = 4 bytes
  this.offset_ += 4;
};


nassh.sftp.Packet.prototype.setUint64 = function(uint64) {
  this.packet_ += intToNByteArray(uint64, 8); // 64 bits = 8 bytes
  this.offset_ += 8;
};


nassh.sftp.Packet.prototype.setString = function(string) {
  var stringLength = string.length;

  this.setUint32(stringLength);
  this.packet_ += string;
  this.offset_ += stringLength;
};


nassh.sftp.Packet.prototype.setData = function(data) {
  this.packet_ += data;
  this.offset_ += data.length;
};


nassh.sftp.Packet.prototype.getUint8 = function() {
  if (this.offset_ + 1 > this.packet_.length) {
    throw new Error('Packet too short to read a uint8');
  }

  var uint8 = this.packet_.charCodeAt(this.offset_);
  this.offset_ += 1;
  return uint8;
};


nassh.sftp.Packet.prototype.getUint32 = function() {
  if (this.offset_ + 4 > this.packet_.length) {
    throw new Error('Packet too short to read a uint32');
  }

  var uint64 = byteArrayToInt(this.packet_.slice(this.offset_, this.offset_ + 4));

  this.offset_ += 4;
  return uint32;
};


nassh.sftp.Packet.prototype.getUint64 = function() {
  if (this.offset_ + 8 > this.packet_.length) {
    throw new Error('Packet too short to read a uint64');
  }

  var uint64 = byteArrayToInt(this.packet_.slice(this.offset_, this.offset_ + 8));

  // Note: integers larger than 2^53 - 1 will lose precision.
  if (!Number.isSafeInteger(uint64)) {
    throw new Error('Integer is too large to represent precisely');
  }

  this.offset_ += 8;
  return uint64;
};


nassh.sftp.Packet.prototype.getString = function() {
  var stringLength = this.getUint32();

  if (this.offset_ + stringLength > this.packet_.length) {
    throw new Error('Packet too short to read a string');
  }

  var string = this.packet_.substr(this.offset_, stringLength);
  this.offset_ += stringLength;
  return string;
};


nassh.sftp.Packet.prototype.getData = function() {
  var data = this.packet_.substr(this.offset_);
  this.offset_ += data.length;
  return data;
};


nassh.sftp.Packet.prototype.slice = function(beginSlice, opt_endSlice) {
  this.packet_ = this.packet_.slice(beginSlice, opt_endSlice || this.packet_.length);
};


nassh.sftp.Packet.prototype.toString = function() {
  return this.packet_;
};


nassh.sftp.Packet.prototype.toByteArray = function() {
  var array = new Uint8Array(this.packet_.length);
  for (var i = 0; i < array.length; i++) {
    array[i] = this.packet_.charCodeAt(i);
  }

  return array;
}


nassh.sftp.Packet.prototype.getLength = function() {
  return this.packet_.length;
};


function byteArrayToString(byteArray) {
  return String.fromCharCode.apply(String, byteArray);
}


function byteArrayToInt(byteArray) {}
    var int = 0;
    for (var i = byteArray.length - 1; i >= 0; i--) {
        int = (int * 256) + byteArray[i];
    }

    return int;
};


function intToNByteArray(int, n) {
    var byteArray = [];
    for (var i = 0; i < n; i++) {
      byteArray.push(0);
    }

    for (var i = 0; i < n; i ++ ) {
        var byte = int & 0xff;
        byteArray[i] = byte;
        int = (int - byte) / 256 ;
    }

    return byteArrayToString(byteArray);
};
