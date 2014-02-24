// Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.rtdep('lib.Event', 'lib.f.Sequence');

/**
 * The singleton app instance for the nassh packaged app, created by the
 * background page.
 */
nassh.App = function(manifest) {
  this.onInit = new lib.Event(this.onInit_.bind(this));

  this.prefs = new nassh.PreferenceManager();

  this.prefs.addObservers(null, {
      'enable-wam': function(v) {
        if (!this.fileSystem)
          return;

        if (v) {
          this.startWam();
        } else {
          this.stopWam();
        }
      }.bind(this)
  });

  this.prefs.readStorage(function() {
      this.commands = new nassh.Commands(this);
      this.fileSystem = new lib.wam.fs.Directory();
      this.initFileSystem_(this.onInit);
    }.bind(this));

  // The handshake reply message received on the app channel.
  this.hsReplyMsg_ = null;
};

/**
 * Initialize the lib.wam.fs.Directory we plan on exporting.
 */
nassh.App.prototype.initFileSystem_ = function(onInit) {
  var fs = this.fileSystem;

  var sequence = new lib.f.Sequence
  (this,
   [function mkdirs(cx) {
      // So far we only have this one directory.
      var initialDirs = ['/exe'];
      cx.expected = initialDirs.length;

      initialDirs.forEach(function(path) {
          console.log('initFileSystem: Creating: ' + path);
          fs.link(
              path, new lib.wam.fs.Directory(),
              cx.next,
              lib.fs.err('Initial directory failed:', cx.next));
        });
    },

    function commands(cx) {
      // We install all of our nassh.Commands into the /exe directory, which at
      // the moment is just the `nassh` command.
      console.log('initFileSystem: Installing commands.');
      this.commands.install('/exe', cx.next, cx.error);
    },

    function channels(cx) {
      // Create a channel between the app and our internal filesystem using
      // a lib.wam.DirectTransport.
      console.log('initFileSystem: Creating channel.');
      lib.wam.DirectTransport.createChannelPair(
          function onHandshakeSuccess(hsOfferMsg, hsReplyMsg) {
            hsOfferMsg.channel.name = 'nassh-fs';
            hsReplyMsg.channel.name = 'nassh-app';
            // Uncomment for some debug logs.
            // hsReplyMsg.channel.verbose = true;

            this.hsReplyMsg_ = hsReplyMsg;

            hsOfferMsg.meta.onInput.addListener(function(msg) {
              this.fileSystem.dispatchMessage('/', msg);
            }.bind(this));

            cx.next();
          }.bind(this),
          function onHandshakeError(msg) {
            console.warn('Handshake failed: ', msg);
            cx.error();
          });
    },

    function accept(cx) {
      // Start accepting connections.
      if (this.prefs.get('enable-wam'))
        this.startWam();

      cx.next();
    }]);

  sequence.run(onInit, lib.fs.err('initFileSystem: Error', onInit));
};

nassh.App.prototype.stopWam = function() {
  console.log('Ignoring WAM connections.');
  lib.wam.ChromePortTransport.listen(null, null);
};

nassh.App.prototype.startWam = function() {
  console.log('Accepting WAM connections via ChromePortTransport.');
  lib.wam.ChromePortTransport.listen(this.prefs.get('wam-whitelist'),
                                     this.onConnect.bind(this));
};

/**
 * Send a message to ourselves, and wait for a ready reply.
 */
nassh.App.prototype.waitReady = function(msg, name, onReply, onError) {
  return this.hsReplyMsg_.waitReady(msg, name, onReply, onError);
};

/**
 * Called by lib.wam.ChromePortTransport when we get an inbound connection.
 */
nassh.App.prototype.onConnect = function(transport) {
  var channel = new lib.wam.Channel(transport);
  channel.name = 'nassh';

  channel.onHandshakeAccept.addListener(function(hsMsg, readyMsg) {
      hsMsg.meta.onInput.addListener(
          this.fileSystem.dispatchMessage.bind(this.fileSystem, '/'));
    }.bind(this));
};

/**
 * The firstCallback of the onInit event.
 */
nassh.App.prototype.onInit_ = function() {
  console.log('nassh: Application initialized: ' + chrome.runtime.getURL(''));
};
