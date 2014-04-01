// Copyright (c) 2014 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

wam.jsfs.ExecuteContext = function(jsfsFileSystem, executeContextBinding) {
  this.jsfsFileSystem = jsfsFileSystem;
  this.executeContextBinding = executeContextBinding;
};

wam.jsfs.ExecuteContext.prototype.onExecute_ = function(path, args, env) {
  var onError = function(value) {
    executeContextBinding.closeError(value);
  };

  var onResolve = function(entry) {
    if (entry.can('EXECUTE')) {
      executeContextBinding.closeError(
          wam.mkerr('wam.FileSystem.Error.NotExecutable', [path]));
      return;
    }

    entry.execute(executeContextBinding);
  };

  this.jsfsFileSystem.resolve(path, onResolve, onError);
};
