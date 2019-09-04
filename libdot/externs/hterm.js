// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Externs definitions for hterm.
 *
 * This file is required for terminal to compile with strict checking.
 * If hterm is updated to pass at stricter levels, then this externs
 * file can be replaced with the actual implementation.
 *
 * @externs
 */

const hterm = {};

/** @constructor */
hterm.Keyboard = function() {};

/** @constructor */
hterm.Size = function() {
  /** @type {number} */
  this.height;
  /** @type {number} */
  this.width;
};

/** @constructor */
hterm.Terminal = function() {
  /** @type {!Object} */
  this.command;
  /** @type {!hterm.Keyboard} */
  this.keyboard;
  /** @type {!hterm.Size} */
  this.screenSize;
};

/** @param {!HTMLDivElement} div */
hterm.Terminal.prototype.decorate = function(div) {};

/**
 * @param {!Function} commandClass
 * @param {string} command
 * @param {!Array<string>} args
 */
hterm.Terminal.prototype.runCommandClass = function(
    commandClass, command, args) {};

/**
 * @param {number} row
 * @param {number} column
 */
hterm.Terminal.prototype.setCursorPosition = function(row, column) {};

/** @param {boolean} state */
hterm.Terminal.prototype.setCursorVisible = function(state) {};

/** @param {boolean} enabled */
hterm.Terminal.prototype.setAccessibilityEnabled = function(enabled) {};

/** @constructor */
hterm.Terminal.IO = function() {
  /** @type {!hterm.Terminal} */
  this.terminal_;
};

hterm.Terminal.IO.prototype.pop = function() {};

/** @param {string} string */
hterm.Terminal.IO.prototype.println = function(string) {};

/** @return {!hterm.Terminal.IO} */
hterm.Terminal.IO.prototype.push = function() {};
