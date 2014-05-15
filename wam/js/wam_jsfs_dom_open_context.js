// Copyright (c) 2014 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

wam.jsfs.dom.OpenContext = function(domfs, openContextBinding) {
  // Raw DOM FileSystem instance, not the wam.jsfs.dom.FileSystem.
  this.domfs_ = domfs;

  this.position_ = 0;
  this.entry_ = null;
  this.file_ = null;

  this.openContextBinding = openContextBinding;
  openContextBinding.onOpen.addListener(this.onOpen_, this);
  openContextBinding.onRead.addListener(this.onRead_, this);
  openContextBinding.onWrite.addListener(this.onWrite_, this);

  this.path = openContextBinding.path;
};

wam.jsfs.dom.OpenContext.prototype.seek_ = function(whence, position, onError) {
  var fileSize = this.file_.size;
  var start = this.position_;

  if (arg.whence) {
    if (arg.whence == 'begin') {
      start = arg.offset;

    } else if (arg.whence == 'current') {
      start += arg.offset;

    } else if (arg.whence == 'end') {
      start = fileSize + arg.offset;
    }
  }

  if (start >= fileSize) {
    onError(wam.mkerr('wam.FileSystem.Error.EndOfFile', []));
    return false;
  }

  if (start < 0) {
    onError(wam.mkerr('wam.FileSystem.Error.BeginningOfFile', []));
    return false;
  }

  this.position_ = start;
  return true;
};

wam.jsfs.dom.OpenContext.prototype.onOpen_ = function() {
  var onRuntimeError = function(error) {
    this.openContextBinding.closeError('wam.FileSystem.Error.RuntimeError',
                                       [error.name]);
  }.bind(this);

  var onStat = function(stat) {
    this.entry_.file(function(f) {
        this.file_ = f;
        this.openContextBinding.ready(stat);
      }.bind(this),
      function(error) {
        onError(wam.jsfs.dom.convertError(error, this.path));
      }.bind(this));
  }.bind(this);

  var onFileFound = function(entry) {
    this.entry_ = entry;
    wam.jsfs.dom.statEntry(entry, onStat, onRuntimeError);
  }.bind(this);

  var onFileError = function(error) {
    this.openContextBinding.closeErrorValue(
        wam.jsfs.dom.convertError(error, this.path));
  }.bind(this);

  this.domfs_.root.getFile(this.path,
                           {create: this.mode.create,
                            exclusive: !this.mode.overwrite || !this.mode.append
                           },
                           onFileFound, onFileError);
};

wam.jsfs.dom.OpenContext.prototype.onRead_ = function(arg, onSuccess, onError) {
  if (!this.seek_(arg, onError))
    return;

  var fileSize = this.file_.size;
  if (arg.count) {
    end = this.position_ + count;
  } else {
    end = fileSize;
  }

  var dataType = arg.dataType;

  var reader = new FileReader(this.entry_.file);

  reader.onload = function(e) {
    this.position_ = end + 1;
    var data = reader.result;

    if (dataType == 'blob:base64-string') {
      data = btoa(data);
    } else {
      dataType = 'blob:utf8-string';
    }

    onSuccess({dataType: dataType, data: data});
  }.bind(this);

  reader.onerror = function(error) {
    onError(wam.jsfs.dom.convertError(error, this.path));
  };

  var slice = this.file_.slice(this.position_, end);
  if (dataType == 'blob:arraybuffer') {
    reader.readAsArrayBuffer(slice);
  } else {
    reader.readAsText(slice);
  }
};

wam.jsfs.dom.OpenContext.prototype.onWrite_ = function(
    arg, onSuccess, onError) {
  if (!this.seek_(arg, onError))
    return;

  // TODO

};
