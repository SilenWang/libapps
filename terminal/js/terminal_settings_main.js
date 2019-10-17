// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Initializes global state used in terminal settings.
 */
import {
  setPreferenceManager,
  setPreferenceOptionsProvider
} from './terminal_settings_preference_manager.js';
import {TerminalSettingsCheckboxElement} from './terminal_settings_checkbox.js';
import {TerminalSettingsDropdownElement} from './terminal_settings_dropdown.js';
import {TerminalSettingsColorpickerElement} from
    './terminal_settings_colorpicker.js';
import {
  TerminalSettingsCategoryOptionElement,
  TerminalSettingsCategorySelectorElement
} from './terminal_settings_category_selector.js';

window.addEventListener('DOMContentLoaded', (event) => {
  lib.init(() => {
    const preferenceManager = new hterm.PreferenceManager('default');

    preferenceManager.readStorage(() => {
      setPreferenceManager(preferenceManager);
      setPreferenceOptionsProvider(
          key => hterm.PreferenceManager.defaultPreferences[key].type);

      const elements = [
          TerminalSettingsCheckboxElement,
          TerminalSettingsDropdownElement,
          TerminalSettingsColorpickerElement,
          TerminalSettingsCategoryOptionElement,
          TerminalSettingsCategorySelectorElement];

      for (const element of elements) {
        customElements.define(element.is, element);
      }
    });
  });
});
