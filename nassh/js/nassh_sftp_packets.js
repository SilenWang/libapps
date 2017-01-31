// Copyright (c) 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';
 
nassh.StatusPacket = function(packet) {
  this.requestId = packet.getUint32();
  this.code = packet.getUint32();
  this.message = packet.getString();
  this.lang = packet.getString();
};


nassh.DataPacket = function(packet) {
  this.requestId = packet.getUint32();
  this.data = packet.getString();
};


nassh.HandlePacket = function(packet) {
  this.requestId = packet.getUint32();
  this.handle = packet.getString();
};


nassh.NamePacket = function(packet) {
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


nassh.AttrsPacket = function(packet) {
  this.requestId = packet.getUint32();
  this.attrs = getFileAttrs(packet);
};


nassh.UnknownPacket = function(packet) {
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


nassh.RequestPackets = {
  'INIT_PACKET':    1,
  'OPEN_PACKET':    3,
  'CLOSE_PACKET':   4,
  'READ_PACKET':    5,
  'WRITE_PACKET':   6,
  'OPENDIR_PACKET': 11,
  'READDIR_PACKET': 12,
  'REMOVE_PACKET':  13,
  'MKDIR_PACKET':   14,
  'RMDIR_PACKET':   15,
  'STAT_PACKET':    17,
  'RENAME_PACKET':  18,
};


nassh.ResponsePackets = {
  101: nassh.StatusPacket,
  102: nassh.HandlePacket,
  103: nassh.DataPacket,
  104: nassh.NamePacket,
  105: nassh.AttrsPacket,
};