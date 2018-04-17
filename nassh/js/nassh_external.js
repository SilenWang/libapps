// Copyright 2018 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.rtdep('lib.fs');

/**
 * nassh.External provides a remote API for external apps/extensions.
 */
nassh.External = {};

/**
 * Allowed senders.
 */
nassh.External.ALLOWED_SENDERS = ['hhaomjibdihmijegdhdafkllkbggdgoj'];

/**
 * Commands available.
 */
nassh.External.COMMANDS = {};

/** @private */
nassh.External.success_ = (sendResponse) => {
  return () => { sendResponse({error: false}); };
};

/** @private */
nassh.External.error_ = (sendResponse, message) => {
  return () => { sendResponse({error: true, message: message}); };
};

/**
 * Adds specified line to file to /.ssh/known_hosts file.
 *
 * @param {{content: !string}} request Request to add entry to known_hosts.
 * @param {function(object=)} sendResponse called to send response.
 */
nassh.External.COMMANDS.addKnownHost = (request, sendResponse) => {
  const filename = '/.ssh/known_hosts';
  function writeFile(content) {
    lib.fs.overwriteFile(
        nassh.External.fileSystem_.root,
        filename,
        content,
        nassh.External.success_(sendResponse),
        nassh.External.error_(sendResponse, 'Error writing ' + filename));
  }
  function addLine() {
    lib.fs.readFile(
        nassh.External.fileSystem_.root,
        filename,
        (oldContent) => {
          const lineToAdd = request.content.trim();
          let lines = [];
          // Filter out empty lines or lineToAdd if it already exists.
          oldContent.split('\n').forEach((line) => {
            if (line !== '' && line !== lineToAdd)
              lines.push(line);
          });
          // Add line to end of file.
          lines.push(lineToAdd);
          writeFile(lines.join('\n') + '\n');
        },
        nassh.External.error_(sendResponse, 'Error reading ' + filename));
  }
  lib.fs.getOrCreateFile(
      nassh.External.fileSystem_.root,
      filename,
      addLine,
      nassh.External.error_(sendResponse, 'Error creating ' + filename));
};

/**
 * Writes specified private key file to /.ssh/ dir.
 *
 * @param {{filename: !string, content: !string}} request
 *   Request to write file.
 * @param {function(object=)} sendResponse called to send response.
 */
nassh.External.COMMANDS.addPrivateKey = (request, sendResponse) => {
  const filename = '/.ssh/' + request.filename;
  lib.fs.overwriteFile(
      nassh.External.fileSystem_.root,
      filename,
      request.content,
      nassh.External.success_(sendResponse),
      nassh.External.error_(sendResponse, 'Error writing ' + filename));
};

/**
 * Performs SFTP mount.
 *
 * @param {{username: !string, hostname: !string, port: number=,
 *     identity: string=, fileSystemId: !string, displayName: !string}} request
 *   Request to mount specified host.
 * @param {function(object=)} sendResponse called to send response.
 */
nassh.External.COMMANDS.mount = (request, sendResponse) => {
  const args = {
    argv: {
      terminalIO: nassh.External.io_,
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
      port: request.port,
      identity: request.identity,
    },
  };
  const success = nassh.sftp.fsp.createSftpInstance(args);
  sendResponse({error: !success, message: 'createSftpInstance'});
};

// Initialize nassh.External.
lib.init(() => {
  // Get handle on FileSystem.
  nassh.getFileSystem((fileSystem) => {
    /** @private */
    nassh.External.fileSystem_ = fileSystem;
  });

  // Create hterm.Terminal required for its IO used in SFTP.
  // Terminal requires a number of elements to be configured.
  hterm.defaultStorage = new lib.Storage.Chrome(chrome.storage.sync);
  const terminal = new hterm.Terminal();
  terminal.cursorNode_ = document.createElement('div');
  const sp = terminal.scrollPort_;
  sp.document_ = document;
  sp.div_ = document.createElement('div');
  sp.screen_ = document.createElement('div');
  sp.rowNodes_ = document.createElement('div');
  sp.svg_ = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  sp.scrollArea_ = document.createElement('div');
  sp.topFold_ = document.createElement('x-fold');
  sp.bottomFold_ = document.createElement('x-fold');
  sp.userCssLink_ = document.createElement('link');
  sp.userCssText_ = document.createElement('style');
  sp.topSelectBag_ = document.createElement('x-select-bag');
  sp.bottomSelectBag_ = document.createElement('x-select-bag');

  /** @private */
  nassh.External.io_ = terminal.io;

  // Listener will be invoked when external app/extension calls
  // chrome.remote.sendMessage.
  chrome.runtime.onMessageExternal.addListener(
      (request, sender, sendResponse) => {
        // Validate sender is allowed.
        if (!nassh.External.ALLOWED_SENDERS.includes(sender.id)) {
          sendResponse({error: true, message: 'unknown sender ' + sender.id});
          return;
        }
        // Execute specified command.
        const fn = nassh.External.COMMANDS[request.command];
        if (!fn || typeof fn != 'function') {
          sendResponse(
              {error: true, message: 'unsupported command ' + request.command});
        }
        try {
          fn(request, sendResponse);
          // Return true to allow async sendResponse.
          return true;
        } catch (e) {
          console.error(e);
          sendResponse({error: true, message: e.message, stack: e.stack});
        }
      });
});
