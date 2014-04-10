// Copyright (c) 2014 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.wam.ready = {};

lib.wam.ready.closeTimeoutMs = 10 * 1000;

lib.wam.ready.state = {
  WAIT: 'WAIT',
  READY: 'READY',
  ERROR: 'ERROR',
  CLOSED: 'CLOSED'
};

/**
 * A ready context from the perspective of code waiting to receive a 'ready'
 * reply.
 */
lib.wam.ready.Request = function() {
  /**
   * The message we're sending that expects a 'ready' reply.
   */
  this.outMessage = null;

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
  this.readyState = lib.wam.ready.state.WAIT;

  /**
   * Fired for replies to outMessage.
   *
   * This will not fire for the initial 'ready' message, only for the subsequent
   * messages.
   */
  this.onMessage = new lib.Event();

  /**
   * Messages we've sent that are still awaiting replies.
   *
   * If the remote end closes out this ready context, we close these out with
   * synthetic error replies to clean up.
   */
  this.openOutMessages_ = {};
};

/**
 * Install our createMessage, onReady, onError, onMessage, and onClose
 * properties onto the given object.
 */
lib.wam.ready.Request.prototype.bind = function(obj) {
  obj.createMessage = this.createMessage.bind(this);
  obj.send = this.send.bind(this);
  obj.closeOk = this.closeOk.bind(this);
  obj.closeError = this.closeError.bind(this);

  obj.onReady = this.onReady;
  obj.onError = this.onError;
  obj.onMessage = this.onMessage;
  obj.onClose = this.onClose;
};

/**
 * Send the initial message that will request the 'ready' reply.
 */
lib.wam.ready.Request.prototype.sendRequest = function(outMessage) {
  this.outMessage = outMessage;
  this.outMessage.onReply.addListener(this.onOutMessageReply_.bind(this));
  this.outMessage.onClose.addListener(this.onOutMessageClose_.bind(this));
  this.outMessage.send();
};

lib.wam.ready.Request.prototype.createMessage = function(name, arg) {
  if (!this.inReady)
    throw new Error('Request isn\'t ready: ' + this.readyState);

  return this.inReady.createReply(name, arg);
};

/**
 * Send a message to the other end of this context.
 */
lib.wam.ready.Request.prototype.send = function(name, arg, opt_onReply) {
  if (this.readyState != lib.wam.ready.state.READY)
    throw new Error('Request isn\'t ready: ' + this.readyState);

  return this.inReady.reply(name, arg, opt_onReply);
};

/**
 * Close this context with an 'ok' reply.
 */
lib.wam.ready.Request.prototype.closeOk = function(arg, opt_onReply) {
  return this.send('ok', arg, opt_onReply);
};

/**
 * Close this context with an 'error' reply.
 */
lib.wam.ready.Request.prototype.closeError = function(
    errorName, argList, opt_onReply) {
  if (this.readyState != lib.wam.ready.state.READY)
    throw new Error('Request isn\'t ready: ' + this.readyState);

  return this.inReady.replyError(errorName, argList, opt_onReply);
};

/**
 * Internal handler for replies to the outMessage.
 */
lib.wam.ready.Request.prototype.onOutMessageReply_ = function(inMessage) {
  if (inMessage.isFinalReply)
    this.inFinal = inMessage;

  if (this.readyState == lib.wam.ready.state.WAIT) {
    if (inMessage.name == 'ready') {
      this.inReady = inMessage;
      this.inReady.onClose.addListener(this.onInReadyClose_.bind(this));
      this.inReady.onReply.addListener(function(outMessage) {
          // Track our outbound open replies to the 'ready' message, so that we
          // can clean them up in the event that the ready context is closed
          // before they are.
          if (outMessage.subject) {
            this.openOutMessages_[outMessage.subject] = outMessage;
            outMessage.onClose.addListener(function() {
                delete this.openOutMessages_[outMessage.subject];
              }.bind(this));
          }
        }.bind(this));

      this.readyState = lib.wam.ready.state.READY;
      this.onReady(inMessage);

    } else {
      this.inFinal = inMessage;
      this.readyState = lib.wam.ready.state.ERROR;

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

  } else if (this.readyState == lib.wam.ready.state.READY) {
    this.onMessage(inMessage);
  }
};

/**
 * Private handler for the onClose event of this ready.Request.
 *
 * Called after both the outMessage and inReady are closed.
 */
lib.wam.ready.Request.prototype.onClose_ = function() {
  for (var subject in this.openOutMessages_) {
    var outMessage = this.openOutMessages_[subject];
    this.outMessage.channel.injectMessage
    ('error',
     lib.wam.errorManager.createMessageArg('wam.Error.ParentMessageClosed', []),
     subject);
  }

  if (this.readyState == lib.wam.ready.state.WAIT) {
    this.readyState = lib.wam.ready.state.ERROR;
  } else if (this.readyState != lib.wam.ready.state.ERROR) {
    this.readyState = lib.wam.ready.state.CLOSED;
  }
};

/**
 * Handle the onClose event for the inReady message.
 *
 * inReady is marked as closed immediately after we issue an 'ok' or 'error'
 * reply.  This handler is called before the remote has even had a chance to
 * see the reply.
 */
lib.wam.ready.Request.prototype.onInReadyClose_ = function() {
  if (this.outMessage.isOpen) {
    // Upon receipt of our 'ok'/'error' reply the remote end is required to
    // acknowledge by sending a final reply to our outMessage (unless it has
    // already done so).  If the remotes final reply doesn't arrive within
    // `lib.wam.ready.closeTimeoutMs` milliseconds, we'll manually close the
    // outMessage and log a warning.
    setTimeout(function() {
        if (this.outMessage.isOpen) {
          console.warn('Request: Manually closing "' +
                       this.outMessage.name + '" message.');
          this.outMessage.channel.injectMessage(
              'error',
              lib.wam.errorManager.createMessageArg(
                  'wam.Error.CloseTimeout', []),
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
lib.wam.ready.Request.prototype.onOutMessageClose_ = function() {
  if (this.inReady && this.inReady.isOpen) {
    // If we haven't already closed our end, then we'll do it now.
    if (this.inReady.channel.isConnected) {
      if (this.inFinal.name == 'ok') {
        this.inReady.replyOk(null);
      } else {
        this.inReady.replyError('wam.Error.ReadyAbort', [this.inFinal.arg]);
      }
    } else {
      this.inReady.onClose();
    }
  } else {
    // Otherwise, this context is done.
    this.onClose();
  }
};

/**
 * A ready context from the perspective of code that is expected to send a
 * 'ready' reply.
 *
 * @param {lib.wam.InMessage} inMessage The inbound message that expects a
 *     'ready' reply.
 */
lib.wam.ready.Response = function(inMessage) {
  /**
   * The inbound message that expects a 'ready' reply.
   */
  this.inMessage = inMessage;
  this.inMessage.onClose.addListener(this.onInMessageClose_.bind(this));
  this.inMessage.onReply.addListener(function(outMessage) {
      // Track our outbound open replies to the inMessage, so that we
      // can clean them up in the event that the ready context is closed before
      // they are.
      if (outMessage.subject) {
        this.openOutMessages_[outMessage.subject] = outMessage;
        outMessage.onClose.addListener(function() {
            delete this.openOutMessages_[outMessage.subject];
          }.bind(this));
      }
    }.bind(this));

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
  this.readyState = lib.wam.ready.state.WAIT;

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
  this.onMessage = new lib.Event();

  /**
   * Called when the context is closed.
   */
  this.onClose = new lib.Event(this.onClose_.bind(this));

  /**
   * Messages we've sent that are still awaiting replies.
   *
   * If the remote end closes out this ready context, we close these out with
   * synthetic error replies to clean up.
   */
  this.openOutMessages_ = {};
};

/**
 * Install our createMessage, onReady, onError, onMessage, and onClose
 * properties onto the given object.
 */
lib.wam.ready.Response.prototype.bind = function(obj) {
  obj.createMessage = this.createMessage.bind(this);
  obj.send = this.send.bind(this);
  obj.closeOk = this.closeOk.bind(this);
  obj.closeError = this.closeError.bind(this);

  obj.onReady = this.onReady;
  obj.onError = this.onError;
  obj.onMessage = this.onMessage;
  obj.onClose = this.onClose;
};

lib.wam.ready.Response.prototype.createMessage = function(name, arg) {
  return this.inMessage.createReply(name, arg);
};

/**
 * Send an arbitrary message to the other end of this context.
 *
 * You must call replyReady() once before sending additional messages.
 */
lib.wam.ready.Response.prototype.send = function(name, arg, opt_onReply) {
  if (this.readyState != lib.wam.ready.state.READY)
    throw new Error('Response isn\'t ready');

  return this.inMessage.reply(name, arg, opt_onReply);
};

/**
 * Send our initial ready reply.
 *
 * Don't call `this.send('ready', ...)`, use this method instead.
 */
lib.wam.ready.Response.prototype.replyReady = function(arg) {
  if (this.readyState != lib.wam.ready.state.WAIT)
    throw new Error('Response is already ready');

  this.outReady = this.inMessage.reply('ready', arg,
                                       this.onOutReadyReply_.bind(this));

  this.outReady.onClose.addListener(this.onOutReadyClose_.bind(this));
  this.readyState = lib.wam.ready.state.READY;

  this.onReady(this);

  return this.outReady;
};

/**
 * Close this context with an 'ok' reply.
 */
lib.wam.ready.Response.prototype.closeOk = function(arg) {
  if (this.readyState != lib.wam.ready.state.READY) {
    throw new Error('Response isn\'t ready: ' + this.readyState);
  }

  return this.send('ok', arg);
};

/**
 * Close this context with an 'error' reply.
 */
lib.wam.ready.Response.prototype.closeError = function(errorName, argList) {
  if (this.readyState == lib.wam.ready.state.WAIT) {
    lib.wam.setImmediate(this.onError.bind(this));
  } else if (this.readyState != lib.wam.ready.state.READY) {
    throw new Error('Response isn\'t ready: ' + this.readyState);
  }

  return this.inMessage.replyError(errorName, argList);
};

/**
 * Internal bookkeeping needed when the context is closed.
 */
lib.wam.ready.Response.prototype.onClose_ = function() {
  for (var subject in this.openOutMessages_) {
    var outMessage = this.openOutMessages_[subject];
    this.outMessage.channel.injectMessage
    ('error',
     lib.wam.errorManager.createMessageArg('wam.Error.ParentMessageClosed', []),
     subject);
  }

  if (this.readyState == lib.wam.ready.state.WAIT) {
    this.readyState = lib.wam.ready.state.ERROR;
  } else if (this.readyState != lib.wam.ready.state.ERROR) {
    this.readyState = lib.wam.ready.state.CLOSED;
  }
};

/**
 * Handle the onClose event for the inMessage message.
 *
 * inMessage is marked as closed immediately after we issue an 'ok' or 'error'
 * reply.  This handler is called before the remote has even had a chance to
 * see the reply.
 */
lib.wam.ready.Response.prototype.onInMessageClose_ = function() {
  if (this.outReady && this.outReady.isOpen) {
    // Upon receipt of our 'ok'/'error' reply the remote end is required to
    // acknowledge by sending a final reply to our outReady (unless it has
    // already done so).  If the remotes final reply doesn't arrive within
    // `lib.wam.ready.closeTimeoutMs` milliseconds, we'll manually close the
    // outReady and log a warning.
    setTimeout(function() {
        if (this.outReady.isOpen) {
          console.warn('Response: Manually closing "' +
                       this.outReady.name + '" message.');
          this.outReady.channel.injectMessage(
              'error',
              lib.wam.errorManager.createMessageArg(
                  'wam.Error.CloseTimeout', []),
              this.outReady.subject);
        }
      }.bind(this), lib.wam.ready.closeTimeoutMs);

  } else {
    this.onClose();
  }
};

lib.wam.ready.Response.prototype.onOutReadyReply_ = function(inMessage) {
  if (this.readyState != lib.wam.ready.state.READY) {
    console.log('ready.Response: Got reply, but not ready: ' +
                this.readyState);
    if (inMessage.subject)
      inMessage.closeError('wam.Error.UnexpectedMessage', [inMessage.name]);
    return;
  }

  if (inMessage.isFinalReply)
    this.inFinal = inMessage;

  this.onMessage(inMessage);
};

/**
 * The outReady message is closed after the remote sends its final reply.
 *
 * If we haven't already closed our end, then we'll do it now.
 */
lib.wam.ready.Response.prototype.onOutReadyClose_ = function() {
  if (this.inMessage.isOpen) {
    if (this.inMessage.channel.isConnected) {
      if (this.inFinal.name == 'ok') {
        this.inMessage.replyOk(null);
      } else {
        this.inMessage.replyError('wam.Error.ReadyAbort', [this.inFinal.arg]);
      }
    } else {
      this.inMessage.onClose();
    }
  } else {
    this.onClose();
  }
};
