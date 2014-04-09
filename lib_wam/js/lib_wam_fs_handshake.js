// Copyright (c) 2013 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.wam.fs.handshake = {};

lib.wam.fs.handshake.protocolName = 'wam.FileSystem';
lib.wam.fs.handshake.protocolVersion = '1.0';

/**
 * Check to see of the given message is a wam.FileSystem handshake offer.
 *
 * @return {boolean}
 */
lib.wam.fs.handshake.testOffer = function(inMessage) {
  if (!inMessage.arg.payload || typeof inMessage.arg.payload != 'object')
    return false;

  var payload = inMessage.arg.payload;
  console.log(payload);
  return (payload.protocol == lib.wam.fs.handshake.protocolName &&
          payload.version == lib.wam.fs.handshake.protocolVersion);
};

/**
 * Context for a wam.FileSystem handshake request.
 */
lib.wam.fs.handshake.Request = function(channel) {
  this.readyRequest = new lib.wam.ready.Request();
  this.readyRequest.bind(this);
  this.channel = channel;
};

/**
 * Send the handshake offer message.
 */
lib.wam.fs.handshake.Request.prototype.sendRequest = function() {
  var outMessage = this.channel.createHandshakeMessage
  ({ protocol: lib.wam.fs.handshake.protocolName,
     version: lib.wam.fs.handshake.protocolVersion
   });

  this.readyRequest.sendRequest(outMessage);
};

/**
 *
 */
lib.wam.fs.handshake.Request.prototype.createOpenRequest = function() {
  return new lib.wam.fs.open.Request(this);
};

/**
 *
 */
lib.wam.fs.handshake.Request.prototype.createExecuteRequest = function() {
  return new lib.wam.fs.execute.Request(this);
};

/**
 *
 */
lib.wam.fs.handshake.Request.prototype.sendStat = function(path, onReply) {
  if (!onReply)
    throw new Error('Missing onReply callback.');

  return this.readyRequest.send('stat', {path: path}, function(inMessage) {
      onReply(inMessage);
    });

};

/**
 *
 */
lib.wam.fs.handshake.Response = function(inMessage) {
  this.inMessage = inMessage;

  this.readyResponse = new lib.wam.ready.Response(inMessage);
  this.readyResponse.bind(this);

  this.onExecute = new lib.Event();
  this.onOpen = new lib.Event();
  this.onStat = new lib.Event();

  this.onMessage.addListener(function(inMessage) {
      inMessage.dispatch(this, lib.wam.fs.handshake.Response.on);
    }.bind(this));

  this.openResponses_ = {};
  this.executeResponses_ = {};
};

lib.wam.fs.handshake.Response.prototype.replyReady = function() {
  return this.readyResponse.replyReady(null);
};

lib.wam.fs.handshake.Response.on = {};

lib.wam.fs.handshake.Response.on['stat'] = function(inMessage) {
  if (!inMessage.arg.path) {
    inMessage.closeError('wam.Error.MissingParameter', ['path']);
    return;
  }

  this.onStat(inMessage);
};

lib.wam.fs.handshake.Response.on['open'] = function(inMessage) {
  var openResponse = new lib.wam.fs.open.Response(inMessage);
  this.openResponses_[inMessage.subject] = openResponse;

  openResponse.onClose.addListener(function() {
      delete this.openResponses_[inMessage.subject];
    }.bind(this));

  this.onOpen(openResponse);
};

lib.wam.fs.handshake.Response.on['execute'] = function(inMessage) {
  var executeResponse = new lib.wam.fs.execute.Response(inMessage);
  this.executeResponses_[inMessage.subject] = executeResponse;

  executeResponse.onClose.addListener(function() {
      delete this.executeResponses_[inMessage.subject];
    }.bind(this));

  this.onExecute(executeResponse);
};
