// Copyright (c) 2013 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * An event is a JavaScript function with addListener and removeListener
 * properties.
 *
 * When the endpoint function is called, all of the listeners will be invoked
 * in the order they were attached.
 *
 * The returned function will have the list of callbacks as its 'observers'
 * property.
 *
 * @return {function(...*)} A function that, when called, invokes all callbacks
 *     with whatever arguments it was passed.
 */
lib.Event = function() {
  const ep = function() {
    const args = Array.prototype.slice.call(arguments);
    ep.observers.forEach((callback) => callback.apply(null, args));
  };

  /**
   * Add a callback function.
   *
   * @param {function(...*)} callback The function to call back.
   */
  ep.addListener = function(callback) {
    if (!callback) {
      console.error('Missing param: callback');
      console.log(lib.f.getStack());
    }

    ep.observers.push(callback);
  };

  /**
   * Remove a callback function.
   *
   * @param {function(...*)} callback The function to call back.
   */
  ep.removeListener = function(callback) {
    for (let i = 0; i < ep.observers.length; i++) {
      if (ep.observers[i] == callback) {
        ep.observers.splice(i, 1);
        break;
      }
    }
  };

  ep.observers = [];

  return ep;
};
