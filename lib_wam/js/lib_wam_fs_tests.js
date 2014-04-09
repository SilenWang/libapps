// Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.rtdep('lib.wam.DirectTransport');

/**
 * A suite of tests covering lib.ipc.Channel, using a lib.ipc.DirectTransport.
 */
lib.wam.fs.Tests = new lib.TestManager.Suite('lib.wam.fs.Tests');

/**
 * Run before each test to reset the state.
 */
lib.wam.fs.Tests.prototype.preamble = function(cx) {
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
 * Set up a wam.FileSystem handshake from channel A to channel B.
 *
 * The callback is invoked once the handshake is ready for use.
 *
 * This has the side-effect of setting this.handshake to an object with
 * 'request' and 'response' properties, for the lib.wam.fs.handshake.Request
 * and lib.wam.fs.handshake.Response instances used on either end of this
 * handshake.
 */
lib.wam.fs.Tests.prototype.setupHandshake = function(callback) {
  this.handshake = {request: null, response: null};

  this.channelB.onHandshakeOffered.addListener(
      function(offerEvent) {
        if (!lib.wam.fs.handshake.testOffer(offerEvent.inMessage)) {
          console.log('handshake didn\'t match');
          return;
        }
        offerEvent.response = new lib.wam.fs.handshake.Response(
            offerEvent.inMessage);
        this.handshake.response = offerEvent.response;
        this.handshake.response.replyReady();
      }.bind(this));

  this.handshake.request = new lib.wam.fs.handshake.Request(this.channelA);
  this.handshake.request.onReady.addListener(callback);
  this.handshake.request.sendRequest();
};

lib.wam.fs.Tests.addTest('stat', function(result, cx) {
    this.setupHandshake(function() {
        var gotStat = false;

        this.handshake.response.onStat.addListener(function(inMessage) {
            result.assertEQ(inMessage.arg.path, '/test/stat');
            inMessage.replyOk(
                {type: 'data',
                 size: 10,
                 mtime: 20
                });
          });

        this.handshake.request.sendStat('/test/stat', function(inMessage) {
            gotStat = true;
            result.assertEQ(inMessage.name, 'ok');
            result.assertEQ(inMessage.arg.type, 'data');
            result.assertEQ(inMessage.arg.size, 10);
            result.assertEQ(inMessage.arg.mtime, 20);
            this.handshake.request.closeOk(null);
          }.bind(this));

        this.handshake.request.onClose.addListener(function() {
            result.assert(gotStat);
            result.pass();
          });
      }.bind(this));

    result.requestTime(1000);
  });

lib.wam.fs.Tests.addTest('open', function(result, cx) {
    this.setupHandshake(function() {
        var handshake = this.handshake;

        handshake.response.onOpen.addListener(function(openResponse) {
            result.assertEQ(openResponse.inMessage.name, 'open');
            result.assertEQ(openResponse.inMessage.arg.path, '/test/open');

            openResponse.onRead.addListener(function(inMessage) {
                result.assertEQ(inMessage.name, 'read');
                result.assertEQ(inMessage.arg.encoding, 'utf8-string');
                result.assertEQ(inMessage.arg.start, 0);
                result.assertEQ(inMessage.arg.count, 10);
                inMessage.replyOk('1234567890');
              });

            openResponse.replyReady({type: 'data', size: 10, mtime: 20});
          });

        var openRequest = handshake.request.createOpenRequest();
        openRequest.sendRequest('/test/open');
        openRequest.onReady.addListener(function(inMessage) {
            result.assertEQ(inMessage.name, 'ready');
            result.assertEQ(inMessage.arg.stat.type, 'data');
            result.assertEQ(inMessage.arg.stat.size, 10);
            result.assertEQ(inMessage.arg.stat.mtime, 20);

            openRequest.sendRead('utf8-string', 0, 10, function(inMessage) {
                result.assertEQ(inMessage.name, 'ok');
                result.assertEQ(inMessage.arg, '1234567890');
                openRequest.closeOk(null);
              });
          });

        openRequest.onClose.addListener(function() {
            result.assertEQ(openRequest.readyRequest.inFinal.name, 'ok');
            handshake.request.closeOk(null);
          });

        this.handshake.request.onClose.addListener(function() {
            result.pass();
          });

      }.bind(this));

    result.requestTime(1000);
  });

lib.wam.fs.Tests.addTest('execute', function(result, cx) {
    this.setupHandshake(function() {
        var handshake = this.handshake;

        handshake.response.onExecute.addListener(function(execResponse) {
            result.assertEQ(execResponse.inMessage.name, 'execute');
            var arg = execResponse.inMessage.arg;
            result.assertEQ(arg.path, '/test/execute');
            result.assertEQ(arg.execArg, 'argstr');
            result.assertEQ(typeof arg.execEnv, 'object');
            result.assertEQ(arg.execEnv.TERM, 'hterm');
            result.assertEQ(typeof arg.tty, 'object');
            result.assertEQ(arg.tty.isatty, true);
            result.assertEQ(arg.tty.rows, 24);
            result.assertEQ(arg.tty.columns, 80);

            execResponse.onStdIn.addListener(function(inMessage) {
                result.assertEQ(inMessage.name, 'stdin');
                if (inMessage.arg == 'test-stdout') {
                  execResponse.sendStdOut('hello stdout!');
                } else if (inMessage.arg == 'test-stderr') {
                  execResponse.sendStdErr('hello stderr!');
                } else {
                  result.fail('unknown stdin: ' + iMessage.arg);
                }
              });

            execResponse.replyReady({isatty: false});
          });

        var execRequest = handshake.request.createExecuteRequest();
        execRequest.setTTY(true, 24, 80);
        execRequest.sendRequest('/test/execute', 'argstr', {TERM: 'hterm'});

        execRequest.onReady.addListener(function(inMessage) {
            result.assertEQ(inMessage.name, 'ready');
            execRequest.sendStdIn('test-stdout');
          });

        execRequest.onClose.addListener(function() {
            result.assertEQ(execRequest.readyRequest.inFinal.name, 'ok');
            result.pass();
          });

        execRequest.onStdOut.addListener(function(inMessage) {
            result.assertEQ(inMessage.name, 'stdout');
            result.assertEQ(inMessage.arg, 'hello stdout!');
            execRequest.sendStdIn('test-stderr');
          });

        execRequest.onStdErr.addListener(function(inMessage) {
            result.assertEQ(inMessage.name, 'stderr');
            result.assertEQ(inMessage.arg, 'hello stderr!');
            execRequest.closeOk();
          });

      }.bind(this));

    result.requestTime(1000);
  });
