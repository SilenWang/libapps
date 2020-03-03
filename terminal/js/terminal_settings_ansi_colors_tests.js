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
    '#9AA0A6',
    '#F28B82',
    '#87FFC5',
    '#FDD663',
    '#8AB4F8',
    '#F4B5FB',
    '#80F9F9',
    '#F8F9FA',
    '#80868B',
    '#EE675C',
    '#0AA882',
    '#F9AB00',
    '#669DF6',
    '#EE5FFA',
    '#03BFC8',
    '#BDC1C6',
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
    assert.equal('#9AA0A6', cp0.value);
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
