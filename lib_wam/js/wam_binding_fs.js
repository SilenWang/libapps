// Copyright (c) 2014 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * Namespace for bindings related to wam.FileSystem.
 */
wam.binding.fs = {};

wam.errorManager.defineErrors
(['wam.FileSystem.Error.FileExists', ['name']],
 ['wam.FileSystem.Error.InvalidPath', ['path']],
 ['wam.FileSystem.Error.NotFound', ['path']],
 ['wam.FileSystem.Error.NotExecutable', ['path']],
 ['wam.FileSystem.Error.NotListable', ['path']],
 ['wam.FileSystem.Error.NotOpenable', ['path']],
 ['wam.FileSystem.Error.OperationTimedOut', []],
 ['wam.FileSystem.Error.PermissionDenied', []],
 ['wam.FileSystem.Error.PluginCrash', []],
 ['wam.FileSystem.Error.ResultTooLarge', ['maxSize', 'resultSize']],
 ['wam.FileSystem.Error.UnexpectedArgvType', ['expected']],
 ['wam.FileSystem.Error.EndOfFile', []]
);
