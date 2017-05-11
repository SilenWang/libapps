// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview nasftp tests.
 */

nasftp.cli.Tests = new lib.TestManager.Suite('nasftp.cli.Tests');

/**
 * A mock object for nasftp.cli usage.
 */
const MockSftpCommandInstance = function(terminal) {
  this.terminal = terminal;
  this.io = terminal.io;
  this.sftpClient = new MockSftpClient();
  this.exited_ = false;
};

/**
 * Mock for the exit method.
 */
MockSftpCommandInstance.prototype.exit = function() {
  this.exited_ = true;
};

/**
 * Clear out the current document and create a new hterm.Terminal object for
 * testing.
 *
 * Called before each test case in this suite.
 */
nasftp.cli.Tests.prototype.preamble = function(result, cx) {
  const document = cx.window.document;

  document.body.innerHTML = '';

  const div = document.createElement('div');
  this.div = div;
  div.style.position = 'absolute';
  div.style.height = '100%';
  div.style.width = '100%';
  document.body.appendChild(div);

  this.terminal = new hterm.Terminal();
  this.instance = new MockSftpCommandInstance(this.terminal);

  this.terminal.decorate(div);
  this.cli = new nasftp.cli(this.instance);
  this.client = this.cli.client;
};

/**
 * Check random progressbar handling.
 */
nasftp.cli.Tests.addTest('nasftp-progressbar-random', function(result, cx) {
  const spinner = new nasftp.cli.ProgressBar(this.terminal);
  spinner.update();
  spinner.update();
  spinner.update();
  spinner.finish(true);
  result.pass();
});

/**
 * Check percent progressbar handling.
 */
nasftp.cli.Tests.addTest('nasftp-progressbar-percent', function(result, cx) {
  const spinner = new nasftp.cli.ProgressBar(this.terminal, 10);
  spinner.update(1);
  spinner.update(5);
  spinner.update(9);
  spinner.finish();
  spinner.summarize();
  result.pass();
});

/**
 * Check escape string handling.
 */
nasftp.cli.Tests.addTest('nasftp-escape-string', function(result, cx) {
  result.assertEQ('␀␁abc␍\t␡', this.cli.escapeString_('\x00\x01abc\r\t\x7f'));
  result.pass();
});

/**
 * Check basic input processing.
 */
nasftp.cli.Tests.addTest('nasftp-input-empty', function(result, cx) {
  this.cli.onInput_('\n')
    .then(() => result.pass(false));

  result.requestTime(2000);
});

/**
 * Check unknown command handling.
 */
nasftp.cli.Tests.addTest('nasftp-unknown-string', function(result, cx) {
  this.cli.dispatchCommand_('alsdjfads')
    .catch(() => result.pass(false));

  result.requestTime(2000);
});

/**
 * Check unknown command handling with a list.
 */
nasftp.cli.Tests.addTest('nasftp-unknown-argv', function(result, cx) {
  this.cli.dispatchCommand_(['alsdjfads'])
    .catch(() => result.pass(false));

  result.requestTime(2000);
});

/**
 * Check known command with too few arguments.
 */
nasftp.cli.Tests.addTest('nasftp-too-few-args', function(result, cx) {
  this.client.symLink.return = () => result.fail();

  this.cli.dispatchCommand_('symlink 1')
    .then(() => result.pass(false));

  result.requestTime(2000);
});

/**
 * Check known command with too many arguments.
 */
nasftp.cli.Tests.addTest('nasftp-too-many-args', function(result, cx) {
  this.client.symLink.return = () => result.fail();

  this.cli.dispatchCommand_('symlink 1 2 3')
    .then(() => result.pass(false));

  result.requestTime(2000);
});

/**
 * Check cd command.
 */
nasftp.cli.Tests.addTest('nasftp-cd', function(result, cx) {
  this.client.realPath.return = (path) => {
    result.assertEQ('/foo', path);
    return {files: [{filename: '/bar'}]};
  };

  this.client.fileStatus.return = (path) => {
    result.assertEQ('/bar/', path);
    this.client.cwd = 'yes';
  };

  this.cli.dispatchCommand_('cd /foo')
    .then(() => {
      result.assertEQ('yes', this.client.cwd);
      result.pass(false);
    });

  result.requestTime(2000);
});

/**
 * Check clear command.
 */
nasftp.cli.Tests.addTest('nasftp-clear', function(result, cx) {
  this.cli.dispatchCommand_('clear')
    .then(() => result.pass(false));

  result.requestTime(2000);
});

/**
 * Check color command.
 */
nasftp.cli.Tests.addTest('nasftp-color', function(result, cx) {
  this.cli.dispatchCommand_('color')
    .then(() => result.pass(false));

  result.requestTime(2000);
});

/**
 * Check help command.
 */
nasftp.cli.Tests.addTest('nasftp-help', function(result, cx) {
  this.cli.dispatchCommand_('help')
    .then(() => result.pass(false));

  result.requestTime(2000);
});

/**
 * Check mkdir command.
 */
nasftp.cli.Tests.addTest('nasftp-mkdir', function(result, cx) {
  const args = ['./a', './b', './c'];
  this.client.makeDirectory.return = (path) => {
    result.assertEQ(args.shift(), path);
  };

  this.cli.dispatchCommand_('mkdir a b c')
    .then(() => {
      result.assertEQ([], args);
      result.pass(false);
    });

  result.requestTime(2000);
});

/**
 * Check move command.
 */
nasftp.cli.Tests.addTest('nasftp-move', function(result, cx) {
  const args = ['./a', './b'];
  this.client.renameFile.return = (source, target) => {
    result.assertEQ(args.shift(), source);
    result.assertEQ(args.shift(), target);
  };

  this.cli.dispatchCommand_('mv a b')
    .then(() => {
      result.assertEQ([], args);
      result.pass(false);
    });

  result.requestTime(2000);
});

/**
 * Check prompt command.
 */
nasftp.cli.Tests.addTest('nasftp-prompt', function(result, cx) {
  this.cli.dispatchCommand_('prompt')
    .then(() => result.pass(false));

  result.requestTime(2000);
});

/**
 * Check pwd command.
 */
nasftp.cli.Tests.addTest('nasftp-pwd', function(result, cx) {
  this.cli.dispatchCommand_('pwd')
    .then(() => result.pass(false));

  result.requestTime(2000);
});

/**
 * Check quit command.
 */
nasftp.cli.Tests.addTest('nasftp-quit', function(result, cx) {
  this.cli.dispatchCommand_('quit')
    .then(() => {
      result.assertEQ(true, this.instance.exited_);
      result.pass(false);
    });

  result.requestTime(2000);
});

/**
 * Check readlink command.
 */
nasftp.cli.Tests.addTest('nasftp-readlink', function(result, cx) {
  const args = ['./a', './b', './c'];
  this.client.readLink.return = (path) => {
    const exp = args.shift();
    result.assertEQ(exp, path);
    return {files: [{filename: path}]};
  };

  this.cli.dispatchCommand_('readlink a b c')
    .then(() => {
      result.assertEQ([], args);
      result.pass(false);
    });

  result.requestTime(2000);
});

/**
 * Check realpath command.
 */
nasftp.cli.Tests.addTest('nasftp-realpath', function(result, cx) {
  const args = ['./a', './b', './c'];
  this.client.realPath.return = (path) => {
    const exp = args.shift();
    result.assertEQ(exp, path);
    return {files: [{filename: path}]};
  };

  this.cli.dispatchCommand_('realpath a b c')
    .then(() => {
      result.assertEQ([], args);
      result.pass(false);
    });

  result.requestTime(2000);
});

/**
 * Check rmdir command.
 */
nasftp.cli.Tests.addTest('nasftp-rmdir', function(result, cx) {
  const args = ['./a', './b', './c'];
  this.client.removeDirectory.return = (path) => {
    result.assertEQ(args.shift(), path);
  };

  this.cli.dispatchCommand_('rmdir a b c')
    .then(() => {
      result.assertEQ([], args);
      result.pass(false);
    });

  result.requestTime(2000);
});

/**
 * Check symlink command.
 */
nasftp.cli.Tests.addTest('nasftp-symlink', function(result, cx) {
  const args = ['./a', './b'];
  this.client.symLink.return = (target, path) => {
    result.assertEQ(args.shift(), target);
    result.assertEQ(args.shift(), path);
  };

  this.cli.dispatchCommand_('symlink a b')
    .then(() => {
      result.assertEQ([], args);
      result.pass(false);
    });

  result.requestTime(2000);
});

/**
 * Check version command.
 */
nasftp.cli.Tests.addTest('nasftp-version', function(result, cx) {
  this.cli.dispatchCommand_('version')
    .then(() => result.pass(false));

  result.requestTime(2000);
});
