// Copyright (c) 2013 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.rtdep('lib.Event');

/**
 * lib.wam.Channel directs messages to a companion instance of lib.wam.Channel
 * on the other side of an abstract "transport".
 *
 * @param {Object} A transport object.  See lib.wam.DirectTransport and
 *     lib.wam.ChromePortTransport for the de-facto interface.
 */
lib.wam.Channel = function(transport) {
  if (!transport.isConnected)
    throw new Error('Transport is not connected.');

  this.transport_ = transport;
  this.transport_.onMessage.addListener(this.onTransportMessage_, this);
  this.transport_.onDisconnect.addListener(this.onTransportDisconnect_, this);

  /**
   * @type {boolean}
   */
  this.isConnected = true;

  /**
   * Called when the channel is disconnected, even if you asked for the
   * disconnection.
   *
   * @type {lib.Event}
   */
  this.onDisconnect = new lib.Event(this.onDisconnect_.bind(this));

  /**
   * Called when the remote end offers a handshake.
   *
   * The event handler will be passed a lib.wam.ReadySender, and should call
   * its sendReady method to accept the handshake.  Use the closeError method
   * to reject the handshake with a specific reason, or do nothing and the
   * handshake will be fail by default with a wam.Error.HandshakeDeclined error.
   *
   * By the time this event is invoked the channel has already checked the
   * channelProtocol name and version.
   */
  this.onHandshakeOffered = new lib.Event();

  /**
   * Messages with pending replies, keyed by message subject.
   */
  this.openMessages_ = {};

  /**
   * Bitfield of verbosity.
   */
  this.verbose = lib.wam.Channel.verbosity.NONE;

  /**
   * Name to include as a prefix in verbose logs.
   */
  this.name = 'ch-' + (lib.wam.Channel.nameSequence_++).toString(16);
};

lib.wam.Channel.verbosity = {
  /**
   * Log nothing.  (Assign to lib.wam.Channel..verbose, rather than bitwise OR.)
   */
  'NONE': 0x00,

  /**
   * Log messages sent from this channel.
   */
  'OUT': 0x01,

  /**
   * Log messages received by this channel.
   */
  'IN': 0x02,

  /**
   * Log synthetic messages that appear on this channel.
   */
  'SYNTHETIC': 0x04,

  /**
   * Log all of the above.
   */
  'ALL': 0x0f
};

lib.wam.Channel.nameSequence_ = 0;

/**
 * Shared during the handshake message.
 */
lib.wam.Channel.protocolName = 'wam.Channel';

/**
 * Sources that could be responsible for a disconnect.
 */
lib.wam.Channel.source = {
  /**
   * We initiated the disconnect.
   */
  'LOCAL': 'LOCAL',

  /**
   * They initiated the disconnect.
   */
  'REMOTE': 'REMOTE',

  /**
   * The transport fell apart.
   */
  'TRANSPORT': 'TRANSPORT'
};

/**
 * Shared during the handshake message.
 */
lib.wam.Channel.protocolVersion = '1.0';

/**
 * Return a summary of the given message for logging purposes.
 */
lib.wam.Channel.prototype.summarize_ = function(message) {
  var rv = '"' + message.name + '"';

  if (message.regardingSubject) {
    rv += ', re:';
    if (message.regardingMessage) {
      rv += message.regardingMessage.name + '/';
    } else {
      rv += '???/';
    }
    rv += message.regardingSubject.substr(0, 5);
  }

  if (message.subject)
    rv += ', subject:' + message.subject.substr(0, 5);

  return rv;
};

/**
 * Send a message across the channel.
 *
 * This method should only be called by lib.wam.OutMessage..send().  Don't call
 * it directly or you'll miss out on the bookkeeping from OutMessage..send().
 *
 * @param {lib.wam.OutMessage} outMessage The message to send.
 * @param {function()} opt_onSend Optional callback to invoke after the message
 *     is actually sent.
 */
lib.wam.Channel.prototype.sendMessage = function(outMessage, opt_onSend) {
  if (this.verbose & lib.wam.Channel.verbosity.OUT) {
    console.log(this.name + '/OUT: ' + this.summarize_(outMessage) +
                ',', outMessage.arg);
  }

  this.transport_.send(outMessage.toValue(), opt_onSend);
};

/**
 * Send a value to this channel as if it came from the remote.
 *
 * This is used to cleanly close out open messages in the event that we lose
 * contact with the remote, or they neglect to send a required final reply.
 */
lib.wam.Channel.prototype.injectMessage = function(
    name, arg, opt_regardingSubject) {

  var inMessage = new lib.wam.InMessage(
      this, {name: name, arg: arg, regarding: opt_regardingSubject});
  inMessage.isSynthetic = true;

  lib.wam.setImmediate(this.routeMessage_.bind(this, inMessage));

  return inMessage;
};

/**
 * Initiate a handshake with the remote end.
 *
 * @param {*} payload Any "transportable" value.  This is sent to the remote end
 *     to help it decide whether or not to accept the handshake, and how to
 *     deal with subsequent messages.  The current implementation expects a
 *     `null` payload, and assumes that means you want to talk directly to
 *     a lib.wam.fs.Directory.
 */
lib.wam.Channel.prototype.offerHandshake = function(payload) {
  var handshakeMessage = new lib.wam.OutMessage
  (this, 'handshake',
   { channelProtocol: {
       name: lib.wam.Channel.protocolName,
       version: lib.wam.Channel.protocolVersion
     },
     payload: payload
   });

  return handshakeMessage.waitReady();
};

/**
 * Initiate a disconnect.
 *
 * This should only be called by client code that intends to cause a disconnect.
 * It should never be called in reaction to a disconnect.
 *
 * @param {*} arg The argument to send with the 'disconnect' message.
 */
lib.wam.Channel.prototype.disconnect = function(arg) {
  if (!this.isConnected) {
    console.warn(this.name + ': Already disconnected: ', lib.f.getStack());
    return;
  }

  if (!this.transport_.isConnected) {
    this.isConnected = false;
    return;
  }

  var outMessage = new lib.wam.OutMessage(this, 'disconnect', arg);
  outMessage.onSend.addListener(function() {
      console.log('onSend');
      this.onDisconnect(lib.wam.Channel.source.LOCAL, arg);
    }.bind(this));

  outMessage.send();
};

/**
 * Record the fact that the given message as open.
 *
 * Any incoming messages that are 'regarding' the outMessage.subject will
 * be routed to the onReply event of outMessage.
 *
 * @param {lib.wam.OutMessage} The message to mark as open.
 */
lib.wam.Channel.prototype.openMessage = function(outMessage) {
  var subject = outMessage.subject;

  if (!outMessage.isOpen || !subject)
    throw new Error('Message isn\'t ready to be open.');

  if (subject in this.openMessages_)
    throw new Error('Subject already open: ' + subject);

  this.openMessages_[subject] = outMessage;
};

/**
 * Marked a given message as closed.
 *
 * @param {lib.wam.OutMessage} The message to mark as closed.
 */
lib.wam.Channel.prototype.closeMessage = function(outMessage) {
  var subject = outMessage.subject;

  if (outMessage.isOpen || !subject)
    throw new Error('Message isn\'t ready to be closed.');

  if (!(subject in this.openMessages_))
    throw new Error('Attempt to close unknown subject: ' + subject);

  delete this.openMessages_[subject];
};

/**
 * Return the opened message associated with the given subject.
 *
 * @return {lib.wam.OutMessage} The open message.
 */
lib.wam.Channel.prototype.getOpenMessage = function(subject) {
  if (!(subject in this.openMessages_))
    return null;

  return this.openMessages_[subject];
};

/**
 * Route an incoming message to the correct onReply or channel message handler.
 */
lib.wam.Channel.prototype.routeMessage_ = function(inMessage) {
  if ((this.verbose & lib.wam.Channel.verbosity.IN) ||
      (inMessage.isSynthetic &&
       this.verbose & lib.wam.Channel.verbosity.SYNTHETIC)) {
    console.log(this.name + '/' + (inMessage.isSynthetic ? '*' : '') + 'IN: ' +
                this.summarize_(inMessage) +
                ',', inMessage.arg);
  }

  if (inMessage.regardingSubject) {
    if (!inMessage.regardingMessage) {
      // The message has a regardingSubject, but no corresponding
      // regardingMessage was found.  That's a problem.
      console.warn(this.name + ': Got message for unknown subject: ' +
                   inMessage.regardingSubject);
      console.log(inMessage);

      if (inMessage.isOpen)
        inMessage.replyError('wam.Error.UnknownSubject', [inMessage.subject]);
      return;
    }

    inMessage.regardingMessage.onReply(inMessage);

    if (inMessage.isFinalReply) {
      if (!inMessage.regardingMessage.isOpen) {
        console.warn(this.name + ': Outbound closed a regardingMessage that ' +
                   'isn\'t open: outbound: ' +
                   inMessage.regardingMessage.name + '/' +
                   inMessage.regardingSubject + ', ' +
                   'final reply: ' + inMessage.name + '/' + inMessage.subject);
      }

      inMessage.regardingMessage.onClose();
    }

  } else {
    inMessage.dispatch(this, lib.wam.Channel.on);
  }
};

/**
 * Handle a raw message from the transport object.
 */
lib.wam.Channel.prototype.onTransportMessage_ = function(value) {
  this.routeMessage_(new lib.wam.InMessage(this, value));
};

/**
 * Handler for transport disconnects.
 */
lib.wam.Channel.prototype.onTransportDisconnect_ = function() {
  if (!this.isConnected)
    return;

  this.onDisconnect(lib.wam.Channel.source.TRANSPORT,
                    {reason: 'Transport disconnected.'});
};

/**
 * Internal bookkeeping for disconnect events.
 */
lib.wam.Channel.prototype.onDisconnect_ = function(source, arg) {
  this.isConnected = false;

  if (this.transport_.isConnected)
    this.transport_.disconnect();

  // Construct synthetic 'error' messages to close out any orphans.
  for (var subject in this.openMessages_) {
    this.injectMessage('error',
                       lib.wam.errorManager.createMessageArg(
                           'wam.Error.ChannelDisconnect', [this.name]),
                       subject);
  }
};

/**
 * Message handlers, bound to a lib.wam.Channel instance in the constructor.
 *
 * These functions are invoked with an instance of lib.wam.fs.Channel
 * as `this`, in response to some inbound lib.wam.Message.
 */
lib.wam.Channel.on = {};

/**
 * Remote end initiated a disconnect.
 */
lib.wam.Channel.on['disconnect'] = function(inMessage) {
  this.onDisconnect(lib.wam.Channel.source.REMOTE, inMessage.arg);
};

/**
 * Remote end is offering a handshake.
 */
lib.wam.Channel.on['handshake'] = function(inMessage) {
  if (inMessage.arg.channelProtocol.name != lib.wam.Channel.protocolName) {
    inMessage.replyError('wam.Error.InvalidChannelProtocol',
                         [inMessage.arg.channelProtocol.name]);
    return;
  }

  if (inMessage.arg.channelProtocol.version !=
      lib.wam.Channel.protocolVersion) {
    inMessage.replyError('wam.Error.InvalidChannelVersion',
                         [inMessage.arg.channelProtocol.version]);
    return;
  }

  var readySender = new lib.wam.ready.Sender(inMessage);
  this.onHandshakeOffered(readySender, inMessage.arg.payload);

  if (readySender.state == lib.wam.ready.state.WAIT) {
    readySender.closeError('wam.Error.HandshakeDeclined',
                           ['Declined by default.']);
  }
};
