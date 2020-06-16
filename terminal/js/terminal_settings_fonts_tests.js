// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Terminal Settings Fonts Element unit tests.
 */

import {SUPPORTED_FONT_FAMILIES, DEFAULT_FONT_FAMILY}
    from './terminal_common.js';
import './terminal_settings_fonts.js';

describe('terminal_settings_fonts_tests.js', () => {
  beforeEach(async function() {
    window.preferenceManager =
      new lib.PreferenceManager(new lib.Storage.Memory());
    window.preferenceManager.definePreference('font-family',
        DEFAULT_FONT_FAMILY);

    this.el = document.createElement('terminal-settings-fonts');
    document.body.appendChild(this.el);
    await this.el.updateComplete;
    this.dropdown = this.el.shadowRoot.querySelector(
        'terminal-settings-dropdown');
  });

  afterEach(function() {
    document.body.removeChild(this.el);
    delete window.preferenceManager;
  });

  it('shows-all-fonts', async function() {
    assert.equal(this.dropdown.options.length, SUPPORTED_FONT_FAMILIES.length);
  });
});
