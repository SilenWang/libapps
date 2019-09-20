// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Externs definitions for node.
 *
 * @externs
 */

const global = {};

const jsdom = {};

/** @constructor */
jsdom.JSDOM = function() {
  //* @type {!Window} */
  this.window;
};

const module = {};

/** @param {string} name */
const require = function(name) {}
