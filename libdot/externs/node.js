// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Externs definitions for node.
 * @externs
 */

var global = {};

var jsdom = {};

/** @constructor */
jsdom.JSDOM = function() {
  //* @type {!Window} */
  this.window;
};

var module = {};

/** @param {string} name */
var require = function(name) {}


