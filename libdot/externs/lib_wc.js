// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Externs definitions for lib_wc.js.
 *
 * @externs
 */

var lib = {};

lib.wc = {};

/**
 * @param {number} ucs
 * @return {number}
 */
lib.wc.charWidth = function(ucs) {};

/**
 * @param {string} str
 * @return {number}
 */
lib.wc.strWidth = function(str) {};

/**
 * @param {string} str
 * @param {number} start
 * @param {number=} opt_width
 * @return {string}
 */
lib.wc.substr = function(str, start, opt_width) {};

/**
 * @param {string} str
 * @param {number} start
 * @param {number} end
 * @return {string}
 */
lib.wc.substring = function(str, start, end) {};
