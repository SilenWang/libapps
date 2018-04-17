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
nassh.External.ALLOWED_SENDERS = [
  // The Chrome OS Files.app.
  'hhaomjibdihmijegdhdafkllkbggdgoj'
];

/**
 * Commands available.
 */
nassh.External.COMMANDS = {};

/**
 * Send success response.
 * @param {function(!object)} sendResponse callback from onMessageExternal.
 * @private
 */
nassh.External.success_ = (sendResponse) => {
  return () => { sendResponse({error: false}); };
};

/**
 * Send error response.
 * @param {function(!object)} sendResponse callback from onMessageExternal.
 * @param {string} message error message.
 * @private
 */
nassh.External.error_ = (sendResponse, message) => {
  return () => { sendResponse({error: true, message: message}); };
};

/**
 * Performs SFTP mount.
 *
 * @param {{username: !string, hostname: !string, port: number=,
 *     identityFile: !string, knownHosts: !string, fileSystemId: !string,
 *     displayName: !string}} request Request to mount specified host.
 * @param {{id: !string}} sender chrome.runtim.MessageSender
 * @param {function(object=)} sendResponse called to send response.
 */
nassh.External.COMMANDS.mount = (request, sender, sendResponse) => {
  const knownHosts = '/' + sender.id + '/known_hosts';
  const identityFile = '/' + sender.id + '/identity_file';
  function writeFile(filename, content, resolve, reject) {
    lib.fs.overwriteFile(
        nassh.External.fileSystem_.root,
        filename,
        content,
        resolve,
        reject.bind(null, filename));
  }
  Promise
      .all([
        new Promise(writeFile.bind(null, knownHosts, request.knownHosts)),
        new Promise(writeFile.bind(null, identityFile, request.identityFile)),
      ])
      .then(() => {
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
            argstr: '-i' + identityFile + ' -oUserKnownHostsFile=' + knownHosts,
          },
        };
        const success = nassh.sftp.fsp.createSftpInstance(args);
        sendResponse({error: !success, message: 'createSftpInstance'});
      })
      .catch((msg) => { sendResponse({error: true, message: msg}); });
};

/**
 * Invoked when external app/extension calls chrome.remote.sendMessage.
 * https://developer.chrome.com/apps/runtime#event-onMessageExternal.
 */
nassh.External.onMessageExternal_ = (request, sender, sendResponse) => {
  // Execute specified command.
  if (!nassh.External.COMMANDS.hasOwnProperty(request.command)) {
    sendResponse(
        {error: true, message: 'unsupported command ' + request.command});
  }
  try {
    nassh.External.COMMANDS[request.command].call(
        null, request, sender, sendResponse);

    // Return true to allow async sendResponse.
    return true;
  } catch (e) {
    console.error(e);
    sendResponse({error: true, message: e.message, stack: e.stack});
  }
};

// Initialize nassh.External.
lib.registerInit('external api', (onInit) => {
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

  // Get handle on FileSystem and register listener.
  nassh.getFileSystem((fileSystem) => {
    /** @private */
    nassh.External.fileSystem_ = fileSystem;

    chrome.runtime.onMessageExternal.addListener(
        nassh.External.onMessageExternal_);
  });

  onInit();
});
