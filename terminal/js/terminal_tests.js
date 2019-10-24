// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview chrome://terminal unit tests.
 */

describe('terminal_tests.js', () => {

/**
 * Create the #terminal div in the document for testing, and start mocks.
 */
beforeEach(function() {
  const document = window.document;
  const div = this.div = document.createElement('div');
  div.setAttribute('id', 'terminal');
  div.style.position = 'absolute';
  div.style.height = '100%';
  div.style.width = '100%';
  document.body.appendChild(div);
  this.mockTerminalPrivateController = MockTerminalPrivate.start();
  this.mockTerminalPrivate = this.mockTerminalPrivateController.instance;
});

/**
 * Remove the #terminal div from the document, and stop mocks.
 */
afterEach(function() {
  document.body.removeChild(this.div);
  this.mockTerminalPrivateController.stop();
});

/**
 *  init.
 */
it('opens-process-in-init', function(done) {
  this.mockTerminalPrivateController.addObserver(
      'openTerminalProcess', (processName, args) => {
        assert.equal('vmshell', processName);
        assert.lengthOf(args, 1);
        assert.match(args[0], /^--startup_id=\d+$/);
        setTimeout(done, 0);
      });
  terminal.init();
});

it('does-not-exit-on-first-output', function(done) {
  let exitCalled = false;
  const pid = 'pid1234';
  this.mockTerminalPrivate.openTerminalProcessId = pid;

  this.mockTerminalPrivateController.addObserver(
      'openTerminalProcess', (processName, args) => {
        // Stub out exit to know when it is called.
        term.command.exit = () => { exitCalled = true; };
        // Send output1 after openTerminalProcess completes.
        setTimeout(sendOutput1, 0);
      });
  const sendOutput1 = () => {
    this.mockTerminalPrivate.onProcessOutput.addListener(onOutput1);
    this.mockTerminalPrivate.onProcessOutput.dispatch(pid, 'exit', 'text');
  };
  const onOutput1 = () => {
    assert.isFalse(exitCalled);
    this.mockTerminalPrivate.onProcessOutput.removeListener(onOutput1);
    this.mockTerminalPrivate.onProcessOutput.addListener(onOutput2);
    // Send output 2.
    this.mockTerminalPrivate.onProcessOutput.dispatch(pid, 'exit', 'text');
  };
  const onOutput2 = () => {
    assert.isTrue(exitCalled);
    this.mockTerminalPrivate.onProcessOutput.removeListener(onOutput2);
    done();
  };

  const term = terminal.init();
});

});
