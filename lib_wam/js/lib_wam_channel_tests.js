// Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.rtdep('lib.wam.DirectTransport');

/**
 * A suite of tests covering lib.wam.Channel, using a lib.wam.DirectTransport.
 */
lib.wam.Channel.Tests = new lib.TestManager.Suite('lib.wam.Channel.Tests');

/**
 * Run before each test to reset the state.
 */
lib.wam.Channel.Tests.prototype.preamble = function(cx) {
    this.transportA = new lib.wam.DirectTransport('A');
    this.transportB = new lib.wam.DirectTransport('B');
    this.transportA.connect(this.transportB);

    window.channelA = this.channelA = new lib.wam.Channel(this.transportA);
    window.channelA.name = 'A-to-B';

    window.channelB = this.channelB = new lib.wam.Channel(this.transportB);
    window.channelB.name = 'B-to-A';

    if (true) {
      this.channelA.verbose =
          this.channelB.verbose = (lib.wam.Channel.verbosity.OUT |
                                   lib.wam.Channel.verbosity.SYNTHETIC);
    }
};

/**
 * Set up a handshake from channel A to channel B.
 *
 * The callback is invoked from the onHandshakeOffered event of channel B,
 * before the ready reply has been sent.
 *
 * This has the side-effect of setting this.handshakeReady to an object with
 * 'sender' and 'receiver' properties, for the lib.wam.ready.Sender and
 * lib.wam.ready.Receiver instances used on either end of this handshake.
 */
lib.wam.Channel.Tests.prototype.setupHandshake = function(
    opt_callback, opt_offerPayload, opt_acceptPayload) {
  var offerPayload = opt_offerPayload || 'TEST PAYLOAD';
  var acceptPayload = opt_acceptPayload || offerPayload;

  this.handshakeReady = {sender: null, receiver: null};

  this.channelB.onHandshakeOffered.addListener(
      function(readySender, payload) {
        this.handshakeReady.sender = readySender;

        if (opt_callback)
          opt_callback(this.handshakeReady);

        if (payload == acceptPayload)
          readySender.sendReady();
      }.bind(this));

  this.handshakeReady.receiver = this.channelA.offerHandshake(offerPayload);

  return this.handshakeReady;
};

/**
 * Asserts that channel A and channel B and the underlying transports are open.
 */
lib.wam.Channel.Tests.prototype.assertChannelOpen = function(result) {
  result.assert(this.transportA.isConnected, 'transport a open');
  result.assert(this.transportB.isConnected, 'transport b open');

  result.assert(this.channelA.isConnected, 'channel a open');
  result.assert(this.channelB.isConnected, 'channel b open');
};

/**
 * Asserts that channel A and channel B and the underlying transports are NOT
 * open, and that there are no open messages.
 */
lib.wam.Channel.Tests.prototype.assertChannelClosed = function(result) {
  result.assert(!this.transportA.isConnected, 'transport a disco');
  result.assert(!this.transportB.isConnected, 'transport b disco');

  result.assert(!this.channelA.isConnected, 'channel a disco');
  result.assert(!this.channelB.isConnected, 'channel b disco');

  result.assertEQ(Object.keys(this.channelA.openMessages_).length,
                  0, 'channel a all closed');
  result.assertEQ(Object.keys(this.channelB.openMessages_).length,
                  0, 'channel b all closed');
};

/**
 * Asserts that the handshake is properly closed on both ends.
 */
lib.wam.Channel.Tests.prototype.assertHandshakeClosed = function(result) {
  var ready = this.handshakeReady;
  result.assert(!!ready, 'handshakeReady exists');

  result.assert(!ready.receiver.outMessage.isOpen,
                'receiver: outMessage !isOpen');
  result.assert(!ready.receiver.inReady.isOpen,
                'receiver: inReady !isOpen');

  result.assert(!ready.sender.inMessage.isOpen,
                'sender: inMessage !isOpen');
  result.assert(!ready.sender.outReady.isOpen,
                'sender: outReady !isOpen');

  result.assertEQ(ready.sender.state, lib.wam.ready.state.CLOSED,
                  'ready sender CLOSED');
  result.assertEQ(ready.receiver.state, lib.wam.ready.state.CLOSED,
                  'ready receiver CLOSED');
};

/**
 * Test that a plain vanilla handshake succeeds on both sides.
 */
lib.wam.Channel.Tests.addTest('handshake-ready', function(result, cx) {
    this.setupHandshake(function(ready) {
        result.assert(!!ready.receiver, 'ready.receiver exists');
        result.assert(!!ready.sender, 'ready.sender exists');

        ready.sender.onReady.addListener(function() {
            result.assertEQ(ready.sender.state, lib.wam.ready.state.READY,
                            'ready.sender is READY');
          });

        ready.receiver.onReady.addListener(function() {
            result.assertEQ(ready.receiver.state, lib.wam.ready.state.READY,
                            'ready.receiver is READY');
            result.pass();
          });
      }.bind(this));

    result.requestTime(1000);
  });

/**
 * Test that an unknown payload causes a failed handshake on both sides.
 */
lib.wam.Channel.Tests.addTest('handshake-error', function(result, cx) {
    this.setupHandshake(function(ready) {
        result.assert(!!ready.receiver, 'ready.receiver exists');
        result.assert(!!ready.sender, 'ready.sender exists');

        ready.sender.onError.addListener(function() {
            result.assertEQ(ready.sender.state, lib.wam.ready.state.ERROR,
                            'ready.sender is ERROR');
          });

        ready.receiver.onError.addListener(function() {
            result.assertEQ(ready.receiver.state, lib.wam.ready.state.ERROR,
                            'ready.receiver is ERROR');
            result.pass();
          });
      }, 'PAYLOAD A', 'PAYLOAD B');

    result.requestTime(1000);
  });

/**
 * Test that a disconnect commend ends the handshake and leaves no
 * open messages on either end.
 */
lib.wam.Channel.Tests.addTest('channel-a-disco', function(result, cx) {
    // When the handshake completes, disconnect the channel.
    this.setupHandshake(function() {
        this.handshakeReady.receiver.onReady.addListener(function() {
            this.channelA.disconnect('bye bye');
          }.bind(this));
      }.bind(this));

    // When channel B sees the disconnect, wait 100ms for the state to settle,
    // then check for a proper shutdown.
    this.transportB.onDisconnect.addListener(function(source, arg) {
        setTimeout(function() {
            this.assertHandshakeClosed(result);
            this.assertChannelClosed(result);
            result.pass();
          }.bind(this), 100);
      }.bind(this));

    result.requestTime(1000);
  });

/**
 * Test that a disconnect commend ends the handshake and leaves no
 * open messages on either end.
 */
lib.wam.Channel.Tests.addTest('channel-b-disco', function(result, cx) {
    // When the handshake completes, disconnect the channel.
    this.setupHandshake(function() {
        this.handshakeReady.receiver.onReady.addListener(function() {
            this.channelB.disconnect('bye bye');
          }.bind(this));
      }.bind(this));

    // When channel B sees the disconnect, wait 100ms for the state to settle,
    // then check for a proper shutdown.
    this.transportA.onDisconnect.addListener(function(source, arg) {
        setTimeout(function() {
            this.assertHandshakeClosed(result);
            this.assertChannelClosed(result);
            result.pass();
          }.bind(this), 100);
      }.bind(this));

    result.requestTime(1000);
  });

/**
 * Test that a transport disconnect breaks the handshake and leaves no
 * open messages on either end.
 */
lib.wam.Channel.Tests.addTest('transport-a-fail', function(result, cx) {
    // When the handshake completes, disconnect the transport with prejudice.
    this.setupHandshake(function() {
        this.handshakeReady.receiver.onReady.addListener(function() {
            this.transportA.disconnect();
          }.bind(this));
      }.bind(this));

    // When transport B sees the disconnect, wait 100ms for the state to settle,
    // then check for a proper shutdown.
    this.transportB.onDisconnect.addListener(function(source, arg) {
        setTimeout(function() {
            this.assertHandshakeClosed(result);
            this.assertChannelClosed(result);
            result.pass();
          }.bind(this), 100);
      }.bind(this));

    result.requestTime(1000);
  });

/**
 * Test that a transport disconnect breaks the handshake and leaves no
 * open messages on either end.
 */
lib.wam.Channel.Tests.addTest('transport-b-fail', function(result, cx) {
    // When the handshake completes, disconnect the transport with prejudice.
    this.setupHandshake(function() {
        this.handshakeReady.receiver.onReady.addListener(function() {
            this.transportB.disconnect();
          }.bind(this));
      }.bind(this));

    // When transport A sees the disconnect, wait 100ms for the state to settle,
    // then check for a proper shutdown.
    this.transportA.onDisconnect.addListener(function(source, arg) {
        setTimeout(function() {
            this.assertHandshakeClosed(result);
            this.assertChannelClosed(result);
            result.pass();
          }.bind(this), 100);
      }.bind(this));

    result.requestTime(1000);
  });

/**
 * Test that the "offerrer" can close the handshake and leave no open messages
 * on either end.
 */
lib.wam.Channel.Tests.addTest('handshake-offerrer-close', function(result, cx) {
    // When the handshake completes, disconnect the channel.
    this.setupHandshake(function() {
        this.handshakeReady.receiver.onReady.addListener(function() {
            this.handshakeReady.receiver.closeOk(null);
          }.bind(this));

        this.handshakeReady.receiver.onClose.addListener(function() {
            this.assertHandshakeClosed(result);
            this.assertChannelOpen(result);
            result.pass();
          }.bind(this));

      }.bind(this));

    result.requestTime(1000);
  });

/**
 * Test that the "accepter" can close the handshake and leave no open messages
 * on either end.
 */
lib.wam.Channel.Tests.addTest('handshake-accepter-close', function(result, cx) {
    // When the handshake completes, disconnect the channel.
    this.setupHandshake(function() {
        this.handshakeReady.sender.onReady.addListener(function() {
            this.handshakeReady.sender.closeOk(null);
          }.bind(this));

        this.handshakeReady.sender.onClose.addListener(function() {
            this.assertHandshakeClosed(result);
            this.assertChannelOpen(result);
            result.pass();
          }.bind(this));

      }.bind(this));

    result.requestTime(1000);
  });
