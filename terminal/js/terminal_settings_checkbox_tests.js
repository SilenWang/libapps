// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Terminal Settings Checkbox Element unit tests.
 */

import {TerminalSettingsCheckboxElement} from './terminal_settings_checkbox.js';
import {setPreferenceManager} from './terminal_settings_preference_manager.js';

describe('terminal_settings_checkbox_tests.js', () => {
  const preference = 'terminal_settings_checkbox_tests_preference';

  before(function() {
    if (customElements.get(TerminalSettingsCheckboxElement.is) === undefined) {
      customElements.define(
          TerminalSettingsCheckboxElement.is,
          TerminalSettingsCheckboxElement);
    }
  });

  beforeEach(function() {
    this.preferenceManager =
        new lib.PreferenceManager(new lib.Storage.Memory());
    this.preferenceManager.definePreference(preference, false);
    setPreferenceManager(this.preferenceManager);

    this.el = /** @type {!TerminalSettingsCheckboxElement} */ (
        document.createElement('terminal-settings-checkbox'));
    this.el.setAttribute('preference', preference);
    document.body.appendChild(this.el);

    // The element renders asynchronously.
    return this.el.updateComplete;
  });

  afterEach(function() {
    document.body.removeChild(this.el);
  });

  it('updates-ui-when-preference-changes', async function() {
    assert.isFalse(this.preferenceManager.get(preference));
    assert.isFalse(this.el.shadowRoot.getElementById('checkbox').checked);

    await this.preferenceManager.set(preference, true);
    assert.isTrue(this.el.shadowRoot.getElementById('checkbox').checked);

    await this.preferenceManager.set(preference, false);
    assert.isFalse(this.el.shadowRoot.getElementById('checkbox').checked);
  });

  it('updates-preference-when-ui-changes', async function() {
    assert.isFalse(this.preferenceManager.get(preference));
    assert.isFalse(this.el.shadowRoot.getElementById('checkbox').checked);

    let prefChanged = test.listenForPrefChange(
        this.preferenceManager, preference);
    this.el.shadowRoot.getElementById('checkbox').click();
    await prefChanged;
    assert.isTrue(this.preferenceManager.get(preference));

    prefChanged = test.listenForPrefChange(
        this.preferenceManager, preference);
    this.el.shadowRoot.getElementById('checkbox').click();
    await prefChanged;
    assert.isFalse(this.preferenceManager.get(preference));
  });
});
