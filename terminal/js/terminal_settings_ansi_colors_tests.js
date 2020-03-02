// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Terminal Settings ANSI Colors Element unit tests.
 */

import {TerminalSettingsAnsiColorsElement as Element} from
    './terminal_settings_ansi_colors.js';

describe('terminal_settings_ansi_colors.js', () => {
  const preference = 'terminal_settings_ansi_colors';
  const defaults = [
    'rgb(0, 0, 0)',
    'rgb(204, 0, 0)',
    'rgb(78, 154, 6)',
    'rgb(196, 160, 0)',
    'rgb(52, 101, 164)',
    'rgb(117, 80, 123)',
    'rgb(6, 152, 154)',
    'rgb(211, 215, 207)',
    'rgb(85, 87, 83)',
    'rgb(239, 41, 41)',
    'rgb(0, 186, 19)',
    'rgb(252, 233, 79)',
    'rgb(114, 159, 207)',
    'rgb(242, 0, 203)',
    'rgb(0, 181, 189)',
    'rgb(238, 238, 236)',
  ];
  const orange = 'hsl(39, 100%, 50%)';

  beforeEach(function() {
    window.preferenceManager =
      new lib.PreferenceManager(new lib.Storage.Memory());
    window.preferenceManager.definePreference(preference, null);

    this.el = /** @type {!Element} */ (document.createElement(Element.is));
    this.el.setAttribute('preference', preference);
    document.body.appendChild(this.el);

    return this.el.updateComplete;
  });

  afterEach(function() {
    document.body.removeChild(this.el);
    delete window.preferenceManager;
  });

  it('uses-defaults-when-preference-is-null', function() {
    assert.equal(window.preferenceManager.get(preference), null);
    assert.deepEqual(defaults, this.el.value);
  });

  it('updates-ui-when-preference-changes', async function() {
    const prefs = defaults.slice();
    prefs[4] = orange;
    await window.preferenceManager.set(preference, prefs);
    assert.deepEqual(prefs, this.el.value);
    const cp0 = this.el.shadowRoot.querySelectorAll('terminal-colorpicker')[0];
    const cp4 = this.el.shadowRoot.querySelectorAll('terminal-colorpicker')[4];
    assert.equal('rgb(0, 0, 0)', cp0.value);
    assert.equal(orange, cp4.value);
  });

  it('updates-preference-when-ui-changes', async function() {
    const prefs = defaults.slice();
    prefs[4] = orange;
    assert.equal(window.preferenceManager.get(preference), null);
    const cp4 = this.el.shadowRoot.querySelectorAll('terminal-colorpicker')[4];
    cp4.onUiChanged_(orange);
    assert.deepEqual(prefs, this.el.value);
    assert.deepEqual(window.preferenceManager.get(preference), prefs);
  });
});
