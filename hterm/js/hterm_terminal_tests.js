// Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview hterm.Terminal unit tests.
 */

hterm.Terminal.Tests = new lib.TestManager.Suite('hterm.Terminal.Tests');

hterm.Terminal.Tests.prototype.setup = function(cx) {
  this.setDefaults(cx,
      { visibleColumnCount: 80,
        visibleRowCount: 24,
      });
};

/**
 * Clear out the current document and create a new hterm.Terminal object for
 * testing.
 *
 * Called before each test case in this suite.
 */
hterm.Terminal.Tests.prototype.preamble = function(result, cx) {
  var document = cx.window.document;

  document.body.innerHTML = '';

  var div = this.div = document.createElement('div');
  div.style.position = 'absolute';
  div.style.height = '100%';
  div.style.width = '100%';

  document.body.appendChild(div);

  cx.window.terminal = this.terminal = new hterm.Terminal();

  this.terminal.decorate(div);
  this.terminal.setHeight(this.visibleRowCount);
  this.terminal.setWidth(this.visibleColumnCount);

  MockNotification.start();
};

/**
 * Restore any mocked out objects.
 *
 * Called after each test case in this suite.
 */
hterm.Terminal.Tests.prototype.postamble = function(result, cx) {
  MockNotification.stop();
};

/**
 * Overridden addTest method.
 *
 * Every test in this suite needs to wait for the terminal initialization to
 * complete asynchronously.  Rather than stick a bunch of boilerplate into each
 * test case, we use this overridden addTest method to add a proxy around the
 * actual test.
 */
hterm.Terminal.Tests.addTest = function(name, callback) {
  function testProxy(result, cx) {
    var self = this;
    setTimeout(function() {
        self.terminal.setCursorPosition(0, 0);
        callback.apply(self, [result, cx]);
      }, 0);

    result.requestTime(200);
  }

  lib.TestManager.Suite.addTest.apply(this, [name, testProxy]);
};

hterm.Terminal.Tests.addTest('dimensions', function(result, cx) {
    for (var i = 0; i < this.visibleColumnCount; i++) {
      this.terminal.interpret(parseInt(i / 10));
    }

    this.terminal.interpret('\n');

    for (var i = 0; i < this.visibleColumnCount; i++) {
      this.terminal.interpret(i % 10);
    }

    this.terminal.interpret('\n');

    var divSize = hterm.getClientSize(this.div);
    var scrollPort = this.terminal.scrollPort_;
    var innerWidth = divSize.width - scrollPort.currentScrollbarWidthPx;

    result.assertEQ(innerWidth, scrollPort.getScreenWidth());
    result.assertEQ(divSize.height, scrollPort.getScreenHeight());

    result.assertEQ(Math.floor(innerWidth / scrollPort.characterSize.width),
                    this.visibleColumnCount);
    result.assertEQ(divSize.height / scrollPort.characterSize.height,
                    this.visibleRowCount);

    result.assertEQ(this.terminal.screen_.getWidth(), this.visibleColumnCount);
    result.assertEQ(this.terminal.screen_.getHeight(), this.visibleRowCount);

    result.pass();
  });

/**
 * Fill the screen with 'X' characters one character at a time, in a way
 * that should stress the cursor positioning code.
 */
hterm.Terminal.Tests.addTest('plaintext-stress-cursor-ltr',
                             function(result, cx) {
    for (var col = 0; col < this.visibleColumnCount; col++) {
      for (var row = 0; row < this.visibleRowCount; row++) {
        this.terminal.screen_.setCursorPosition(row, col);
        this.terminal.screen_.insertString('X');
      }
    }

    result.pass();
  });

/**
 * Fill the screen with 'X' characters one character at a time, in a way
 * that should stress the cursor positioning code and the overwriteString()
 * code.
 */
hterm.Terminal.Tests.addTest('plaintext-stress-cursor-rtl',
                             function(result, cx) {
    for (var col = this.visibleColumnCount - 1; col >= 0; col--) {
      for (var row = 0; row < this.visibleRowCount; row++) {
        this.terminal.screen_.setCursorPosition(row, col);
        this.terminal.screen_.overwriteString('X');
      }
    }

    result.pass();
  });

/**
 * Fill the terminal with a lot of text as quickly as possible.
 *
 * This test doesn't actually assert anything, but the timing data in the test
 * log is useful.
 */
hterm.Terminal.Tests.addTest('plaintext-stress-insert',
                             function(result, cx) {
    var chunkSize = 1000;
    var testCount = 10;
    var self = this;

    function test(count) {
      for (var i = count * chunkSize; i < (count + 1) * chunkSize; i++) {
        if (i != 0)
          self.terminal.newLine();
        self.terminal.screen_.insertString(
            'line ' + i + ': All work and no play makes jack a dull boy.');
      }

      if (count + 1 >= testCount) {
        result.pass();
      } else {
        result.requestTime(200);
        setTimeout(test, 0, count + 1);
      }
    }

    test(0);
  });

/**
 * Test that accounting of desktop notifications works, and that they are
 * closed under the right circumstances.
 */
hterm.Terminal.Tests.addTest('desktop-notification-bell-test',
                             function(result, cx) {
    this.terminal.desktopNotificationBell_ = true;

    // If we have focus, then no notifications should show.
    this.terminal.document_.hasFocus = function() { return true; };

    // Ring the bell, but nothing shows up.
    result.assertEQ(0, this.terminal.bellNotificationList_.length);
    result.assertEQ(0, Notification.count);
    this.terminal.ringBell();
    this.terminal.ringBell();
    this.terminal.ringBell();
    this.terminal.ringBell();
    result.assertEQ(0, this.terminal.bellNotificationList_.length);
    result.assertEQ(0, Notification.count);

    // If we don't have focus, then notifications should show.
    this.terminal.document_.hasFocus = function() { return false; };

    // Gaining focus closes all desktop notifications.
    result.assertEQ(0, this.terminal.bellNotificationList_.length);
    result.assertEQ(0, Notification.count);
    this.terminal.ringBell();
    result.assertEQ(1, this.terminal.bellNotificationList_.length);
    result.assertEQ(1, Notification.count);
    this.terminal.ringBell();
    result.assertEQ(2, this.terminal.bellNotificationList_.length);
    result.assertEQ(2, Notification.count);
    this.terminal.onFocusChange_(true);
    result.assertEQ(0, this.terminal.bellNotificationList_.length);
    result.assertEQ(0, Notification.count);

    // A user click closes all desktop notifications.
    this.terminal.ringBell();
    this.terminal.ringBell();
    result.assertEQ(2, this.terminal.bellNotificationList_.length);
    result.assertEQ(2, Notification.count);
    this.terminal.bellNotificationList_[0].onclick(null);
    result.assertEQ(0, this.terminal.bellNotificationList_.length);
    result.assertEQ(0, Notification.count);

    result.pass();
  });

/**
 * Make sure lines that are at the limit of the screen don't trigger a wrap.
 */
hterm.Terminal.Tests.addTest('no-wrap-lines', function(result, cx) {
    const line = 'x'.repeat(this.visibleColumnCount);
    var node;

    this.terminal.interpret(
        // One short of the width.
        line.slice(0, -1) + '\r\n' +
        // Exactly the width, and a newline.
        line + '\r\n' +
        // Exactly the width (sans newline).
        line
    );

    node = this.terminal.getRowNode(0);
    result.assertEQ(line.slice(0, -1), node.textContent);
    result.assertEQ(null, node.getAttribute('line-overflow'));

    node = this.terminal.getRowNode(1);
    result.assertEQ(line, node.textContent);
    result.assertEQ(null, node.getAttribute('line-overflow'));

    node = this.terminal.getRowNode(2);
    result.assertEQ(line, node.textContent);
    result.assertEQ(null, node.getAttribute('line-overflow'));

    result.pass();
  });

/**
 * Make sure long wrapped lines are marked as such.
 */
hterm.Terminal.Tests.addTest('wrap-long-line-forward', function(result, cx) {
    const line = 'x'.repeat(this.visibleColumnCount);
    var node;

    this.terminal.interpret(line.repeat(2) + 'abc');

    node = this.terminal.getRowNode(0);
    result.assertEQ(line, node.textContent);
    result.assertEQ('true', node.getAttribute('line-overflow'));

    node = this.terminal.getRowNode(1);
    result.assertEQ(line, node.textContent);
    result.assertEQ('true', node.getAttribute('line-overflow'));

    node = this.terminal.getRowNode(2);
    result.assertEQ('abc', node.textContent);
    result.assertEQ(null, node.getAttribute('line-overflow'));

    result.pass();
  });

/**
 * Make sure long wrapped lines are marked as such when updated.
 * This is how screen displays its scrollback.
 */
hterm.Terminal.Tests.addTest('wrap-long-line-update', function(result, cx) {
    const colCount = this.visibleColumnCount;
    var node;

    // Move the cursor to the end of the first row, then write a string that
    // wraps around to the next row to set the overflow flag.
    this.terminal.screen_.setCursorPosition(0, colCount - 1);
    this.terminal.interpret('abc');

    node = this.terminal.getRowNode(0);
    result.assertEQ(lib.f.getWhitespace(colCount - 1) + 'a', node.textContent);
    result.assertEQ('true', node.getAttribute('line-overflow'));

    node = this.terminal.getRowNode(1);
    result.assertEQ('bc', node.textContent);
    result.assertEQ(null, node.getAttribute('line-overflow'));

    // Move back to the first row to update it.
    this.terminal.screen_.setCursorPosition(0, 0);
    this.terminal.interpret('xyz');

    node = this.terminal.getRowNode(0);
    result.assertEQ('xyz' + lib.f.getWhitespace(colCount - 4) + 'a',
                    node.textContent);
    result.assertEQ('true', node.getAttribute('line-overflow'));

    node = this.terminal.getRowNode(1);
    result.assertEQ('bc', node.textContent);
    result.assertEQ(null, node.getAttribute('line-overflow'));

    result.pass();
  });
