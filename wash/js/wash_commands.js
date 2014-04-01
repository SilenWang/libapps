// Copyright (c) 2013 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * The list of commands we want to export as lib.wam.fs.Executables in our
 */
wash.Commands = function(app) {
  this.app = app;

  this.exes = {};
  for (var key in wash.Commands.callbacks) {
    this.exes[key] = new lib.wam.fs.JSExecutables
        wash.Commands.callbacks[key].bind(this));
  }
};

wash.Commands.callbacks = {};

/**
 * Echo.
 *
 * echo.
 */
wash.Commands.callbacks['echo'] = function(executeResponse) {
  executeResponse.sendStdOut(executeResponse.arg.argv + '\n');
  execMsg.closeOk(null);
};

/**
 * Launch an instance of lib.wash.Readline, yay!
 */
wash.Commands.callbacks['readline'] = function(executeResponse) {
  lib.wash.Readline.main(executeResponse);
};

/**
 * Launch the shell.
 */
wash.Commands.on['wash'] = function(execMsg) {
  wash.Shell.main(this.app, execMsg);
};

/**
 * Bare-bones directory listing.
 *
 * This just returns the directory listing as an array argument to the
 * 'ok' message.  When the terminal sees this, it just stringifies and
 * displays the value.
 */
wash.Commands.on['ls'] = function(execMsg) {
  var argv = execMsg.arg.argv;
  var path = (argv && argv.path) || '/';
  if (!path) {
    msg.closeError(lib.wam.error.MISSING_PARAM, 'path');
    return;
  }

  this.app.waitReady
  ('open', {path: path},
   function onSuccess(openReadyMsg) {
     if (openReadyMsg.name != 'ready')
       return;

     openReadyMsg.reply
     ('read', null,
      function(readMsg) {
        if (readMsg.isFinalReply) {
          openReadyMsg.closeOk(null);
          // This just forwards the message we got back from 'read' as if
          // we sent it.  The readMsg is either going to be an 'ok', with
          // the directory contents as an array, or an 'error' with a reason.
          //
          // Because the message we're forwarding isFinalReply, our reply will
          // also be final, which means we're free to exit.
          execMsg.forward(readMsg);
        }
      });
   },
   function onError(openErrorMsg) {
     execMsg.forward(openErrorMsg);
   }
  );
};

/**
 * Mount the filesystem exported chrome app or extension that happens to be
 * listening with lib.wam.ChromePortTransport.
 */
wash.Commands.on['mount.chrome'] = function(execMsg) {
  var argv = execMsg.arg.argv;
  var localPath = argv.localPath || '/mnt/' + argv.extensionId;
  var remotePath = argv.remotePath || '/';

  if (!argv.extensionId) {
    execMsg.closeError(lib.wam.error.MISSING_PARAM, 'extensionId');
    return;
  }

  var verbose = function(str) {
    if (argv.verbose)
      execMsg.strerr('-*- ' + str + '\n');
  };

  // Called when the transport connects to something.
  var onConnect = function(transport) {
    if (!transport) {
      execMsg.closeError(lib.wam.error.UNEXPECTED_ERROR,
                         'Error establishing transport to ' + argv.extensionId);
      return;
    }

    verbose('Transport established.');

    var channel = new lib.wam.Channel(transport);
    channel.name = 'mount';

    channel.offerHandshake
    (null,
     function onHandshakeReply(hsReplyMsg) {
       if (hsReplyMsg.name != 'ready')
         return;

       verbose('Handshake complete.');

       this.app.fileSystem.mount(
           hsReplyMsg, localPath, remotePath,
           function() {
             verbose('Mount ready: ' + localPath);
             execMsg.closeOk(null);
           },
           function(code, reason) {
             execMsg.closeError(lib.wam.error.UNEXPECTED_ERROR,
                                'Mount failed: ' + code + ': ' + reason);
           });
     }.bind(this),
     function onHandshakeError(msg) {
       transport.disconnect();
       execMsg.closeError(lib.wam.error.UNEXPECTED_ERROR,
                          'Handshake failed: ' + reason);
       return;
     });
  }.bind(this);

  verbose('Mounting chrome app/extension: ' + argv.extensionId);
  lib.wam.ChromePortTransport.connect(argv.extensionId, onConnect);
};
