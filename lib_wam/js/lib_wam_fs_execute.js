// Copyright (c) 2013 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.wam.fs.execute = {};

lib.wam.fs.execute.Request = function(handshakeRequest) {
  this.handshakeRequest = handshakeRequest;
  this.readyRequest = new lib.wam.ready.Request();
  this.readyRequest.bind(this);

  this.onStdOut = new lib.Event();
  this.onStdErr = new lib.Event();

  this.operationTimeoutMs = lib.wam.fs.operationTimeoutMs;

  this.tty = {
    isatty: false,
    rows: 0,
    columns: 0
  };

  this.outMessage = null;
};

lib.wam.fs.execute.Request.prototype.setTTY = function(isatty, rows, columns) {
  this.tty = {
    isatty: !!isatty,
    rows: isatty ? rows : 0,
    columns: isatty ? columns : 0,
  };

  if (this.readyRequest.state == lib.wam.ready.state.READY) {
    this.send('tty-changed',
              { isatty: this.tty.isatty,
                rows: this.tty.rows,
                columns: this.tty.columns
              });
  }
};

lib.wam.fs.execute.Request.prototype.sendRequest = function(
    path, execArg, execEnv) {
  this.outMessage = this.handshakeRequest.createMessage(
      'execute',
      {'path': path,
       'execArg': execArg,
       'execEnv': execEnv,
       'tty': this.tty
      });

  this.readyRequest.onMessage.addListener(function(inMessage) {
      inMessage.dispatch(this, lib.wam.fs.execute.Request.on);
    }.bind(this));

  this.readyRequest.sendRequest(this.outMessage);
};

lib.wam.fs.execute.Request.prototype.sendStdIn = function(value, opt_onReply) {
  this.readyRequest.send('stdin', value, opt_onReply);
};

lib.wam.fs.execute.Request.on = {};

lib.wam.fs.execute.Request.on['stdout'] = function(inMessage) {
  this.onStdOut(inMessage);
};

lib.wam.fs.execute.Request.on['stderr'] = function(inMessage) {
  this.onStdErr(inMessage);
};

/**
 *
 */
lib.wam.fs.execute.Response = function(inMessage) {
  this.readyResponse = new lib.wam.ready.Response(inMessage);
  this.readyResponse.bind(this);

  this.inMessage = inMessage;
  this.path = inMessage.arg.path;
  this.execArg = inMessage.arg.execArg;
  this.execEnv = inMessage.arg.execEnv;

  this.onStdIn = new lib.Event();
  this.onTTYChanged = new lib.Event();

  var tty = inMessage.arg.tty || {};
  this.tty = {
    isatty: !!tty.isatty,
    rows: tty.isatty ? tty.rows : 0,
    columns: tty.isatty ? tty.columns : 0
  };

  this.readyResponse.onMessage.addListener(function(inMessage) {
      inMessage.dispatch(this, lib.wam.fs.execute.Response.on);
    }.bind(this));
};

lib.wam.fs.execute.Response.prototype.replyReady = function() {
  this.readyResponse.replyReady(null);
};

lib.wam.fs.execute.Response.prototype.sendStdOut = function(
    value, opt_onReply) {
  this.readyResponse.send('stdout', value, opt_onReply);
}

lib.wam.fs.execute.Response.prototype.sendStdErr = function(
    value, opt_onReply) {
  this.readyResponse.send('stderr', value, opt_onReply);
};

lib.wam.fs.execute.Response.on = {};

lib.wam.fs.execute.Response.on['stdin'] = function(inMessage) {
  this.onStdIn(inMessage);
};

lib.wam.fs.execute.Response.on['tty-changed'] = function(inMessage) {
  if ('rows' in inMessage.arg && 'columns' in inMessage.arg) {
    this.tty.rows = inMessage.arg.rows || 0;
    this.tty.columns = inMessage.arg.columns || 0;
    this.onTTYChanged(inMessage);
  }
};
