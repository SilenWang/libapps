// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Shim to export package/build information.
 */

// Paths are relative to this file.
import pkg from './package.json';
export const version = pkg.version;
export const revision = pkg.gitCommitHash;
export const releaseDate = pkg.gitDate;
