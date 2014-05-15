// Copyright (c) 2014 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

wam.jsfs.dom = {};

wam.jsfs.dom.convertError = function(fileError, path) {
  if (fileError.name == 'TypeMismatchError')
    return wam.mkerr('wam.FileSystem.Error.NotOpenable', [path]);

  if (fileError.name == 'NotFoundError')
    return wam.mkerr('wam.FileSystem.Error.NotFound', [path]);

  if (fileError.name == 'PathExistsError')
    return wam.mkerr('wam.FileSystem.Error.PathExists', [path]);

  return wam.mkerr('wam.FileSystem.Error.RuntimeError', [fileError.name]);
};

wam.jsfs.dom.statEntry = function(entry, onSuccess, onError) {
  var onMetadata = function(entry, metadata) {
    if (entry.isFile) {
      onSuccess({
        source: 'domfs',
        abilities: ['OPEN'],
        dataType: 'blob',
        mtime: new Date(metadata.modificationTime).getTime(),
        size: metadata.size
      });
    } else {
      onSuccess({
        source: 'domfs',
        abilities: ['LIST'],
        mtime: new Date(metadata.modificationTime).getTime(),
      });
    }
  };

  if ('getMetadata' in entry) {
    entry.getMetadata(onMetadata.bind(null, entry), onError);
  } else {
    onSuccess({abilities: [], source: 'domfs'});
  }
};
