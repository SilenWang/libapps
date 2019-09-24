// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Terminal Settings Dropdown Polymer Element unit tests.
 */

import {flush} from './polymer.js';
import {MockPreferenceManager} from './terminal_settings_test_mocks.js';
import {TerminalSettingsDropdownElement} from './terminal_settings_dropdown.js';

describe('terminal_settings_dropdown_tests.js', () => {
  const preference = 'terminal_settings_dropdown_tests_preference';
  const options = ['opt1', 'opt2', 'opt3'];
  const assert = chai.assert;
  let el;

  before(function() {
    if (customElements.get(TerminalSettingsDropdownElement.is) === undefined) {
      customElements.define(
          TerminalSettingsDropdownElement.is,
          TerminalSettingsDropdownElement);
    }
  });

  beforeEach(function() {
    window.PreferenceManager = MockPreferenceManager;
    window.PreferenceManager.defaultPreferences = {
      [preference]: {type: options},
    };
    window.preferenceManager = new window.PreferenceManager();
    window.preferenceManager.set(preference, options[0]);

    el = document.createElement('terminal-settings-dropdown');
    el.setAttribute('description', 'test element');
    el.setAttribute('preference', preference);
    document.body.appendChild(el);

    // terminal-settings-dropdown uses dom-repeat, which won't render
    // immediately, so a flush is required.
    return flush(function () {});
  });

  afterEach(function() {
    document.body.removeChild(el);

    delete window.preferenceManager;
    delete window.PreferenceManager.defaultPreferences;
    delete window.PreferenceManager;
  });

  it('dropdown-updates-when-setting-changes', function() {
    assert.equal(window.preferenceManager.get(preference), options[0]);
    assert.equal(el.shadowRoot.getElementById('select').value, options[0]);

    window.preferenceManager.set(preference, options[1]);
    assert.equal(el.shadowRoot.getElementById('select').value, options[1]);

    window.preferenceManager.set(preference, options[2]);
    assert.equal(el.shadowRoot.getElementById('select').value, options[2]);
  });

  it('setting-updates-when-dropdown-changes', function() {
    assert.equal(window.preferenceManager.get(preference), options[0]);
    assert.equal(el.shadowRoot.getElementById('select').value, options[0]);

    el.uiValue_ = options[1];
    assert.equal(window.preferenceManager.get(preference), options[1]);

    el.uiValue_ = options[2];
    assert.equal(window.preferenceManager.get(preference), options[2]);
  });
});
