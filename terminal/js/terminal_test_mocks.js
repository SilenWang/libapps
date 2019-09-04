// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

window.chrome = window.chrome || {};

// chrome.windows.
chrome.windows = chrome.windows || {};

/**
 * https://developers.chrome.com/extensions/windows#method-get
 *
 * @param {number} windowId
 * @param {?Object} getInfo
 * @param {function(!Window)} callback
 */
chrome.windows.get = function(windowId, getInfo, callback) {
  setTimeout(callback.bind(null, window), 0);
};

/**
 * Mock Event.
 * @constructor
 */
function MockEvent() {
  this.listeners_ = [];
}

/** @param {function(...*)} listener */
MockEvent.prototype.addListener = function(listener) {
  this.listeners_.push(listener);
};

/**
 * Mock for chrome.terminalPrivate.
 * https://cs.chromium.org/chromium/src/chrome/common/extensions/api/terminal_private.json.
 * @constructor
 */
function MockTerminalPrivate() {}

/**
 * Mock singleton instance.
 * @private {!MockTerminalPrivate}
 * @const
 */
MockTerminalPrivate.instance_ = new MockTerminalPrivate();

/**
 * Listeners to be notified when a chrome.terminalPrivate function is called.
 * @private {!Object<!Array<function(...*)>>}
 */
MockTerminalPrivate.listeners_ = {};

/**
 * Callback will be invoked when chrome.terminalPrivate.<fnName> is called.
 *
 * @param {string} fnName Name of the function to register to listen for.
 * @param {function(...*)} callback Invoked with arguments from function.
 */
MockTerminalPrivate.addListener = function(fnName, callback) {
  const l = MockTerminalPrivate.listeners_;
  l[fnName] = l[fnName] || [];
  l[fnName].push(callback);
};

/**
 * Notify all listeners that a chrome.terminalPrivate function has been called.
 *
 * @param {string} fnName Name of the function called.
 * @param {!Object=} args arguments function was called with.
 * @private
 */
MockTerminalPrivate.notifyListeners_ = function(fnName, args) {
  for (const fn of MockTerminalPrivate.listeners_[fnName] || []) {
    fn.apply(null, args);
  }
};

/**
 * Start the mock.
 */
MockTerminalPrivate.start = function() {
  chrome.terminalPrivate = MockTerminalPrivate.instance_;
};

/**
 * Stop the mock.
 */
MockTerminalPrivate.stop = function() {
  MockTerminalPrivate.listeners_ = {};
  delete chrome.terminalPrivate;
};

/**
 * Starts new process.
 *
 * @param {string} processName Name of the process to open. May be 'crosh' or
 *     'vmshell'.
 * @param {!Array<string>} args Command line arguments to pass to the process.
 * @param {function(string)} callback Returns id of the launched process. If no
 *     process was launched returns -1.
 */
MockTerminalPrivate.prototype.openTerminalProcess = function(
    processName, args, callback) {
  MockTerminalPrivate.notifyListeners_('openTerminalProcess', arguments);
  setTimeout(callback.bind(null, 'test-id'), 0);
};

/**
 * Closes previously opened process.
 *
 * @param {string} id Unique id of the process we want to close.
 * @param {function(boolean)} callback Function that gets called when close
 *     operation is started for the process. Returns success of the function.
 */
MockTerminalPrivate.prototype.closeTerminalProcess = function(id, callback) {
  MockTerminalPrivate.notifyListeners_('closeTerminalProcess', arguments);
  setTimeout(callback.bind(null, true), 0);
};

/**
 * Sends input that will be routed to stdin of the process with the specified
 * id.
 *
 * @param {string} id The id of the process to which we want to send input.
 * @param {string} input Input we are sending to the process.
 * @param {function(boolean)} callback Callback that will be called when
 *     sendInput method ends. Returns success.
 */
MockTerminalPrivate.prototype.sendInput = function(id, input, callback) {
  MockTerminalPrivate.notifyListeners_('sendInput', arguments);
  setTimeout(callback.bind(null, true), 0);
};

/**
 * Notify the process with the id id that terminal window size has changed.
 *
 * @param {string} id The id of the process.
 * @param {number} width New window width (as column count).
 * @param {number} height New window height (as row count).
 * @param {function(boolean)} callback Callback that will be called when
 *     onTerminalResize method ends. Returns success.
 */
MockTerminalPrivate.prototype.onTerminalResize = function(
    id, width, height, callback) {
  MockTerminalPrivate.notifyListeners_('onTerminalResize', arguments);
  setTimeout(callback.bind(null, true), 0);
};

/**
 * Called from |onProcessOutput| when the event is dispatched to terminal
 * extension. Observing the terminal process output will be paused after
 * |onProcessOutput| is dispatched until this method is called.
 *
 * @param {number} tabId Tab ID from |onProcessOutput| event
 * @param {string} id The id of the process to which |onProcessOutput| was
 *     dispatched.
 */
MockTerminalPrivate.prototype.ackOutput = function(tabId, id) {
  MockTerminalPrivate.notifyListeners_('ackOutput', arguments);
};

/**
 * Fired when an opened process writes something to its output. Observing
 * further process output will be blocked until |ackOutput| for the terminal is
 * called. Internally, first event argument will be ID of the tab that contains
 * terminal instance for which this event is intended. This argument will be
 * stripped before passing the event to the extension.
 */
MockTerminalPrivate.prototype.onProcessOutput = new MockEvent();
