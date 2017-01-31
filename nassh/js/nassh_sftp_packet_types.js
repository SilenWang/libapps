// Copyright (c) 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

nassh.sftp.packets = {};

nassh.sftp.packets.StatusPacket = function(packet) {
  this.requestId = packet.getUint32();
  this.code = packet.getUint32();
  this.message = packet.getString();
  this.lang = packet.getString();
};


nassh.sftp.packets.DataPacket = function(packet) {
  this.requestId = packet.getUint32();
  this.data = packet.getString();
};


nassh.sftp.packets.HandlePacket = function(packet) {
  this.requestId = packet.getUint32();
  this.handle = packet.getString();
};


nassh.sftp.packets.NamePacket = function(packet) {
  this.requestId = packet.getUint32();
  this.fileCount = packet.getUint32();
  this.files = [];

  for(var i = 0; i < this.fileCount; i++) {
    var fileName = packet.getString();
    var longFileName = packet.getString();

    var fileData = getFileAttrs(packet);

    fileData.filename = fileName;
    fileData.long_filename = longFileName;

    this.files.push(fileData);
  }
};


nassh.sftp.packets.AttrsPacket = function(packet) {
  this.requestId = packet.getUint32();
  this.attrs = getFileAttrs(packet);
};


nassh.sftp.packets.UnknownPacket = function(packet) {
  this.requestId = packet.getUint32();
  this.data = packet.getData();
};


function getFileAttrs(packet) {
  var attrs = {};

  attrs.flags = packet.getUint32();
  if (attrs.flags & 0x00000001) {
    attrs.size = packet.getUint64();
  }
  if (attrs.flags & 0x00000002) {
    attrs.uid = packet.getUint32();
    attrs.gid = packet.getUint32();
  }
  if (attrs.flags & 0x00000004) {
    attrs.permissions = packet.getUint32();
  }
  if (attrs.flags & 0x00000008) {
    attrs.last_accessed = packet.getUint32();
    attrs.last_modified = packet.getUint32();
  }
  if (attrs.flags & 0x10000000) {
    var extendedCount = packet.getUint32();
    attrs.extendedCount = extendedCount;
    var extendedData = [];

    for(var i = 0; i < extendedCount; i++) {
      extendedData.push({
        'type': packet.getString(),
        'data': packet.getString()
      });
    }

    attrs.extensions = extendedData;
  }

  return attrs;
}


nassh.sftp.packets.RequestPackets = {
  INIT_PACKET:    1,
  OPEN_PACKET:    3,
  CLOSE_PACKET:   4,
  READ_PACKET:    5,
  WRITE_PACKET:   6,
  OPENDIR_PACKET: 11,
  READDIR_PACKET: 12,
  REMOVE_PACKET:  13,
  MKDIR_PACKET:   14,
  RMDIR_PACKET:   15,
  STAT_PACKET:    17,
  RENAME_PACKET:  18,
};


nassh.sftp.packets.ResponsePackets = {
  [101]: nassh.sftp.packets.StatusPacket,
  [102]: nassh.sftp.packets.HandlePacket,
  [103]: nassh.sftp.packets.DataPacket,
  [104]: nassh.sftp.packets.NamePacket,
  [105]: nassh.sftp.packets.AttrsPacket,
};