// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Initializes global state used in terminal settings.
 */
import {TerminalSettingsCheckboxElement} from './terminal_settings_checkbox.m.js';
import {TerminalSettingsDropdownElement} from './terminal_settings_dropdown.m.js';
import {
  TerminalSettingsCollapsibleSectionElement,
  TerminalSettingsCollapsibleSectionsElement
} from './terminal_settings_collapsible_sections.m.js';
import {
  TerminalSettingsCategoryElement,
  TerminalSettingsCategorySelectorElement
} from './terminal_settings_category_selector.m.js';

window.addEventListener('DOMContentLoaded', (event) => {
  lib.init(() => {
    window.preferenceManager = new hterm.PreferenceManager('default');

    window.preferenceManager.readStorage(() => {
      const elements = [
          TerminalSettingsCheckboxElement,
          TerminalSettingsDropdownElement,
          TerminalSettingsCollapsibleSectionElement,
          TerminalSettingsCollapsibleSectionsElement,
          TerminalSettingsCategoryElement,
          TerminalSettingsCategorySelectorElement];

      for (const element of elements) {
        customElements.define(element.is, element);
      }
    });
  });
});
