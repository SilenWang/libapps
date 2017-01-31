// Copyright (c) 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * A SFTP Client that manages the sending and receiving of SFTP packets.
 */
 nassh.SftpClient = function() {
  // The packet request id counter.
  this.requestId_ = 0;

  // The nacl plugin for communication.
  this.plugin_ = null;
  
  // Boolean of whether the SFTP connection has been initialised
  this.isInitialised = false;

  // The buffered packet data coming from the plugin.
  this.buffer_ = '';

  // A map of pending packet requests.
  // It takes a requestId for a key and a Promise as a value.
  this.pendingRequests = {};

  // A map of currently opened files.
  // It takes a openRequestId for a key and a file handle as a value.
  this.openedFiles = {};
};


nassh.SftpClient.prototype.writeUTF8 = function(data) {
  // add data to buffer
  this.buffer_ += data;

  // loop over buffer until all packets have been handled.
  try {
    var rv = true;
    // Exit on false return value, else keep looping through valid packets
    while(rv && this.buffer_.length > 4) { // 4 bytes needed to read len field
      rv = this.parseBuffer();
    }
  } catch (e) {
    console.warn(e.name + ": " + e.message);
    console.warn(e.stack);
  }
};


nassh.SftpClient.prototype.parseBuffer = function() {
  // create packet containing the buffer
  var packet = new nassh.Packet(this.buffer_);

  // get packet data length
  var dataLength = packet.getUint32();

  // check the buffer contains a full and valid packet
  if (dataLength > this.buffer_.length - 4 && dataLength > 4) {
    return false;
  }

  // slice buffer packet to contain the expected packet
  packet.slice(0, dataLength + 4);

  // remove the expected packet from buffer
  this.buffer_ = this.buffer_.substr(packet.getLength());

  // onPacket handler, will return true if valid, else false
  var rv = this.onPacket(packet);
  return rv;
};


nassh.SftpClient.prototype.onPacket = function(packet) {
  var packetType = packet.getUint8();
  if (packetType == 2) { // Response packet is of type VERSION
      this.pendingRequests['init']();
      return true;
  }

  var ResponseType = nassh.ResponsePackets[packetType] || nassh.UnknownPacket;
  var responsePacket = new ResponseType(packet);

  // get request id and execute the callback
  var requestId = responsePacket.requestId;
  if(this.pendingRequests[requestId]) {
    this.pendingRequests[requestId](responsePacket);
    delete this.pendingRequests[requestId];
  } else {
    throw new TypeError('Received reply to unknown request:', requestId);
  }
  return true;
};


/**
 * Initialises SFTP connection
 */
nassh.SftpClient.prototype.initConnection = function(plugin) {
  this.plugin_ = plugin;
  this.init();
  this.isInitialised = true;
};


/**
 * Send a message to the nassh plugin.
 *
 * @param {string} name The name of the message to send.
 * @param {Array} arguments The message arguments.
 */
nassh.SftpClient.prototype.sendToPlugin_ = function(name, args) {
  var str = JSON.stringify({name: name, arguments: args});
  this.plugin_.postMessage(str);
};


/**
 * Sends a SFTP request and awaits the response.
 *
 * @param {number} type SFTP packet type of outgoing request
 * @param {!nassh.Packet} data The body of the request (not including length, type,
 *    and requestId)
 * @return {!Promise} A Promise that resolves with the response packet
 */
nassh.SftpClient.prototype.sendRequest_ = function(type, data) {
  if (!this.isInitialised) {
    throw new Error('SFTP connection has not been initialised.');
  }
  
  var requestId = this.requestId_++;
  var packet = new nassh.Packet();
  packet.setUint32(data.getLength() + 5);
  packet.setUint8(type);
  packet.setUint32(requestId);
  packet.setData(data);

  return new Promise(resolve => {
    this.pendingRequests[requestId] = resolve;
    this.sendToPlugin_('onRead', [0, btoa(packet.toString())]);
  });
};


/**
 * Sends a SFTP init packet.
 */
nassh.SftpClient.prototype.init = function() {
  var packet = new nassh.Packet();
  packet.setUint32(5); // length, 5 bytes for type and version fields
  packet.setUint8(nassh.RequestPackets.INIT_PACKET);
  packet.setUint32(3); // SFTP protocol version 3

  this.pendingRequests['init'] = function() { console.log("init: SFTP"); };
  this.sendToPlugin_('onRead', [0, btoa(packet.toString())]);
};


/**
 * Retrieves status information for a remote file.
 *
 * @param {string} path The path of the remote file
 * @return {!Promise<!AttrsPacket>} A Promise that resolves with the remote
 *    file attributes, or rejects (usually with an nassh.StatusPacket error)
 */
nassh.SftpClient.prototype.fileStatus = function(path) {
  var packet = new nassh.Packet();
  packet.setString(path);

  return this.sendRequest_(nassh.RequestPackets.STAT_PACKET, packet)
    .then(response => {
      if (response instanceof nassh.StatusPacket) {
        throw new nassh.SftpStatus(response, "STAT");
      }

      if (!(response instanceof nassh.AttrsPacket)) {
        throw new TypeError('Received unexpected response to STAT packet: ' + response);
      }

      return response.attrs;
  });
};


/**
 * Opens a remote directory.
 *
 * @param {string} path The path of the remote directory
 * @return {!Promise<!HandlePacket>} A Promise that resolves with the remote
 *    directory handle, or rejects (usually with an nassh.StatusPacket error)
 */
nassh.SftpClient.prototype.openDirectory = function(path) {
  var packet = new nassh.Packet();
  packet.setString(path);

  return this.sendRequest_(nassh.RequestPackets.OPENDIR_PACKET, packet)
    .then(response => {
      if (response instanceof nassh.StatusPacket) {
        throw new nassh.SftpStatus(response, "OPENDIR");
      }

      if (!(response instanceof nassh.HandlePacket)) {
        throw new TypeError('ReceivTypeErrored unexpected response to OPENDIR packet: ' + response);
      }

      return response.handle;
  });
};


/**
 * Reads the contents of a remote directory.
 *
 * @param {string} handle The handle of the remote directory
 * @return {!Promise<!NamePacket>} A Promise that resolves with the remote
 *    directory contents, or rejects (usually with an nassh.StatusPacket error)
 */
nassh.SftpClient.prototype.readDirectory = function(handle) {
  var packet = new nassh.Packet();
  packet.setString(handle);

  return this.sendRequest_(nassh.RequestPackets.READDIR_PACKET, packet)
    .then(response => {
      if (response instanceof nassh.StatusPacket) {
        if (response.code != 1) {
          throw new nassh.SftpStatus(response, "READDIR");
        }
        return response; // EOF
      }

      if (!(response instanceof nassh.NamePacket)) {
        throw new TypeError('Received unexpected response to READDIR packet: ' + response);
      }

      return response;
  });
};


/**
 * Removes a remote directory.
 *
 * @param {string} path The path of the remote directory
 * @return {!Promise<!StatusPacket>} A Promise that resolves or rejects with a SftpStatus error.
 */
nassh.SftpClient.prototype.removeDirectory = function(path) {
  var packet = new nassh.Packet();
  packet.setString(path);

  return this.sendRequest_(nassh.RequestPackets.RMDIR_PACKET, packet)
    .then(response => {
      if (!(response instanceof nassh.StatusPacket)) {
        throw new TypeError('Received unexpected response to RMDIR packet: ' + response);
      }

      if (response.code !== 0) {
        throw new nassh.SftpStatus(response, "RMDIR");
      }

      return response;
  });
};


/**
 * Opens a remote file.
 *
 * @param {string} path The path of the remote file
 * @param {number} pflags The open flags for the remote file
 * @return {!Promise<!HandlePacket>} A Promise that resolves with the remote
 *    file handle, or rejects (usually with an SftpStatus error)
 */
nassh.SftpClient.prototype.openFile = function(path, pflags) {
  var packet = new nassh.Packet();
  packet.setString(path);
  packet.setUint32(pflags); // open flags
  packet.setUint32(0); // default attr values

  return this.sendRequest_(nassh.RequestPackets.OPEN_PACKET, packet)
    .then(response => {
      if (response instanceof nassh.StatusPacket) {
        throw new nassh.SftpStatus(response, "OPEN");
      }

      if (!(response instanceof nassh.HandlePacket)) {
        throw new TypeError('Received unexpected response to OPEN packet: ' + response);
      }

      return response.handle;
  });
};


/**
 * Reads a remote file.
 *
 * @param {string} handle The handle of the remote file
 * @param {number} offset The offset to start reading from
 * @param {number} len The maximum number of bytes to read
 * @return {!Promise<!DataPacket>} A Promise that resolves with the remote
 *    file data, or rejects (usually with an nassh.StatusPacket error)
 */
nassh.SftpClient.prototype.readFile = function(handle, offset, len) {
  var packet = new nassh.Packet();
  packet.setString(handle);
  packet.setUint64(offset); //offset
  packet.setUint32(len); // max bytes per packet

  return this.sendRequest_(nassh.RequestPackets.READ_PACKET, packet)
    .then(response => {
      if (response instanceof nassh.StatusPacket) {
        if (response.code != 1) {
          throw new nassh.SftpStatus(response, "READ");
        }
        return ''; // EOF, return empty data string
      }

      if (!(response instanceof nassh.DataPacket)) {
        throw new TypeError('Received unexpected response to READ packet: ' + response);
      }

      return response.data;
  });
};


/**
 * Closes a remote file handle.
 *
 * @param {string} handle The handle of the remote file
 * @return {!Promise<!StatusPacket>} A Promise that resolves or rejects with a SftpStatus error
 */
nassh.SftpClient.prototype.closeFile = function(handle) {
  var packet = new nassh.Packet();
  packet.setString(handle);

  return this.sendRequest_(nassh.RequestPackets.CLOSE_PACKET, packet)
    .then(response => {
      if (!(response instanceof nassh.StatusPacket)) {
        throw new TypeError('Received unexpected response to CLOSE packet: ' + response);
      }

      if (response.code !== 0) {
        throw new nassh.SftpStatus(response, "CLOSE");
      }

      return response;
  });
};


/**
 * Removes a remote file.
 *
 * @param {string} handle The handle of the remote file
 * @return {!Promise<!StatusPacket>} A Promise that resolves or rejects with a SftpStatus error
 */
nassh.SftpClient.prototype.removeFile = function(path) {
  var packet = new nassh.Packet();
  packet.setString(path);

  return this.sendRequest_(nassh.RequestPackets.REMOVE_PACKET, packet)
    .then(response => {
      if (!(response instanceof nassh.StatusPacket)) {
        throw new TypeError('Received unexpected response to REMOVE packet: ' + response);
      }

      if (response.code !== 0) {
        throw new nassh.SftpStatus(response, "REMOVE");
      }

      return response;
  });
};


/**
 * Renames the path name of a remote file.
 *
 * @param {string} sourcePath The source path of the remote file
 * @param {string} targetPath The target path of the remote file
 * @return {!Promise<!StatusPacket>} A Promise that resolves or rejects with a SftpStatus error
 */
nassh.SftpClient.prototype.renameFile = function(sourcePath, targetPath) {
  var packet = new nassh.Packet();
  packet.setString(sourcePath);
  packet.setString(targetPath);

  return this.sendRequest_(nassh.RequestPackets.RENAME_PACKET, packet)
    .then(response => {
      if (!(response instanceof nassh.StatusPacket)) {
        throw new TypeError('Received unexpected response to RENAME packet: ' + response);
      }

      if (response.code !== 0) {
        throw new nassh.SftpStatus(response, "RENAME");
      }

      return response;
  });
};


/**
 * Writes to a remote file.
 *
 * @param {string} handle The handle of the remote file
 * @param {number} offset The offset to start writing from
 * @param {string} data The data to write
 * @return {!Promise<!StatusPacket>} A Promise that resolves or rejects with a SftpStatus error
 */
nassh.SftpClient.prototype.writeFile = function(handle, offset, data) {
  var packet = new nassh.Packet();
  packet.setString(handle);
  packet.setUint64(offset);
  packet.setString(data);

  return this.sendRequest_(nassh.RequestPackets.WRITE_PACKET, packet)
    .then(response => {
      if (!(response instanceof nassh.StatusPacket)) {
        throw new TypeError('Received unexpected response to WRITE packet: ' + response);
      }

      if (response.code !== 0) {
        throw new nassh.SftpStatus(response, "WRITE");
      }

      return response;
  });
};


/**
 * Creates a new remote directory.
 *
 * @param {string} path The path of the remote directory
 * @return {!Promise<!StatusPacket>} A Promise that resolves with the remote
 *    handle, or rejects (usually with an SftpStatus error)
 */
nassh.SftpClient.prototype.makeDirectory = function(path) {
  var packet = new nassh.Packet();
  packet.setString(path);
  packet.setUint32(0); // flags, 0b0000, no modified attributes

  return this.sendRequest_(nassh.RequestPackets.MKDIR_PACKET, packet)
    .then(response => {
      if (!(response instanceof nassh.StatusPacket)) {
        throw new TypeError('Received unexpected response to MKDIR packet: ' + response);
      }

      if (response.code !== 0) {
        throw new nassh.SftpStatus(response, "MKDIR");
      }

      return response;
  });
};