// Copyright (c) 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

nassh.sftp = {};

/**
 * A SFTP Client that manages the sending and receiving of SFTP packets.
 */
 nassh.sftp.Client = function() {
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


nassh.sftp.Client.prototype.writeUTF8 = function(data) {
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
    console.warn(e.name + ': ' + e.message);
    console.warn(e.stack);
  }
};


nassh.sftp.Client.prototype.parseBuffer = function() {
  // create packet containing the buffer
  var packet = new nassh.sftp.Packet(this.buffer_);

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


nassh.sftp.Client.prototype.onPacket = function(packet) {
  var packetType = packet.getUint8();
  if (packetType == 2) { // Response packet is of type VERSION
      this.pendingRequests['init']();
      return true;
  }

  var ResponseType = nassh.sftp.packets.ResponsePackets[packetType]
      || nassh.sftp.UnknownPacket;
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
nassh.sftp.Client.prototype.initConnection = function(plugin) {
  this.plugin_ = plugin;
  this.init();
};


/**
 * Send a message to the nassh plugin.
 *
 * @param {string} name The name of the message to send.
 * @param {Array} arguments The message arguments.
 */
nassh.sftp.Client.prototype.sendToPlugin_ = function(name, args) {
  var str = JSON.stringify({name: name, arguments: args});
  this.plugin_.postMessage(str);
};


/**
 * Sends a SFTP request and awaits the response.
 *
 * @param {number} type SFTP packet type of outgoing request
 * @param {!nassh.sftp.Packet} data The body of the request (not including
 *    length, type and requestId)
 * @return {!Promise} A Promise that resolves with the response packet
 */
nassh.sftp.Client.prototype.sendRequest_ = function(type, data) {
  if (!this.isInitialised) {
    throw new Error('SFTP connection has not been initialised.');
  }

  var requestId = this.requestId_++;
  var packet = new nassh.sftp.Packet();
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
nassh.sftp.Client.prototype.init = function() {
  var packet = new nassh.sftp.Packet();
  packet.setUint32(5); // length, 5 bytes for type and version fields
  packet.setUint8(nassh.sftp.packets.RequestPackets.INIT_PACKET);
  packet.setUint32(3); // SFTP protocol version 3
    
  this.pendingRequests['init'] = () => {
    console.log('init: SFTP');
    this.isInitialised = true;
  };
  this.sendToPlugin_('onRead', [0, btoa(packet.toString())]);
};


/**
 * Retrieves status information for a remote file.
 *
 * @param {string} path The path of the remote file
 * @return {!Promise<!AttrsPacket>} A Promise that resolves with the remote
 *    file attributes, or rejects (usually with an nassh.sftp.packets.StatusPacket error)
 */
nassh.sftp.Client.prototype.fileStatus = function(path) {
  var packet = new nassh.sftp.Packet();
  packet.setString(path);

  return this.sendRequest_(nassh.sftp.packets.RequestPackets.STAT_PACKET, packet)
    .then(response => {
      if (response instanceof nassh.sftp.packets.StatusPacket) {
        throw new nassh.sftp.StatusError(response, 'STAT');
      }

      if (!(response instanceof nassh.sftp.packets.AttrsPacket)) {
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
 *    directory handle, or rejects (usually with an nassh.sftp.packets.StatusPacket error)
 */
nassh.sftp.Client.prototype.openDirectory = function(path) {
  var packet = new nassh.sftp.Packet();
  packet.setString(path);

  return this.sendRequest_(nassh.sftp.packets.RequestPackets.OPENDIR_PACKET, packet)
    .then(response => {
      if (response instanceof nassh.sftp.packets.StatusPacket) {
        throw new nassh.sftp.StatusError(response, 'OPENDIR');
      }

      if (!(response instanceof nassh.sftp.packets.HandlePacket)) {
        throw new TypeError('Received unexpected response to OPENDIR packet: ' + response);
      }

      return response.handle;
  });
};


/**
 * Reads the contents of a remote directory.
 *
 * @param {string} handle The handle of the remote directory
 * @return {!Promise<!NamePacket>} A Promise that resolves with the remote
 *    directory contents, or rejects (usually with an nassh.sftp.packets.StatusPacket error)
 */
nassh.sftp.Client.prototype.readDirectory = function(handle) {
  var packet = new nassh.sftp.Packet();
  packet.setString(handle);

  return this.sendRequest_(nassh.sftp.packets.RequestPackets.READDIR_PACKET, packet)
    .then(response => {
      if (response instanceof nassh.sftp.packets.StatusPacket) {
        if (response.code != 1) {
          throw new nassh.sftp.StatusError(response, 'READDIR');
        }
        return response; // EOF
      }

      if (!(response instanceof nassh.sftp.packets.NamePacket)) {
        throw new TypeError('Received unexpected response to READDIR packet: ' + response);
      }

      return response;
  });
};


/**
 * Removes a remote directory.
 *
 * @param {string} path The path of the remote directory
 * @return {!Promise<!StatusPacket>} A Promise that resolves or rejects with
 *    a nassh.sftp.StatusError.
 */
nassh.sftp.Client.prototype.removeDirectory = function(path) {
  var packet = new nassh.sftp.Packet();
  packet.setString(path);

  return this.sendRequest_(nassh.sftp.packets.RequestPackets.RMDIR_PACKET, packet)
    .then(response => {
      if (!(response instanceof nassh.sftp.packets.StatusPacket)) {
        throw new TypeError('Received unexpected response to RMDIR packet: ' + response);
      }

      if (response.code !== 0) {
        throw new nassh.sftp.StatusError(response, 'RMDIR');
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
 *    file handle, or rejects (usually with an nassh.sftp.StatusError)
 */
nassh.sftp.Client.prototype.openFile = function(path, pflags) {
  var packet = new nassh.sftp.Packet();
  packet.setString(path);
  packet.setUint32(pflags); // open flags
  packet.setUint32(0); // default attr values

  return this.sendRequest_(nassh.sftp.packets.RequestPackets.OPEN_PACKET, packet)
    .then(response => {
      if (response instanceof nassh.sftp.packets.StatusPacket) {
        throw new nassh.sftp.StatusError(response, 'OPEN');
      }

      if (!(response instanceof nassh.sftp.packets.HandlePacket)) {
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
 *    file data, or rejects (usually with an nassh.sftp.packets.StatusPacket error)
 */
nassh.sftp.Client.prototype.readFile = function(handle, offset, len) {
  var packet = new nassh.sftp.Packet();
  packet.setString(handle);
  packet.setUint64(offset); //offset
  packet.setUint32(len); // max bytes per packet

  return this.sendRequest_(nassh.sftp.packets.RequestPackets.READ_PACKET, packet)
    .then(response => {
      if (response instanceof nassh.sftp.packets.StatusPacket) {
        if (response.code != 1) {
          throw new nassh.sftp.StatusError(response, 'READ');
        }
        return ''; // EOF, return empty data string
      }

      if (!(response instanceof nassh.sftp.packets.DataPacket)) {
        throw new TypeError('Received unexpected response to READ packet: ' + response);
      }

      return response.data;
  });
};


/**
 * Closes a remote file handle.
 *
 * @param {string} handle The handle of the remote file
 * @return {!Promise<!StatusPacket>} A Promise that resolves or rejects with
 *    a nassh.sftp.StatusError
 */
nassh.sftp.Client.prototype.closeFile = function(handle) {
  var packet = new nassh.sftp.Packet();
  packet.setString(handle);

  return this.sendRequest_(nassh.sftp.packets.RequestPackets.CLOSE_PACKET, packet)
    .then(response => {
      if (!(response instanceof nassh.sftp.packets.StatusPacket)) {
        throw new TypeError('Received unexpected response to CLOSE packet: ' + response);
      }

      if (response.code !== 0) {
        throw new nassh.sftp.StatusError(response, 'CLOSE');
      }

      return response;
  });
};


/**
 * Removes a remote file.
 *
 * @param {string} handle The handle of the remote file
 * @return {!Promise<!StatusPacket>} A Promise that resolves or rejects with
 *    a nassh.sftp.StatusError
 */
nassh.sftp.Client.prototype.removeFile = function(path) {
  var packet = new nassh.sftp.Packet();
  packet.setString(path);

  return this.sendRequest_(nassh.sftp.packets.RequestPackets.REMOVE_PACKET, packet)
    .then(response => {
      if (!(response instanceof nassh.sftp.packets.StatusPacket)) {
        throw new TypeError('Received unexpected response to REMOVE packet: ' + response);
      }

      if (response.code !== 0) {
        throw new nassh.sftp.StatusError(response, 'REMOVE');
      }

      return response;
  });
};


/**
 * Renames the path name of a remote file.
 *
 * @param {string} sourcePath The source path of the remote file
 * @param {string} targetPath The target path of the remote file
 * @return {!Promise<!StatusPacket>} A Promise that resolves or rejects with
 *    a nassh.sftp.StatusError
 */
nassh.sftp.Client.prototype.renameFile = function(sourcePath, targetPath) {
  var packet = new nassh.sftp.Packet();
  packet.setString(sourcePath);
  packet.setString(targetPath);

  return this.sendRequest_(nassh.sftp.packets.RequestPackets.RENAME_PACKET, packet)
    .then(response => {
      if (!(response instanceof nassh.sftp.packets.StatusPacket)) {
        throw new TypeError('Received unexpected response to RENAME packet: ' + response);
      }

      if (response.code !== 0) {
        throw new nassh.sftp.StatusError(response, 'RENAME');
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
 * @return {!Promise<!StatusPacket>} A Promise that resolves or rejects with
 *    a nassh.sftp.StatusError
 */
nassh.sftp.Client.prototype.writeFile = function(handle, offset, data) {
  var packet = new nassh.sftp.Packet();
  packet.setString(handle);
  packet.setUint64(offset);
  packet.setString(data);

  return this.sendRequest_(nassh.sftp.packets.RequestPackets.WRITE_PACKET, packet)
    .then(response => {
      if (!(response instanceof nassh.sftp.packets.StatusPacket)) {
        throw new TypeError('Received unexpected response to WRITE packet: ' + response);
      }

      if (response.code !== 0) {
        throw new nassh.sftp.StatusError(response, 'WRITE');
      }

      return response;
  });
};


/**
 * Creates a new remote directory.
 *
 * @param {string} path The path of the remote directory
 * @return {!Promise<!StatusPacket>} A Promise that resolves with the remote
 *    handle, or rejects (usually with an nassh.sftp.StatusError)
 */
nassh.sftp.Client.prototype.makeDirectory = function(path) {
  var packet = new nassh.sftp.Packet();
  packet.setString(path);
  packet.setUint32(0); // flags, 0b0000, no modified attributes

  return this.sendRequest_(nassh.sftp.packets.RequestPackets.MKDIR_PACKET, packet)
    .then(response => {
      if (!(response instanceof nassh.sftp.packets.StatusPacket)) {
        throw new TypeError('Received unexpected response to MKDIR packet: ' + response);
      }

      if (response.code !== 0) {
        throw new nassh.sftp.StatusError(response, 'MKDIR');
      }

      return response;
  });
};
