// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview KeyMap test suite.
 *
 * Tests that key events are dispatched correctly.
 */

describe('hterm_keyboard_keymap_tests.js', function() {
  this.terminal = {passCtrlT: false, passCtrlW: false, passCtrlTab: false};
  this.keyboard = /** @type {!hterm.Keyboard} */ ({terminal: this.terminal});
  this.keyMap = new hterm.Keyboard.KeyMap(this.keyboard);

  /** Verify tab accelerators. */
  it('handles-tab-accelerators', () => {
    const map = this.keyMap;

    /**
     * @param {string} ch character
     * @return {string} ctrl-ch
     */
    function ctl(ch) { return String.fromCharCode(ch.charCodeAt(0) - 64); }

    /**
     * Get the action for the given type and KeyDef.
     *
     * @param {string} type 'normal' or 'control'.
     * @param {!hterm.Keyboard.KeyDef} def
     * @param {boolean} shiftKey
     * @return {!hterm.Keyboard.KeyDefAction}
     */
    function action(type, def, shiftKey) {
      let control = def[type];
      if (typeof control == 'function') {
        control = control.call(
            map, new KeyboardEvent('keydown', {shiftKey}), def);
      }
      return control;
    }

    const DEFAULT = hterm.Keyboard.KeyActions.DEFAULT;
    const PASS = hterm.Keyboard.KeyActions.PASS;
    const STRIP = hterm.Keyboard.KeyActions.STRIP;

    const tests = [
      // char, passCtrlT, passCtrlW, passCtrlTab,
      // expected for normal,
      // expected for control,
      // expected for shift,
      // expected for contrl + shift.
      ['T',  false, false, false, DEFAULT, ctl('T'),  DEFAULT,  ctl('T')],
      ['T',  true,  false, false, DEFAULT, PASS,      DEFAULT,  ctl('T')],
      ['W',  false, false, false, DEFAULT, ctl('W'),  DEFAULT,  ctl('W')],
      ['W',  false, true,  false, DEFAULT, PASS,      DEFAULT,  ctl('W')],
      ['\t', false, false, false, '\t',    STRIP,     '\x1b[Z', STRIP],
      ['\t', false, false, true,  '\t',    PASS,      '\x1b[Z', PASS],
    ];

    for (let t of tests) {
      const def = this.keyMap.keyDefs[t[0].charCodeAt(0)];
      const desc = `char=${t[0]}, passCtrlT=${t[1]}, passCtrlW=${t[2]}, ` +
                   `passCtrlTab=${t[3]}, type=`;
      this.terminal.passCtrlT = t[1];
      this.terminal.passCtrlW = t[2];
      this.terminal.passCtrlTab = t[3];
      assert.equal(action('normal', def, false), t[4], desc+'normal');
      assert.equal(action('control', def, false), t[5], desc + 'ctrl');
      assert.equal(action('normal', def, true), t[6], desc+'shift');
      assert.equal(action('control', def, true), t[7], desc + 'ctrl+shift');
    }
  });
});
