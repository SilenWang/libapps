// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Terminal Menu unit tests.
 */

describe('terminal_menu_tests.js', () => {
  const changeHash = async function(hash) {
    if (hash == window.location.hash) {
      return;
    }
    let resolver;
    const listener = () => {
      window.removeEventListener('hashchange', listener);
      resolver();
    };
    window.addEventListener('hashchange', listener);
    return new Promise(resolve => {
      resolver = resolve;
      window.location.hash = hash;
    });
  };

  it('invokes-callback-when-hash-changes', async function() {
    let callCount = 0;
    terminal.Menu.HANDLERS['#test'] = function() { callCount++; };
    await changeHash('');
    const menu = new terminal.Menu();

    // Not triggered until menu is installed.
    await changeHash('test');
    assert.equal(callCount, 0);
    await changeHash('');

    // Callback is triggered, even for the same hash repeatedly.
    menu.install();
    await changeHash('test');
    assert.equal(callCount, 1);
    await changeHash('test');
    assert.equal(callCount, 2);
    await changeHash('notCalled');
    assert.equal(callCount, 2);

    // Not triggered after uninstall.
    menu.uninstall();
    await changeHash('test');
    assert.equal(callCount, 2);
  });
});
