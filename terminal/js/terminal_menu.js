// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * Terminal menu watches changes in the URL fragment to detect when a user
 * selects items from the menu.
 *
 * @constructor
 */
terminal.Menu = function() {};

/**
 * @type {!Object<string, function()>}
 * @const
 */
terminal.Menu.HANDLERS = {};

/**
 * Install this as window event listener.
 */
terminal.Menu.prototype.install = function() {
  window.addEventListener('hashchange', this.onHashChange_);
};

/**
 * Uninstall this as window event listener.
 */
terminal.Menu.prototype.uninstall = function() {
  window.removeEventListener('hashchange', this.onHashChange_);
};

/**
 * Handle hash changes.
 *
 * @param {!HashChangeEvent} event The event to handle.
 */
terminal.Menu.prototype.onHashChange_ = function(event) {
  const handler = terminal.Menu.HANDLERS[window.location.hash];
  if (handler) {
    handler();
  }
  // Reset hash back to empty so that repeated menu selection of the same item
  // will trigger.
  window.location.hash = '';
};