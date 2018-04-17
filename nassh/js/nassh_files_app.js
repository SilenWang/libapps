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
nassh.FilesApp = {};

/**
 * Commands available.
 */
nassh.FilesApp.COMMANDS = {};

nassh.getFileSystem((fileSystem) => {
  /** @private */
  nassh.FilesApp.fileSystem_ = fileSystem;
});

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
 * @param {{filename: !string, addLine: boolean=, content: !string}} request
 *   Request to write file.
 * @param {function(object=)} sendResponse called to send response.
 */
nassh.FilesApp.COMMANDS.writeFile = (request, sendResponse) => {
  const filename = '/.ssh/' + request.filename;
  function writeFile(content) {
    lib.fs.overwriteFile(
        nassh.FilesApp.fileSystem_.root,
        filename,
        content,
        nassh.FilesApp.success_(sendResponse),
        nassh.FilesApp.error_(sendResponse, 'Error writing ' + filename));
  }
  function addLine() {
    lib.fs.readFile(
        nassh.FilesApp.fileSystem_.root,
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
        nassh.FilesApp.error_(sendResponse, 'Error reading ' + filename));
  }
  if (request.addLine) {
    lib.fs.getOrCreateFile(
        nassh.FilesApp.fileSystem_.root,
        filename,
        addLine,
        nassh.FilesApp.error_(sendResponse, 'Error creating ' + filename));
  } else {
    writeFile(request.content);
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
  const success = nassh.sftp.fsp.createSftpInstance(args);
  sendResponse({error: !success, message: 'createSftpInstance'});
};

// Create hterm.Terminal required for its IO used in SFTP.
// Terminal requires a number of elements to be configured.
(() => {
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
  nassh.FilesApp.io_ = terminal.io;
})();

// Listener will be called by FilesApp chrome.remote.sendMessage.
chrome.runtime.onMessageExternal.addListener(
    (request, sender, sendResponse) => {
      // Whitelist only FilesApp.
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
        console.error(e);
        sendResponse({error: true, message: e.message, stack: e.stack});
      }
    });
