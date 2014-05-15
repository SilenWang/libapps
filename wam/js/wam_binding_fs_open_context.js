// Copyright (c) 2014 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

wam.binding.fs.OpenContext = function(fileSystem) {
  wam.binding.Ready.call(this);

  this.fileSystem = fileSystem;
  this.dependsOn(this.fileSystem);

  this.onReady.addListener(function(value) { this.stat = value }.bind(this));

  this.onOpen = new wam.Event(function() {
      this.didExecute = true;
    }.bind(this));

  this.onOpen = new wam.Event();
  this.onRead = new wam.Event();
  this.onWrite = new wam.Event();

  this.didOpen = false;

  this.path = null;
  this.mode = {
    append: false,
    create: false,
    overwrite: false,
    read: false,
    write: false
  };

  this.stat = null;
};

wam.binding.fs.OpenContext.prototype = Object.create(
    wam.binding.Ready.prototype);

/**
 * List of acceptable values for the 'dataType' parameter used in stat, read,
 * and write operations.
 */
wam.binding.fs.OpenContext.dataTypes = [
    'blob',
    // ArrayBuffers don't work over Chrome app Ports, http://crbug.com/374454.
    'blob:arraybuffer',
    'blob:utf8-string',
    'blob:base64-string',
    'value',
    'value:array',
    'value:number',
    'value:object',
    'value:string',
  ];

wam.binding.fs.OpenContext.prototype.open = function(path, arg) {
  this.assertReadyState('WAIT');

  if (this.didOpen)
    throw new Error('Already opened on this context');

  this.path = path;
  if (arg && arg.mode && typeof arg.mode == 'object') {
    this.mode.append = !!arg.mode.append;
    this.mode.create = !!arg.mode.create;
    this.mode.overwrite = !!arg.mode.overwrite;
    this.mode.read = !!arg.mode.read;
    this.mode.write = !!arg.mode.write;
  } else {
    this.mode.read = true;
  }

  this.onOpen();
};

wam.binding.fs.OpenContext.prototype.checkArg = function(arg, onError) {
  if ('offset' in arg && typeof arg.offset != 'number') {
    wam.async(onError, [null, 'wam.FileSystem.Error.BadOrMissingArgument',
                        ['offset', 'number']]);
    return false;
  }

  if ('count' in arg && typeof arg.count != 'number') {
    wam.async(onError, [null, 'wam.FileSystem.Error.BadOrMissingArgument',
                        ['count', 'number']]);
    return false;
  }

  if ('whence' in arg && !/^(begin|current|end)$/.test(arg.whence)) {
    wam.async(onError, [null, 'wam.FileSystem.Error.BadOrMissingArgument',
                        ['whence', '(begin | current | end)']]);
    return false;
  }

  if (arg.whence && !('offset' in arg)) {
    wam.async(onError, [null, 'wam.FileSystem.Error.BadOrMissingArgument',
                        ['offset', 'number']]);
    return false;
  }

  if (('offset' in arg) && !arg.whence) {
    wam.async(onError, [null, 'wam.FileSystem.Error.BadOrMissingArgument',
                        ['whence', '(begin | current | end)']]);
    return false;
  }

  if ('dataType' in arg &&
      wam.binding.fs.OpenContext.dataTypes.indexOf(arg.dataType) == -1) {
    wam.async(onError,
              [null, 'wam.FileSystem.Error.BadOrMissingArgument',
               ['dataType',
                '(' + wam.binding.fs.OpenContext.dataTypes.join(' | ') + ')']]);
    return false;
  }

  return true;
};

wam.binding.fs.OpenContext.prototype.read = function(arg, onSuccess, onError) {
  this.assertReady();

  if (!this.mode.read) {
    wam.async(onError, [null, 'wam.FileSystem.Error.OperationNotSupported',
                        []]);
    return;
  }

  if (!this.checkArg(arg, onError))
    return;

  this.onRead(arg, onSuccess, onError);
};

wam.binding.fs.OpenContext.prototype.write = function(arg, onSuccess, onError) {
  this.assertReady();

  if (!this.mode.write) {
    wam.async(onError,
              [null, 'wam.FileSystem.Error.OperationNotSupported', []]);
    return;
  }

  if (!this.checkArg(arg, onError))
    return;

  this.onWrite(arg, onSuccess, onError);
};
