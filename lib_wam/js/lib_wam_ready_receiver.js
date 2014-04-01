// Copyright (c) 2013 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * A ready context from the perspective of code waiting to receive a 'ready'
 * reply.
 */
lib.wam.ready.Receiver = function(outMessage) {
  /**
   * The message we're sending that expects a 'ready' reply.
   */
  this.outMessage = outMessage;
  this.outMessage.onReply.addListener(this.onOutMessageReply_.bind(this));
  this.outMessage.onClose.addListener(this.onOutMessageClose_.bind(this));

  /**
   * The 'ready' reply message from the remote end.
   */
  this.inReady = null;

  /**
   * The final reply to our outMessage, recorded for posterity.
   */
  this.inFinal = null;

  /**
   * Fired once when the context is successfully established, or never if
   * an error is encountered during setup.
   */
  this.onReady = new lib.Event();

  /**
   * Fired if the remote end replies to our initial message with something
   * other than 'ready'.
   *
   * This does not fire if a properly established context is later closed with
   * an 'error'.  You can check for that case by examining this.inFinal from
   * the onClose event.
   */
  this.onError = new lib.Event();

  /**
   * Fired after the context is shut down.
   *
   * This event fires even if a error occurred during setup.
   */
  this.onClose = new lib.Event(this.onClose_.bind(this));

  /**
   * The current state of this context.
   */
  this.state = lib.wam.ready.state.WAIT;

  /**
   * Fired for replies to outMessage.
   *
   * This will not fire for the initial 'ready' message, only for the subsequent
   * messages.
   */
  this.onMessage = new lib.Event();
};

/**
 * Send a message to the other end of this context.
 */
lib.wam.ready.Receiver.prototype.send = function(name, arg, opt_onReply) {
  if (this.state != lib.wam.ready.state.READY)
    throw new Error('ready.Receiver isn\'t ready: ' + this.state);

  return this.inReady.reply(name, arg, opt_onReply);
};

/**
 * Close this context with an 'ok' reply.
 */
lib.wam.ready.Receiver.prototype.closeOk = function(arg, opt_onReply) {
  return this.send('ok', arg, opt_onReply);
};

/**
 * Close this context with an 'error' reply.
 */
lib.wam.ready.Receiver.prototype.closeError = function(
    errorName, argList, opt_onReply) {
  if (this.state != lib.wam.ready.state.READY)
    throw new Error('ready.Receiver isn\'t ready: ' + this.state);

  return this.inReady.replyOk(errorName, argList, opt_onReply);
};

/**
 * Private handler for the onClose event of this ready.Receiver.
 *
 * Called after both the outMessage and inReady are closed.
 */
lib.wam.ready.Receiver.prototype.onClose_ = function() {
  if (this.state == lib.wam.ready.state.WAIT) {
    this.state = lib.wam.ready.state.ERROR;
  } else if (this.state != lib.wam.ready.state.ERROR) {
    this.state = lib.wam.ready.state.CLOSED;
  }
};

/**
 * Handle the onClose event for the inReady message.
 *
 * inReady is marked as closed immediately after we issue an 'ok' or 'error'
 * reply.  This handler is called before the remote has even had a chance to
 * see the reply.
 */
lib.wam.ready.Receiver.prototype.onInReadyClose_ = function() {
  if (this.outMessage.isOpen) {
    // Upon receipt of our 'ok'/'error' reply the remote end is required to
    // acknowledge by sending a final reply to our outMessage (unless it has
    // already done so).  If the remotes final reply doesn't arrive within
    // `lib.wam.ready.closeTimeoutMs` milliseconds, we'll manually close the
    // outMessage and log a warning.
    setTimeout(function() {
        if (this.outMessage.isOpen) {
          console.warn('ready.Receiver: Manually closing "' +
                       this.outMessage + '" message.');
          this.outMessage.channel.injectMessage(
              'error',
              lib.wam.errorManager.createMessageArg(
                  'wam.Error.CloseTimeout', []).
              this.outMessage.subject);
        }
      }.bind(this), lib.wam.ready.closeTimeoutMs);

  } else {
    // Otherwise, this context is done.
    this.onClose();
  }
};

/**
 * The outMessage is closed after the remote sends its final reply.
 */
lib.wam.ready.Receiver.prototype.onOutMessageClose_ = function() {
  if (this.inReady && this.inReady.isOpen) {
    // If we haven't already closed our end, then we'll do it now.
    if (this.inReady.channel.isConnected) {
      this.inReady.replyOk(null);
    } else {
      this.inReady.onClose();
    }
  } else {
    // Otherwise, this context is done.
    this.onClose();
  }
};

/**
 * Internal handler for replies to the outMessage.
 */
lib.wam.ready.Receiver.prototype.onOutMessageReply_ = function(inMessage) {
  if (inMessage.isFinalReply)
    this.finalReply = inMessage;

  if (this.state == lib.wam.ready.state.WAIT) {
    if (inMessage.name == 'ready') {
      this.inReady = inMessage;
      this.inReady.onClose.addListener(this.onInReadyClose_.bind(this));
      this.state = lib.wam.ready.state.READY;
      this.onReady(inMessage);

    } else {
      this.finalReply = inMessage;
      this.state = lib.wam.ready.state.ERROR;

      if (inMessage.isOpen) {
        if (inMessage.name == 'error') {
          inMessage.replyOk();
        } else {
          inMessage.replyError('wam.Error.UnknownMessage',
                               [inMessage.name]);
        }
      }

      this.onError(inMessage);
    }

  } else if (this.state == lib.wam.ready.state.READY) {
    this.onMessage(inMessage);
  }
};
