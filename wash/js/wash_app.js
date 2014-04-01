// Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.rtdep('lib.f.Sequence');

/**
 * The singleton app instance for the nassh packaged app, created by the
 * background page.
 */
wash.App = function() {
  this.wm = new wash.WindowManager();

  this.onInit = new lib.Event(this.onInit_.bind(this));

  this.fileSystem = new lib.wam.fs.FileSystem();
  this.initFileSystem(this.onInit);
};

/**
 * Initialize the lib.wam.fs.Directory we plan on exporting.
 */
wash.App.prototype.initFileSystem = function(onInit) {
  var sequence = new lib.f.Sequence
  (this,
   [function mkdirs(cx) {
      this.fileSystem.makePaths(['/mnt', '/exe'], cx.next, cx.error);
    },

    function commands(cx) {
      this.fileSytem.makeEntries('/exe', this.commands.exes, cx.next, cx.error);
    }]);

  sequence.run(onInit, lib.fs.err('initFileSystem: Error', onInit));
};

wash.App.prototype.send = function(msg, name, opt_onReply) {
  return this.hsReplyMsg_.reply(msg, name, opt_onReply);
};

wash.App.prototype.waitReady = function(msg, name, onReply, onError) {
  return this.hsReplyMsg_.waitReady(msg, name, onReply, onError);
};

wash.App.prototype.installHandlers = function(runtime) {
  runtime.onLaunched.addListener(this.onLaunched.bind(this));
  runtime.onRestarted.addListener(this.onLaunched.bind(this));
};

wash.App.prototype.onInit_ = function() {
  console.log('wash: Application initialized.');
};

wash.App.prototype.onLaunched = function(e) {
  if (this.wm.windows.length == 0) {
    window.tw_ = new wash.TerminalWindow(this);
  } else {
    this.wm.windows[0].focus();
  }
};
