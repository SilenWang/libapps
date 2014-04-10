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
 * This has the side-effect of setting this.handshake to an object with
 * 'response' and 'request' properties, for the lib.wam.ready.Response and
 * lib.wam.ready.Request instances used on either end of this handshake.
 */
lib.wam.Channel.Tests.prototype.setupHandshake = function(
    opt_callback, opt_offerPayload, opt_acceptPayload) {
  var offerPayload = opt_offerPayload || 'TEST PAYLOAD';
  var acceptPayload = opt_acceptPayload || offerPayload;

  this.handshake = {response: null, request: null};

  this.channelB.onHandshakeOffered.addListener(
      function(offerEvent) {
        var readyResponse = new lib.wam.ready.Response(offerEvent.inMessage);
        this.handshake.response = readyResponse;

        if (opt_callback)
          opt_callback(this.handshake);

        if (offerEvent.inMessage.arg.payload == acceptPayload) {
          readyResponse.replyReady();
          offerEvent.response = readyResponse;
        }
      }.bind(this));

  var readyRequest = new lib.wam.ready.Request();
  readyRequest.sendRequest(this.channelA.createHandshakeMessage(offerPayload));
  this.handshake.request = readyRequest;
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

  result.assertEQ(Object.keys(this.channelA.openOutMessages_).length,
                  0, 'channel a all closed');
  result.assertEQ(Object.keys(this.channelB.openOutMessages_).length,
                  0, 'channel b all closed');
};

/**
 * Asserts that the handshake is properly closed on both ends.
 */
lib.wam.Channel.Tests.prototype.assertHandshakeClosed = function(result) {
  var handshake = this.handshake;
  result.assert(!!handshake, 'handshake exists');

  result.assert(!handshake.request.outMessage.isOpen,
                'request: outMessage !isOpen');
  result.assert(!handshake.request.inReady.isOpen,
                'request: inReady !isOpen');

  result.assert(!handshake.response.inMessage.isOpen,
                'response: inMessage !isOpen');
  result.assert(!handshake.response.outReady.isOpen,
                'response: outReady !isOpen');

  result.assertEQ(handshake.response.readyState, lib.wam.ready.state.CLOSED,
                  'ready response CLOSED');
  result.assertEQ(handshake.request.readyState, lib.wam.ready.state.CLOSED,
                  'ready request CLOSED');
};

/**
 * Test that a plain vanilla handshake succeeds on both sides.
 */
lib.wam.Channel.Tests.addTest('handshake-ready', function(result, cx) {
    this.setupHandshake(function(ready) {
        result.assert(!!ready.request, 'ready.request exists');
        result.assert(!!ready.response, 'ready.response exists');

        ready.response.onReady.addListener(function() {
            result.assertEQ(ready.response.readyState,
                            lib.wam.ready.state.READY,
                            'ready.response is READY');
          });

        ready.request.onReady.addListener(function() {
            result.assertEQ(ready.request.readyState,
                            lib.wam.ready.state.READY,
                            'ready.request is READY');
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
        result.assert(!!ready.request, 'ready.request exists');
        result.assert(!!ready.response, 'ready.response exists');

        ready.response.onError.addListener(function() {
            result.assertEQ(ready.response.readyState,
                            lib.wam.ready.state.ERROR,
                            'ready.response is ERROR');
          });

        ready.request.onError.addListener(function() {
            result.assertEQ(ready.request.readyState,
                            lib.wam.ready.state.ERROR,
                            'ready.request is ERROR');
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
        this.handshake.request.onReady.addListener(function() {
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
        this.handshake.request.onReady.addListener(function() {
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
        this.handshake.request.onReady.addListener(function() {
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
        this.handshake.request.onReady.addListener(function() {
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
lib.wam.Channel.Tests.addTest
('handshake-request-close-ok', function(result, cx) {
  // When the handshake completes, disconnect the channel.
  this.setupHandshake(function() {
      this.handshake.request.onReady.addListener(function() {
          this.handshake.request.closeOk(null);
        }.bind(this));

      this.handshake.response.onClose.addListener(function() {
          result.assertEQ(this.handshake.response.inFinal.name, 'ok');
        }.bind(this));

      this.handshake.request.onClose.addListener(function() {
          this.assertHandshakeClosed(result);
          this.assertChannelOpen(result);
          result.pass();
        }.bind(this));

    }.bind(this));

  result.requestTime(1000);
});

/**
 * Test that the "offerrer" can close the handshake and leave no open messages
 * on either end.
 */
lib.wam.Channel.Tests.addTest
('handshake-request-close-error', function(result, cx) {
  // When the handshake completes, disconnect the channel.
  this.setupHandshake(function() {
      var responseClosed = false;

      this.handshake.request.onReady.addListener(function() {
          this.handshake.request.closeError('wam.Error.MissingParameter',
                                            ['foo']);
        }.bind(this));

      this.handshake.response.onClose.addListener(function() {
          responseClosed = true;
          var inFinal = this.handshake.response.inFinal;
          result.assertEQ(inFinal.name, 'error');
          result.assertEQ(inFinal.arg.errorName,
                          'wam.Error.MissingParameter');
          result.assertEQ(inFinal.arg.errorArg.name, 'foo');
        }.bind(this));

      this.handshake.request.onClose.addListener(function() {
          result.assert(responseClosed);
          var inFinal = this.handshake.request.inFinal;
          result.assertEQ(inFinal.name, 'error');
          result.assertEQ(inFinal.arg.errorName,
                          'wam.Error.ReadyAbort');
          result.assertEQ(inFinal.arg.errorArg.abortErrorArg.errorName,
                          'wam.Error.MissingParameter');
          result.assertEQ(inFinal.arg.errorArg.abortErrorArg.errorArg.name,
                          'foo');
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
lib.wam.Channel.Tests.addTest
('handshake-response-close-ok', function(result, cx) {
  // When the handshake completes, disconnect the channel.
  this.setupHandshake(function() {
      var requestClosed = false;

      this.handshake.response.onReady.addListener(function() {
          this.handshake.response.closeOk(null);
        }.bind(this));


      this.handshake.request.onClose.addListener(function() {
          requestClosed = true;
          var inFinal = this.handshake.request.inFinal;
          result.assertEQ(inFinal.name, 'ok');
        }.bind(this));

      this.handshake.response.onClose.addListener(function() {
          result.assert(requestClosed);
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
lib.wam.Channel.Tests.addTest
('handshake-response-close-error', function(result, cx) {
  // When the handshake completes, disconnect the channel.
  this.setupHandshake(function() {
      var requestClosed = false;

      this.handshake.response.onReady.addListener(function() {
          this.handshake.response.closeError('wam.Error.MissingParameter',
                                             ['foo']);
        }.bind(this));

      this.handshake.request.onClose.addListener(function() {
          requestClosed = true;
          var inFinal = this.handshake.request.inFinal;
          result.assertEQ(inFinal.name, 'error');
          result.assertEQ(inFinal.arg.errorName,
                          'wam.Error.MissingParameter');
          result.assertEQ(inFinal.arg.errorArg.name, 'foo');
        }.bind(this));

      this.handshake.response.onClose.addListener(function() {
          result.assert(requestClosed);
          var inFinal = this.handshake.response.inFinal;
          result.assertEQ(inFinal.name, 'error');
          result.assertEQ(inFinal.arg.errorName,
                          'wam.Error.ReadyAbort');
          result.assertEQ(inFinal.arg.errorArg.abortErrorArg.errorName,
                          'wam.Error.MissingParameter');
          result.assertEQ(inFinal.arg.errorArg.abortErrorArg.errorArg.name,
                          'foo');
          this.assertHandshakeClosed(result);
          this.assertChannelOpen(result);
          result.pass();
        }.bind(this));

    }.bind(this));

  result.requestTime(1000);
});

/**
 * Test that dangling messages are cleaned up if a handshake is closed.
 */
lib.wam.Channel.Tests.addTest
('handshake-close-cleanup', function(result, cx) {
  // When the handshake completes, disconnect the channel.
  this.setupHandshake(function() {
      this.handshake.request.onReady.addListener(function() {
          this.handshake.request.send('test', null, function(inMessage) {
              result.assertEQ(inMessage.name, 'error');
              result.assertEQ(inMessage.arg.errorName,
                              'wam.Error.ParentMessageClosed');
              result.pass();
            }.bind(this));
        }.bind(this));

      this.handshake.response.onMessage.addListener(function(inMessage) {
          if (inMessage.name == 'test') {
            this.handshake.response.closeOk(null);
          } else if (inMessage.name != 'ok') {
            result.fail('Unexpected message: ' + inMessage.name);
          }
        }.bind(this));
    }.bind(this));

  result.requestTime(1000);
});
