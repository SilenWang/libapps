// Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * Relay ssh-agent messages to another app.
 *
 */
nassh.Stream.SSHAgentRelay = function(fd) {
  nassh.Stream.apply(this, [fd]);

  this.agentId_ = null;
  this.writeBuffer_ = [];
};

/**
 * We are a subclass of nassh.Stream.
 */
nassh.Stream.SSHAgentRelay.prototype = {
  __proto__: nassh.Stream.prototype
};

/**
 * Open a agent connection.
 * Since we map to messages rather than sockets, send a test message.
 */
nassh.Stream.SSHAgentRelay.prototype.asyncOpen_ = function(args, onComplete) {
  this.agentId_ = args.agentId;

  var self = this;

  function onError() {
    console.error('Failed to contact ' + self.agentId_);
    onComplete(false);
  }

  function onReady() {
    onComplete(true);
  }

  // Send a message to agent to verify its presence.
  chrome.runtime.sendMessage(
      this.agentId_,
      {
        'type': 'auth-agent@openssh.com',
        'data': [0]
      },
      function(rsp) {
        if (chrome.runtime.lastError) {
          onError();
        } else {
          onReady();
        }
      });
};

nassh.Stream.SSHAgentRelay.prototype.resumeRead_ = function() {
  throw nassh.Stream.ERR_NOT_IMPLEMENTED;
};

nassh.Stream.SSHAgentRelay.prototype.binaryToAscii = function(b) {
  function x(y) { return String.fromCharCode(y); }

  return btoa(Array.prototype.map.call(b, x).join(''));
};

nassh.Stream.SSHAgentRelay.prototype.asciiToBinary = function(a) {
  function x(y) { return y.charCodeAt(0); }

  return Array.prototype.map.call(atob(a), x);
};

/**
 * See whether there is enough data in the write buffer to consitute a packet.
 * If so, send packet and handle reply.
 */
nassh.Stream.SSHAgentRelay.prototype.trySendPacket_ = function() {
  // Message header, 4 bytes of length.
  if (this.writeBuffer_.length < 4) return;

  var size = ((this.writeBuffer_[0] & 255) << 24) +
             ((this.writeBuffer_[1] & 255) << 16) +
             ((this.writeBuffer_[2] & 255) << 8) +
             ((this.writeBuffer_[3] & 255) << 0);

  // Message body.
  if (this.writeBuffer_.length < 4 + size) return;

  this.writeBuffer_.splice(0, 4);  // Consume header.
  var reqData = this.writeBuffer_.splice(0, size);  // Consume body.

  var self = this;
  chrome.runtime.sendMessage(
    this.agentId_,
    {
      'type': 'auth-agent@openssh.com',
      'data': reqData
    },
    function (rsp) {
      console.log(rsp);
      if (rsp.data && rsp.data.length) {
        // Prepare header.
        var size = rsp.data.length;
        var hdr = [(size >>> 24) & 255,
                   (size >>> 16) & 255,
                   (size >>> 8) & 255,
                   (size >>> 0) & 255];
        // Append body.
        var bData = hdr.concat(rsp.data);

        console.log(bData);

        var aData = self.binaryToAscii(bData);

        console.log(aData);

        // Report to client.
        self.onDataAvailable(aData);

        // Re-examine write buffer; there might be more data in it.
        setTimeout(self.trySendPacket_.bind(self), 0);
      }
    }
  );
};

/**
 * Append data to write buffer.
 */
nassh.Stream.SSHAgentRelay.prototype.asyncWrite = function(data, onSuccess) {
  if (!data.length)
    return;

  var bData = this.asciiToBinary(data);

  this.writeBuffer_ = this.writeBuffer_.concat(bData);

  setTimeout(this.trySendPacket_.bind(this), 0);

  // Note: report binary length written.
  onSuccess(bData.length);
};

/**
 * Send the next pending write.
 */
nassh.Stream.SSHAgentRelay.prototype.sendWrite_ = function() {
  throw nassh.Stream.ERR_NOT_IMPLEMENTED;
};

/**
 * The asyncRead method is a no-op for this class.
 *
 * Instead we push data to the client using the onDataAvailable event.
 */
nassh.Stream.SSHAgentRelay.prototype.asyncRead = function(size, onRead) {
  setTimeout(function() { onRead('') }, 0);
};
