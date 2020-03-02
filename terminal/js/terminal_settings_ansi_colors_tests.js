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
      'hsl(0, 0%, 0%)',
      'hsl(0, 100%, 40%)',
      'hsl(91, 93%, 31%)',
      'hsl(49, 100%, 38%)',
      'hsl(214, 52%, 42%)',
      'hsl(292, 21%, 40%)',
      'hsl(181, 93%, 31%)',
      'hsl(90, 9%, 83%)',
      'hsl(90, 2%, 33%)',
      'hsl(0, 86%, 55%)',
      'hsl(126, 100%, 36%)',
      'hsl(53, 97%, 65%)',
      'hsl(211, 49%, 63%)',
      'hsl(310, 100%, 47%)',
      'hsl(183, 100%, 37%)',
      'hsl(60, 6%, 93%)',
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
    assert.equal('hsl(0, 0%, 0%)', cp0.value);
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
