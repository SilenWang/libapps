// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Set up global env to look like the browser.
 */

// Add a global shortcut to the assert API.
global['assert'] = require('chai').assert;

// Stub out the window object as much as we need.
const jsdom = require('jsdom');
global['window'] = new jsdom.JSDOM().window;

// Finally, our Libsixel project.
global['Libsixel'] = require('./libsixel.js').Libsixel;
