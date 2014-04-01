// Copyright (c) 2013 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.rtdep('lib.wam.errorManager', 'lib.wam.ready.Receiver');

/**
 * Create a new outbound message for the given channel.
 *
 * @param {lib.wam.Channel} channel The channel that received the value.
 * @param {Object} value The value received on the channel.
 */
lib.wam.OutMessage = function(channel, name, arg, opt_regardingMessage) {
  this.channel = channel;
  this.name = name;
  this.arg = arg;
  this.subject = null;

  if (opt_regardingMessage) {
    this.regardingMessage = opt_regardingMessage;
    this.regardingSubject = opt_regardingMessage.subject;
  }

  this.isFinalReply = (name == 'ok' || name == 'error');

  this.isOpen = false;

  this.onClose = new lib.Event(this.onClose_.bind(this));
  this.onReply = new lib.Event();
  this.onSend = new lib.Event();
};

/**
 * Convert this object into a plain JS Object ready to send over a transport.
 */
lib.wam.OutMessage.prototype.toValue = function() {
  var value = {
    'name': this.name,
    'arg': this.arg,
  };

  if (this.subject)
    value['subject'] = this.subject;

  if (this.regardingSubject)
    value['regarding'] = this.regardingSubject;

  return value;
};

/**
 * Prepare this message for sending, then send it.
 *
 * This is the correct way to cause a message to be sent.  Do not directly
 * call lib.wam.Channel..sendMessage, as you'll end up skipping the bookeeping
 * done by this method.
 */
lib.wam.OutMessage.prototype.send = function() {
  if (this.onReply.observers.length && !this.subject) {
    this.subject = lib.wam.guid();
    this.isOpen = true;
    this.channel.openMessage(this);
  }

  if (this.isFinalReply) {
    if (!this.regardingMessage) {
      console.warn('Final reply without a regardingMessage?');
    } else if (!this.regardingMessage.isOpen) {
      console.warn('Final reply on a closed regardingMessage?');
    } else {
      this.regardingMessage.onClose();
    }
  }

  var onSend = this.onSend.observers > 0 ? this.onSend.bind(this) : null;
  this.channel.sendMessage(this, onSend);
};

/**
 * Convenience method to send this message and wait for a 'ready' reply.
 *
 * @return {lib.wam.ready.Receiver} A new ready.Receiver context.
 */
lib.wam.OutMessage.prototype.waitReady = function() {
  var readyReceiver = new lib.wam.ready.Receiver(this);
  this.send();
  return readyReceiver;
};

/**
 * Internal bookeeping needed when the message is closed.
 */
lib.wam.OutMessage.prototype.onClose_ = function() {
  this.isOpen = false;
  this.channel.closeMessage(this);
};
