// Copyright (c) 2013 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * The list of commands we want to export as lib.wam.fs.Executables in our
 * '/exe' directory.
 *
 * See nassh.App..initFileSystem.
 */
nassh.Commands = function(app) {
  this.app = app;
};

/**
 * Install our commands at the provided path in this.app.fileSystem.
 *
 * @param {string} path The path to install.  Must be an existing directory.
 * @param {function()} onSuccess The function to invoke when installation
 *     succeeds.
 * @param {function(name, arg)} onError The function to invoke when an
 *     error occurs.
 */
nassh.Commands.prototype.install = function(path, onSuccess, onError) {
  var onResolveSuccess = function(entry) {
    if (entry.type != lib.wam.fs.entryType.DIRECTORY) {
      onError(lib.wam.fs.error.NOT_A_DIRECTORY, path);
      return;
    }

    var sequence = new lib.f.Sequence
    (this,
     [function(cx) {
        cx.expected = Object.keys(nassh.Commands.on).length;

        for (var key in nassh.Commands.on) {
          var executable = new lib.wam.fs.Executable(
              nassh.Commands.on[key].bind(this));

          entry.link(key, executable, cx.next, cx.error);
        }
       }
     ]);

    sequence.run(onSuccess, onError);
  }.bind(this);

  var onResolveError = function(code, reason) {
    console.warn('Error installing commands: ' + code + ': ' + reason);
    onError(code, reason);
  };

  this.app.fileSystem.resolvePath(path, onResolveSuccess, onResolveError);
};

/**
 * The list of callbacks for the executables.
 *
 * See the comments in wash/js/wash_commands.js for some details.
 */
nassh.Commands.on = {};

nassh.Commands.on['nassh'] = function(msg) {
  nassh.Nassh.main(this.app, msg);
};
