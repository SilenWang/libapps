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
  this.onInit = new lib.Event();

  this.prefs = new nassh.PreferenceManager();
  this.prefs.addObservers(null, {
      'enable-wam': function(v) {
        if (!this.localFS)
          return;

        if (v) {
          this.startWam();
        } else {
          this.stopWam();
        }
      }.bind(this)
  });

  this.prefs.readStorage(function() {
      this.localFS = new wam.binding.fs.FileSystem();
      this.jsfs = new wam.jsfs.FileSystem();
      this.jsfs.addBinding(this.localFS);
      this.localFS.ready();
      this.initFileSystem_(this.onInit);
    }.bind(this));
};

/**
 * Initialize the lib.wam.fs.Directory we plan on exporting.
 */
nassh.App.prototype.initFileSystem_ = function(onInit) {
  var sequence = new lib.f.Sequence
  (this,
   [
    function commands(cx) {
      nassh.executables.install(this.jsfs, '/exe', cx.next, cx.error);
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
  wam.transport.ChromePort.listen(null, null);
};

nassh.App.prototype.startWam = function() {
  console.log('Accepting WAM connections via ChromePortTransport.');
  wam.transport.ChromePort.listen(this.prefs.get('wam-whitelist'),
                                  this.onConnect.bind(this));
};

/**
 * Called by lib.wam.ChromePortTransport when we get an inbound connection.
 */
nassh.App.prototype.onConnect = function(transport) {
  var channel = new wam.Channel(transport);
  channel.name = 'nassh';
  //channel.verbose = wam.Channel.verbosity.ALL;

  channel.onHandshakeOffered.addListener(function(offerEvent) {
      if (!wam.remote.fs.testOffer(offerEvent.inMessage))
        return;

      this.handshakeResponse = new wam.remote.fs.handshake.Response(
          offerEvent.inMessage, this.localFS);

      this.handshakeResponse.sendReady();
      offerEvent.response = this.handshakeResponse;
    }.bind(this));
};

/**
 * The firstCallback of the onInit event.
 */
nassh.App.prototype.onInit_ = function() {
  console.log('nassh: Application initialized: ' + chrome.runtime.getURL(''));
};
