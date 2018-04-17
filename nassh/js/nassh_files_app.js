// Copyright (c) 2018 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.rtdep('lib.fs');

/**
 * nassh.FilesApp provides writeFile and mount commands which can be used
 * by the CrOS FilesApp to setup ssh known_hosts and private keys
 * and perform SFTP mount using chrome.runtime.sendMessage.
 */
nassh.FilesApp = {}

/**
 * Commands available.
 */
nassh.FilesApp.COMMANDS = {};

/**
 * Initializes nassh.FilesApp.
 *
 * @param {!hterm.Terminal.IO} io IO object required for SFTP mount.
 * @param {!FileSystem} fileSystem FileSystem for storing ssh
 *   known_hosts and private keys.
 */
nassh.FilesApp.init = (io, fileSystem) => {
  /** @private */
  nassh.FilesApp.io_ = io;
  /** @private */
  nassh.FilesApp.fileSystem_ = fileSystem;
};

/** @private */
nassh.FilesApp.success_ = (sendResponse) => {
  return () => { sendResponse({error: false}); };
};

/** @private */
nassh.FilesApp.error_ = (sendResponse, message) => {
  return () => { sendResponse({error: true, message: message}); };
};

/**
 * Writes specified file to /.ssh/ dir.
 *
 * @param {{filename: !string, append: boolean=, content: !string}} request
 *   Request to write file.
 * @param {function(object=)} sendResponse called to send response.
 */
nassh.FilesApp.COMMANDS.writeFile = (request, sendResponse) => {
  const filename = '/.ssh/' + request.filename;
  writeFile = function(oldContents) {
    lib.fs.overwriteFile(
        nassh.FilesApp.fileSystem_.root,
        filename,
        oldContents + request.content,
        nassh.FilesApp.success_(sendResponse),
        nassh.FilesApp.error_(sendResponse, 'Error writing ' + filename));
  }
  appendFile = function() {
    lib.fs.readFile(
        nassh.FilesApp.fileSystem_.root,
        filename,
        writeFile,
        nassh.FilesApp.error_(sendResponse, 'Error reading ' + filename));
  }
  if (request.append) {
    lib.fs.getOrCreateFile(
        nassh.FilesApp.fileSystem_.root,
        filename,
        appendFile,
        nassh.FilesApp.error_(sendResponse, 'Error creating ' + filename));
  } else {
    writeFile('');
  }
};

/**
 * Performs SFTP mount.
 *
 * @param {{username: !string, hostname: !string, identity: string=,
 *     fileSystemId: !string, displayName: !string}} request
 *   Request to mount specified host.
 * @param {function(object=)} sendResponse called to send response.
 */

nassh.FilesApp.COMMANDS.mount = (request, sendResponse) => {
  const args = {
    argv: {
      terminalIO: nassh.FilesApp.io_,
      isSftp: true,
      mountOptions: {
        fileSystemId: request.fileSystemId,
        displayName: request.displayName,
        writable: true,
      }
    },
    connectOptions: {
      username: request.username,
      hostname: request.hostname,
      identity: request.identity,
    },
  };
  const bg = chrome.extension.getBackgroundPage();
  const success = bg.nassh.sftp.fsp.createSftpInstance(args);
  sendResponse({error: !success, message: 'createSftpInstance'});
};

/**
 * External listener.
 */
chrome.runtime.onMessageExternal.addListener(
    (request, sender, sendResponse) => {
      if (sender.id !== 'hhaomjibdihmijegdhdafkllkbggdgoj') {
        sendResponse({error: true, message: 'unknown sender ' + sender.id});
        return;
      }
      const fn = nassh.FilesApp.COMMANDS[request.command];
      if (!fn || typeof fn != 'function') {
        sendResponse(
            {error: true, message: 'unsupported command ' + request.command});
      }
      try {
        fn(request, sendResponse);
        // Return true to allow async sendResponse.
        return true;
      } catch (e) {
        sendResponse({error: true, message: e.message, stack: e.stack});
      }
    });

