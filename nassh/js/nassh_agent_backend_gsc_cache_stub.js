// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview A stub that disables cache usage for sessions that are
 * initiated by background scripts (e.g. SFTP mounts).
 */

nassh.agent.backends.GSC.Cache = {};
nassh.agent.backends.GSC.Cache.useCache = false;
