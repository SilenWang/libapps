// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Stream for connecting to a ssh server via a Corp v4 relay.
 */

/**
 * WebSocket backed stream.
 *
 * This class manages the read and write through WebSocket to communicate
 * with the Corp v4 relay server.
 *
 * @param {number} fd
 */
nassh.Stream.RelayCorpv4WS = function(fd) {
  nassh.Stream.call(this, fd);

  // The relay connection settings.
  this.io_ = null;
  this.relayHost_ = null;
  this.relayPort_ = null;

  // The remote ssh server settings.
  this.host_ = null;
  this.port_ = null;

  // The ssh-agent we talk to for the SSH-FE challenge.
  this.openCallback_ = null;

  // All the data we've queued but not yet sent out.
  this.writeBuffer_ = new Uint8Array();
  // Callback function when asyncWrite is used.
  this.onWriteSuccess_ = null;

  // Data we've read so we can ack it to the server.
  this.readCount_ = 0;

  // The actual WebSocket connected to the ssh server.
  this.socket_ = null;
};

/**
 * We are a subclass of nassh.Stream.
 */
nassh.Stream.RelayCorpv4WS.prototype = Object.create(nassh.Stream.prototype);
nassh.Stream.RelayCorpv4WS.constructor = nassh.Stream.RelayCorpv4WS;

/**
 * URI to get a new challenge for connecting through the relay.
 */
nassh.Stream.RelayCorpv4WS.prototype.challengeTemplate_ =
    `%(protocol)://%(relayHost):%(relayPort)` +
    `/v4/connect?host=%encodeURIComponent(host)`;

/**
 * Open a relay socket.
 *
 * @param {Object} settings
 * @param {function(bool, string=)} onComplete
 */
nassh.Stream.RelayCorpv4WS.prototype.asyncOpen = function(settings, onComplete) {
  this.io_ = settings.io;
  this.relay_ = settings.relay;
  this.relayHost_ = settings.relayHost;
  this.relayPort_ = settings.relayPort;
  this.useSecure_ = settings.useSecure;
  this.host_ = settings.host;
  this.port_ = settings.port;

  this.openCallback_ = onComplete;
  this.connect_();
};

/**
 * Maximum length of message that can be sent to avoid request limits.
 */
nassh.Stream.RelayCorpv4WS.prototype.maxMessageLength = 64 * 1024;

/**
 * URI to establish a new connection to the ssh server via the relay.
 */
nassh.Stream.RelayCorpv4WS.prototype.connectTemplate_ =
    `%(protocol)://%(relayHost):%(relayPort)/v4/connect` +
    `?host=%encodeURIComponent(host)` +
    `&port=%encodeURIComponent(port)`;

/**
 * Start a new connection to the proxy server.
 */
nassh.Stream.RelayCorpv4WS.prototype.connect_ = function() {
  if (this.socket_) {
    throw new Error('stream already connected');
  }

  const uri = lib.f.replaceVars(this.connectTemplate_, {
    protocol: this.useSecure_ ? 'wss' : 'ws',
    relayHost: this.relayHost_,
    relayPort: this.relayPort_,
    host: this.host_,
    port: this.port_,
    readCount: this.readCount_,
    writeCount: 0,
  });
console.log(uri);

  this.socket_ = new WebSocket(uri, ['ssh']);
  this.socket_.binaryType = 'arraybuffer';
  this.socket_.onopen = this.onSocketOpen_.bind(this);
  this.socket_.onmessage = this.onSocketData_.bind(this);
  this.socket_.onclose = this.onSocketClose_.bind(this);
  this.socket_.onerror = this.onSocketError_.bind(this);
};

/**
 * Close the connection to the proxy server and clean up.
 *
 * @param {string} reason A short message explaining the reason for closing.
 */
nassh.Stream.RelayCorpv4WS.prototype.close_ = function(reason) {
  // If we aren't open, there's nothing to do.  This allows us to call it
  // multiple times, perhaps from cascading events (write error/close/etc...).
  if (!this.socket_) {
    return;
  }

  if (this.openCallback_) {
    this.openCallback_(false, reason);
    this.openCallback_ = null;
  }

  console.log(`Closing socket due to ${reason}`);
  this.socket_.close();
  this.socket_ = null;
  nassh.Stream.prototype.close.call(this);
};

/**
 * Callback when the socket connects successfully.
 *
 * @param {Event} e The event details.
 */
nassh.Stream.RelayCorpv4WS.prototype.onSocketOpen_ = function(e) {
  if (this.openCallback_) {
    this.openCallback_(true);
    this.openCallback_ = null;
  }

  // If we had any pending writes, kick them off.  We can't call sendWrite
  // directly as the socket isn't in the correct state until after this handler
  // finishes executing.
  setTimeout(this.sendWrite_.bind(this), 0);
};

/**
 * Callback when the socket closes when the connection is finished.
 *
 * @param {CloseEvent} e The event details.
 */
nassh.Stream.RelayCorpv4WS.prototype.onSocketClose_ = function(e) {
  this.close_('server closed socket');
};

/**
 * Callback when the socket closes due to an error.
 *
 * @param {Event} e The event details.
 */
nassh.Stream.RelayCorpv4WS.prototype.onSocketError_ = function(e) {
  this.close_('server sent an error');
};

/**
 * Callback when new data is available from the server.
 *
 * @param {MessageEvent} e The message with data to read.
 */
nassh.Stream.RelayCorpv4WS.prototype.onSocketData_ = function(e) {
  const dv = new DataView(e.data);
  const ack = dv.getUint32(0);

  // Acks are unsigned 24 bits.  Negative means error.
  if (ack > 0xffffff) {
    this.close_(`ack ${ack} is an error`);
    return;
  }

  // This creates a copy of the ArrayBuffer, but there doesn't seem to be an
  // alternative -- PPAPI doesn't accept views like Uint8Array.  And if it did,
  // it would probably still serialize the entire underlying ArrayBuffer (which
  // in this case wouldn't be a big deal as it's only 4 extra bytes).
  const data = e.data.slice(4);
  this.readCount_ = (this.readCount_ + data.byteLength) & 0xffffff;
  this.onDataAvailable(data);
};

/**
 * Queue up some data to write asynchronously.
 *
 * @param {string} data A base64 encoded string.
 * @param {function(number)=} onSuccess Optional callback.
 */
nassh.Stream.RelayCorpv4WS.prototype.asyncWrite = function(data, onSuccess) {
  if (!data.byteLength) {
    return;
  }

  this.writeBuffer_ = lib.array.concatTyped(
      this.writeBuffer_, new Uint8Array(data));
  this.onWriteSuccess_ = onSuccess;
  this.sendWrite_();
};

/**
 * Send out any queued data.
 */
nassh.Stream.RelayCorpv4WS.prototype.sendWrite_ = function() {
  if (!this.socket_ || this.socket_.readyState != 1 ||
      this.writeBuffer_.length == 0) {
    // Nothing to write or socket is not ready.
    return;
  }

  const readBuffer = this.writeBuffer_.subarray(0, this.maxMessageLength);
  const size = readBuffer.length;
  const buf = new ArrayBuffer(size + 4);
  const u8 = new Uint8Array(buf, 4);
  const dv = new DataView(buf);

  dv.setUint32(0, this.readCount_);

  // Copy over the read buffer.
  u8.set(readBuffer);

  this.socket_.send(buf);
  this.writeBuffer_ = this.writeBuffer_.subarray(size);

  if (this.onWriteSuccess_ !== null) {
    // Notify nassh that we are ready to consume more data.
    this.onWriteSuccess_(size);
  }

  if (this.writeBuffer_.length) {
    // We have more data to send but due to message limit we didn't send it.
    setTimeout(this.sendWrite_.bind(this), 0);
  }
};
