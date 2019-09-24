// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Terminal Settings Checkbox Polymer Element unit tests.
 */

import {MockPreferenceManager} from './terminal_settings_test_mocks.js';
import {TerminalSettingsCheckboxElement} from './terminal_settings_checkbox.js';

describe('terminal_settings_checkbox_tests.js', () => {
  const preference = 'terminal_settings_checkbox_tests_preference';
  const assert = chai.assert;
  let el;

  before(function() {
    if (customElements.get(TerminalSettingsCheckboxElement.is) === undefined) {
      customElements.define(
          TerminalSettingsCheckboxElement.is,
          TerminalSettingsCheckboxElement);
    }
  });

  beforeEach(function() {
    window.preferenceManager = new MockPreferenceManager();
    window.preferenceManager.set(preference, false);

    el = document.createElement('terminal-settings-checkbox');
    el.setAttribute('description', 'test element');
    el.setAttribute('preference', preference);
    document.body.appendChild(el);
  });

  afterEach(function() {
    document.body.removeChild(el);

    delete window.preferenceManager;
  });

  it('checkbox-updates-when-setting-changes', function() {
    assert.isFalse(window.preferenceManager.get(preference));
    assert.isFalse(el.shadowRoot.getElementById('checkbox').checked);

    window.preferenceManager.set(preference, true);
    assert.isTrue(el.shadowRoot.getElementById('checkbox').checked);

    window.preferenceManager.set(preference, false);
    assert.isFalse(el.shadowRoot.getElementById('checkbox').checked);
  });

  it('setting-updates-when-checkbox-changes', function() {
    assert.isFalse(window.preferenceManager.get(preference));
    assert.isFalse(el.shadowRoot.getElementById('checkbox').checked);

    el.shadowRoot.getElementById('checkbox').click();
    assert.isTrue(window.preferenceManager.get(preference));

    el.shadowRoot.getElementById('checkbox').click();
    assert.isFalse(window.preferenceManager.get(preference));
  });
});
