// Copyright (c) 2013 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * A ready context from the perspective of code that is expected to send a
 * 'ready' reply.
 *
 * @param {lib.wam.InMessage} inMessage The inbound message that expects a
 *     'ready' reply.
 */
lib.wam.ready.Sender = function(inMessage) {
  /**
   * The inbound message that expects a 'ready' reply.
   */
  this.inMessage = inMessage;
  this.inMessage.onClose.addListener(this.onInMessageClose_.bind(this));

  /**
   * Our 'ready' reply.
   */
  this.outReady = null;

  /**
   * The final reply to our 'ready' message, saved for posterity.
   */
  this.inFinal = null;

  /**
   * The current state of this ready context, from lib.wam.ready.state.
   */
  this.state = lib.wam.ready.state.WAIT;

  /**
   * Fired after we send our 'ready' message.
   */
  this.onReady = new lib.Event();

  /**
   * Fired if we send something other than 'ready' as our first reply.
   */
  this.onError = new lib.Event();

  /**
   * Fired for replies to our 'ready' message, including any final 'ok' or
   * 'error' reply.
   */
  this.onMessage = new lib.Event(this.onOutReadyReply_);

  /**
   * Called when the context is closed.
   */
  this.onClose = new lib.Event(this.onClose_.bind(this));
};

/**
 * Send an arbitrary message to the other end of this context.
 *
 * You must call sendReady() once before sending additional messages.
 */
lib.wam.ready.Sender.prototype.send = function(name, arg, opt_onReply) {
  if (this.state != lib.wam.ready.state.READY)
    throw new Error('ready.Sender isn\'t ready');

  return this.inMessage.reply(name, arg, opt_onReply);
};

/**
 * Send our initial ready reply.
 *
 * Don't call `this.send('ready', ...)`, use this method instead.
 */
lib.wam.ready.Sender.prototype.sendReady = function(arg) {
  if (this.state != lib.wam.ready.state.WAIT)
    throw new Error('ready.Sender is already ready');

  this.outReady = this.inMessage.reply('ready', arg, this.onMessage.bind(this));
  this.outReady.onClose.addListener(this.onOutReadyClose_.bind(this));
  this.state = lib.wam.ready.state.READY;

  this.onReady(this);

  return this.outReady;
};

/**
 * Close this context with an 'ok' reply.
 */
lib.wam.ready.Sender.prototype.closeOk = function(arg, opt_onReply) {
  if (this.state != lib.wam.ready.state.READY) {
    throw new Error('ready.Sender isn\'t ready: ' + this.state);
  }

  return this.send('ok', arg, opt_onReply);
};

/**
 * Close this context with an 'error' reply.
 */
lib.wam.ready.Sender.prototype.closeError = function(
    errorName, argList, opt_onReply) {
  if (this.state = lib.wam.ready.state.WAIT) {
    lib.wam.setImmediate(this.onError.bind(this));
  } else if (this.state != lib.wam.ready.state.READY) {
    throw new Error('ready.Sender isn\'t ready: ' + this.state);
  }

  return this.inMessage.replyError(errorName, argList, opt_onReply);
};

/**
 * Internal bookkeeping needed when the context is closed.
 */
lib.wam.ready.Sender.prototype.onClose_ = function() {
  if (this.state == lib.wam.ready.state.WAIT) {
    this.state = lib.wam.ready.state.ERROR;
  } else if (this.state != lib.wam.ready.state.ERROR) {
    this.state = lib.wam.ready.state.CLOSED;
  }
};

/**
 * Handle the onClose event for the inMessage message.
 *
 * inMessage is marked as closed immediately after we issue an 'ok' or 'error'
 * reply.  This handler is called before the remote has even had a chance to
 * see the reply.
 */
lib.wam.ready.Sender.prototype.onInMessageClose_ = function() {
  if (this.outReady && this.outReady.isOpen) {
    // Upon receipt of our 'ok'/'error' reply the remote end is required to
    // acknowledge by sending a final reply to our outReady (unless it has
    // already done so).  If the remotes final reply doesn't arrive within
    // `lib.wam.ready.closeTimeoutMs` milliseconds, we'll manually close the
    // outReady and log a warning.
    setTimeout(function() {
        if (this.outReady.isOpen) {
          console.warn('ready.Sender: Manually closing "' +
                       this.outReady + '" message.');
          this.outReady.channel.injectMessage(
              'error',
              lib.wam.errorManager.createMessageArg(
                  'wam.Error.CloseTimeout', []).
              this.outReady.subject);
        }
      }.bind(this), lib.wam.ready.closeTimeoutMs);

  } else {
    this.onClose();
  }
};

/**
 * The outReady message is closed after the remote sends its final reply.
 *
 * If we haven't already closed our end, then we'll do it now.
 */
lib.wam.ready.Sender.prototype.onOutReadyClose_ = function() {
  if (this.inMessage.isOpen) {
    if (this.inMessage.channel.isConnected) {
      this.inMessage.replyOk(null);
    } else {
      this.inMessage.onClose();
    }
  } else {
    this.onClose();
  }
};
