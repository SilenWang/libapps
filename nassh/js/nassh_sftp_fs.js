// Copyright (c) 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview: //TODO(mcdermottm): this
 */
 
nassh.sftp.fs = {};

// Map of file system ids to their sftp instances
nassh.sftp.fs.sftpInstances = {};

// Maximum amount of bytes of data transferred in read/write data packets.
// SFTP v3 supports a max of 32768 bytes.
nassh.sftp.fs.DATA_LIMIT = 32768;


function createSftpInstance(args) {
  var sftpInstance = new nassh.CommandInstance(args.argv);

  sftpInstance.io = args.terminalIO;
  sftpInstance.mountOptions = args.mountOptions;
  sftpInstance.terminalWindow = args.terminalWindow;
  sftpInstance.terminalLocation = args.terminalLocation;

  sftpInstance.sftpClient = new nassh.sftp.Client();

  var fsId = args.mountOptions.fileSystemId;
  nassh.sftp.fs.sftpInstances[fsId] = sftpInstance;

  sftpInstance.connectTo(args.connectOptions);
}


function sanitizeMetadata(file, options) {
  var metadata = {};
  if (options.name) {
    if (file.filename) {
      metadata.name = file.filename;
    } else if (options.directoryPath) {
      metadata.name = options.directoryPath.split('/').pop();
    } else {
      metadata.name = options.entryPath.split('/').pop();
    }
  }
  if (options.isDirectory) {
    metadata.isDirectory = (file.permissions & 0x4000) == 0x4000;
  }
  if (options.size) {
    metadata.size = file.size;
  }
  if (options.modificationTime) {
    metadata.modificationTime = new Date(file.last_modified*1000);
  }
  return metadata;
}


function onGetMetadataRequested(options, onSuccess, onError) {
  var client = nassh.sftp.fs.sftpInstances[options.fileSystemId].sftpClient;
  var path = '.' + options.entryPath; // add leading dot to give relative path
  client.fileStatus(path)
    .then(metadata => sanitizeMetadata(metadata, options))
    .then(onSuccess)
    .catch(response => {
        // If file not found
      if (response instanceof nassh.sftp.StatusError && response.code == 2) {
        onError('NOT_FOUND');
        return;
      }
      console.warn(response.name + ': ' + response.message);
      onError('FAILED');
    });
}


function readDirectory(directoryHandle, client, sanitizeOptions) {
  var metadataEntries = []; // directory entries
  function nextRead() {
    return client.readDirectory(directoryHandle)
      .then(response => {
        // If EOF, return all the directory entries
        if (response instanceof nassh.sftp.packets.StatusPacket && response.code == 1) {
          return metadataEntries;
        }

        for(var i = 0; i < response.fileCount; i++) {
          var file = response.files[i];
          if (file.filename == '.' || file.filename == '..') {
            continue;
          }

          if (sanitizeOptions) {
            file = sanitizeMetadata(file, sanitizeOptions);
          }
          metadataEntries.push(file);
        }

        return nextRead();
      });
  }
  return nextRead();
}


function onReadDirectoryRequested(options, onSuccess, onError) {
  var client = nassh.sftp.fs.sftpInstances[options.fileSystemId].sftpClient;
  var directoryHandle;
  var path = '.' + options.directoryPath; // add leading dot to give relative path
  client.openDirectory(path)
    .then(handle => { directoryHandle = handle; })
    .then(() => readDirectory(directoryHandle, client, options))
    .then(entries => { onSuccess(entries, false); })
    .catch(response => {
      console.warn(response.name + ': ' + response.message);
      onError('FAILED');
    })
    .then(() => client.closeFile(directoryHandle));
}


function onWriteFileRequested(options, onSuccess, onError) {
  var client = nassh.sftp.fs.sftpInstances[options.fileSystemId].sftpClient;
  var fileHandle = client.openedFiles[options.openRequestId];
  if (!fileHandle) {
    onError('INVALID_OPERATION');
    return;
  }

  var writePromises = [];
  for (var i = 0; i < options.data.byteLength; i += nassh.sftp.fs.DATA_LIMIT) {
    var array = new Uint8Array(options.data.slice(i, i + nassh.sftp.fs.DATA_LIMIT));
    var dataChunk = String.fromCharCode.apply(null, array);
    var offset = options.offset + i;
    var writePromise = client.writeFile(fileHandle, offset, dataChunk);
    writePromises.push(writePromise);
  }

  Promise.all(writePromises)
    .then(onSuccess)
    .catch(response => {
      console.warn(response.name + ': ' + response.message);
      onError('FAILED');
    });
}


function onOpenFileRequested(options, onSuccess, onError) {
  var client = nassh.sftp.fs.sftpInstances[options.fileSystemId].sftpClient;
  var pflags = 0x00000000;
  if (options.mode == "READ") {
    pflags |= 0x00000001; // read flag
  } else if (options.mode == "WRITE") {
    pflags |= 0x00000002; // write flag
  }

  var path = '.' + options.filePath; // add leading dot to give relative path
  client.openFile(path, pflags)
    .then(handle => { client.openedFiles[options.requestId] = handle; })
    .then(onSuccess)
    .catch(response => {
      console.warn(response.name + ': ' + response.message);
      onError('FAILED');
    });
}


function onCreateFileRequested(options, onSuccess, onError) {
  var client = nassh.sftp.fs.sftpInstances[options.fileSystemId].sftpClient;
  var pflags = 0x00000008 | 0x00000020;     // create | exclusive flag

  var path = '.' + options.filePath; // add leading dot to give relative path
  client.openFile(path, pflags)
    .then(handle => { client.openedFiles[options.requestId] = handle; })
    .then(onSuccess)
    .catch(response => {
      console.warn(response.name + ': ' + response.message);
      onError('FAILED');
    });
}


function onTruncateRequested(options, onSuccess, onError) {
  var client = nassh.sftp.fs.sftpInstances[options.fileSystemId].sftpClient;
  var pflags = 0x00000008 | 0x00000010;     // create | truncate flag

  var path = '.' + options.filePath; // add leading dot to give relative path
  client.openFile(path, pflags)
    .then(handle => { client.closeFile(handle); })
    .then(onSuccess)
    .catch(response => {
      console.warn(response.name + ': ' + response.message);
      onError('FAILED');
    });
}


function onDeleteEntryRequested(options, onSuccess, onError) {
  var client = nassh.sftp.fs.sftpInstances[options.fileSystemId].sftpClient;

  var path = '.' + options.entryPath; // add leading dot to give relative path
  if (options.recursive) {
    removeDirectory(path, client)
      .then(onSuccess)
      .catch(response => {
        // If file not found
        if (response instanceof nassh.sftp.StatusError && response.code == 2) {
          onError('NOT_FOUND');
          return;
        }
        console.warn(response.name + ': ' + response.message);
        onError('FAILED');
      });

  } else {
    client.removeFile(path)
      .then(onSuccess)
      .catch(response => {
        // If file not found
        if (response instanceof nassh.sftp.StatusError && response.code == 2) {
          onError('NOT_FOUND');
          return;
        }
        console.warn(response.name + ': ' + response.message);
        onError('FAILED');
      });
  }
}


function removeDirectory(path, client) {
  var directoryHandle;
  return client.openDirectory(path)
    .then(handle => { directoryHandle = handle; })
    .then(() => readDirectory(directoryHandle, client))
    .then(entries => {
      var removePromises = [];

      // Recursively delete contents
      for(var i = 0; i < entries.length; i++) {

        var file = entries[i];
        var filename = file.filename;
        if (filename == '.' || filename == '..') {
          continue;
        }

        filename = path + '/' + filename;
        if (file.permissions & 0x4000) {
          removePromises.push(removeDirectory(filename, client));
        } else {
          removePromises.push(client.removeFile(filename));
        }
      }

      return Promise.all(removePromises);
    })
    .then(() => client.closeFile(directoryHandle))
    .then(() => client.removeDirectory(path));
}


function onCloseFileRequested(options, onSuccess, onError) {
  var client = nassh.sftp.fs.sftpInstances[options.fileSystemId].sftpClient;
  if (!client.openedFiles[options.openRequestId]) {
    console.warn('File handle not found');
    onError('INVALID_OPERATION');
    return;
  }

  client.closeFile(client.openedFiles[options.openRequestId])
    .then(() => { delete client.openedFiles[options.openRequestId]; })
    .then(onSuccess)
    .catch(response => {
      console.warn(response.name + ': ' + response.message);
      onError('FAILED');
    });
}


function onCreateDirectoryRequested(options, onSuccess, onError) {
  var client = nassh.sftp.fs.sftpInstances[options.fileSystemId].sftpClient;
  if (options.recursive) { // Not supported/implemented.
    onError('INVALID_OPERATION');
    return;
  }

  var path = '.' + options.directoryPath; // add leading dot to give relative path
  client.makeDirectory(path)
    .then(onSuccess)
    .catch(response => {
      console.warn(response.name + ': ' + response.message);
      onError('FAILED');
    });
}


function onMoveEntryRequested(options, onSuccess, onError) {
  var client = nassh.sftp.fs.sftpInstances[options.fileSystemId].sftpClient;
  var sourcePath = '.' + options.sourcePath; // add leading dot to give relative path
  var targetPath = '.' + options.targetPath; // add leading dot to give relative path
  client.renameFile(sourcePath, targetPath)
    .then(onSuccess)
    .catch(response => {
      console.warn(response.name + ': ' + response.message);
      onError('FAILED');
    });
}


function onReadFileRequested(options, onSuccess, onError) {
  var client = nassh.sftp.fs.sftpInstances[options.fileSystemId].sftpClient;
  var fileHandle = client.openedFiles[options.openRequestId];
  if (!fileHandle) {
    onError('INVALID_OPERATION');
    return;
  }

  var readPromises = [];
  for (var i = options.offset; i < options.offset + options.length; i += nassh.sftp.fs.DATA_LIMIT) {
    readPromises.push(client.readFile(fileHandle, i, nassh.sftp.fs.DATA_LIMIT));
  }

  Promise.all(readPromises)
    .then(dataChunks => {
      var data = dataChunks.join('');
      var array = new Uint8Array(data.length);
      for (var i = 0; i < array.length; i++) {
        array[i] = data.charCodeAt(i);
      }
      return array.buffer;
    })
    .then(data => { onSuccess(data, false); } )
    .catch(response => {
      console.warn(response.name + ': ' + response.message);
      onError('FAILED');
    });
}


function onCopyEntryRequested(options, onSuccess, onError) {
  var client = nassh.sftp.fs.sftpInstances[options.fileSystemId].sftpClient;
  var sourcePath = '.' + options.sourcePath; // add leading dot to give relative path
  var targetPath = '.' + options.targetPath; // add leading dot to give relative path
  client.fileStatus(sourcePath)
    .then(metadata => {
      if (metadata.permissions & 0x4000) {
        return copyDirectory(sourcePath, targetPath, client);
      } else {
        return copyFile(sourcePath, targetPath, metadata.size, client);
      }
    })
    .then(onSuccess)
    .catch(response => {
      console.warn(response.name + ': ' + response.message);
      onError('FAILED');
    });
}


function copyFile(sourcePath, targetPath, size, client) {
  var sourceHandle;
  var targetHandle;
  return client.openFile(sourcePath)
    .then(handle => {

      sourceHandle = handle;
      // write | append | create | exclusive flags
      var pflags = 0x00000002 | 0x00000004 | 0x00000008 | 0x00000020;
      return client.openFile(targetPath, pflags);

    })
    .then(handle => {

      targetHandle = handle;
      var readWritePromises = [];
      for (var i = 0; i < size; i += nassh.sftp.fs.DATA_LIMIT) {
        var offset = i;
        var readWritePromise = client.readFile(sourceHandle, offset, nassh.sftp.fs.DATA_LIMIT)
          .then(data => client.writeFile(targetHandle, offset, data));

        readWritePromises.push(readWritePromise);
      }
      return Promise.all(readWritePromises);

    })
    .then(() => client.closeFile(sourceHandle))
    .then(() => client.closeFile(targetHandle));
}


function copyDirectory(sourcePath, targetPath, client) {
  var sourceHandle;
  return client.openDirectory(sourcePath)
    .then(handle => { sourceHandle = handle; })
    .then(() => client.makeDirectory(targetPath))
    .then(() => readDirectory(sourceHandle, client))
    .then(entries => {

      var copyPromises = [];
      for(var i = 0; i < entries.length; i++) {
        var file = entries[i];
        if (file.filename == '.' || file.filename == '..') {
          continue;
        }

        var fileSourcePath = sourcePath + '/' + file.filename;
        var fileTargetPath = targetPath + '/' + file.filename;
        if (file.permissions & 0x4000) {
          copyPromises.push(copyDirectory(fileSourcePath, fileTargetPath, client));
        } else {
          copyPromises.push(copyFile(fileSourcePath, fileTargetPath, file.size, client));
        }
      }

      return Promise.all(copyPromises);
    })
    .then(() => client.closeFile(sourceHandle));
}


function onMountRequested(options, onSuccess, onError) {
  window.open('html/nassh.html');
}


function onUnmountRequested(options, onSuccess, onError) {
  var sftpInstance = nassh.sftp.fs.sftpInstances[options.fileSystemId];
  sftpInstance.exit(0); // exit NaCl plugin
  delete nassh.sftp.fs.sftpInstances[options.fileSystemId];

  chrome.fileSystemProvider.unmount(
    {fileSystemId: options.fileSystemId}, () => {
      if (chrome.runtime.lastError) {
        console.warn(chrome.runtime.lastError.message);
        onError('FAILED');
      } else {
        onSuccess();
      }
    });
}


chrome.fileSystemProvider.onGetMetadataRequested
  .addListener(onGetMetadataRequested);
chrome.fileSystemProvider.onReadDirectoryRequested
  .addListener(onReadDirectoryRequested);
chrome.fileSystemProvider.onOpenFileRequested
  .addListener(onOpenFileRequested);
chrome.fileSystemProvider.onCloseFileRequested
  .addListener(onCloseFileRequested);
chrome.fileSystemProvider.onReadFileRequested
  .addListener(onReadFileRequested);
chrome.fileSystemProvider.onMountRequested
  .addListener(onMountRequested);
chrome.fileSystemProvider.onUnmountRequested
  .addListener(onUnmountRequested);
chrome.fileSystemProvider.onMoveEntryRequested
  .addListener(onMoveEntryRequested);
chrome.fileSystemProvider.onDeleteEntryRequested
  .addListener(onDeleteEntryRequested);
chrome.fileSystemProvider.onWriteFileRequested
  .addListener(onWriteFileRequested);
chrome.fileSystemProvider.onCreateFileRequested
  .addListener(onCreateFileRequested);
chrome.fileSystemProvider.onTruncateRequested
  .addListener(onTruncateRequested);
chrome.fileSystemProvider.onCopyEntryRequested
  .addListener(onCopyEntryRequested);
chrome.fileSystemProvider.onCreateDirectoryRequested
  .addListener(onCreateDirectoryRequested);