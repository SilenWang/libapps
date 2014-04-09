// Copyright (c) 2013 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.wam.fs.open = {};

lib.wam.fs.open.Request = function(handshakeRequest) {
  this.handshakeRequest = handshakeRequest;
  this.readyRequest = new lib.wam.ready.Request();
  this.readyRequest.bind(this);

  this.outMessage = null;
};

lib.wam.fs.open.Request.prototype.sendRequest = function(path, mode) {
  this.outMessage = this.handshakeRequest.createMessage(
      'open',  {'path': path, 'mode': mode});
  return this.readyRequest.sendRequest(this.outMessage);
};

lib.wam.fs.open.Request.prototype.sendRead = function(
    encoding, start, count, onReply) {
  if (!onReply)
    throw new Error('Missing param: onReply');

  return this.send(
      'read', {'encoding': encoding, 'start': start, 'count': count}, onReply);
};

lib.wam.fs.open.Request.prototype.sendWrite = function(
    encoding, start, data, onReply) {
  if (!onReply)
    throw new Error('Missing param: onReply');

  return this.send(
      'open', {'encoding': encoding, 'start': start, 'data': data}, onReply);
};

/**
 *
 */
lib.wam.fs.open.Response = function(inMessage) {
  this.readyResponse = new lib.wam.ready.Response(inMessage);
  this.readyResponse.bind(this);

  this.inMessage = inMessage;
  this.path = inMessage.arg.path;
  this.mode = inMessage.arg.mode;

  this.operationTimeoutMs = lib.wam.fs.operationTimeoutMs;

  this.onRead = new lib.Event();
  this.onWrite = new lib.Event();

  this.onMessage.addListener(function(inMessage) {
      inMessage.dispatch(this, lib.wam.fs.open.Response.on);
    }.bind(this));
};

lib.wam.fs.open.Response.prototype.replyReady = function(stat) {
  setTimeout(function() {
      if (this.readyResponse.readyState == lib.wam.ready.state.WAIT) {
        this.closeError('wam.FileSystem.Error.OperationTimedOut',
                               []);
      }
    }.bind(this), this.operationTimeoutMs);

  return this.readyResponse.replyReady({'stat': stat});
};

lib.wam.fs.open.Response.on = {};

lib.wam.fs.open.Response.on['read'] = function(inMessage) {
  if (!inMessage.arg.encoding)
    inMessage.arg.encoding = 'utf8-string';

  this.onRead(inMessage);
};

lib.wam.fs.open.Response.on['write'] = function(inMessage) {
  if (!('data' in inMessage.arg)) {
    inMessage.closeError('wam.Error.MissingParameter', ['data']);
    return;
  }

  if (!inMessage.arg.encoding)
    inMessage.arg.encoding = 'utf8-string';

  this.onWrite(inMessage);
};
