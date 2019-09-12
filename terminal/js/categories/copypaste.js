// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

window.TerminalSettingsCategories = window.TerminalSettingsCategories || [];

window.TerminalSettingsCategories.push((() => {
  "use strict";

  const STYLE = document.createElement('style');
  STYLE.innerText = `
    .terminal_settings_copypaste_subcategory {
      margin: 0;
      padding: 0;
    }

    .terminal_settings_copypaste_subcategory > li {
      width: 100%;
      display: flex;
    }

    .terminal_settings_copypaste_subcategory > li > * {
      flex-grow: 1;
    }
  `;
  document.head.appendChild(STYLE);

  const COPY_BEHAVIOUR_TEMPLATE = document.createElement('template');
  COPY_BEHAVIOUR_TEMPLATE.innerHTML = `<ul class="terminal_settings_copypaste_subcategory">
    <li>
      <label for="terminal_settings_automatically_copy_selected_text">Automatically copy selected text</label>
      <input type="checkbox" id="terminal_settings_automatically_copy_selected_text">
    </li>
  </ul>`;

  const WINDOW_CONFIGS = [
    {name: 'Copy Behavior', id: 'terminal_settings_subcategory_copy_behavior', template: COPY_BEHAVIOUR_TEMPLATE},
  ];

  class CopyPaste {
    static NAME = 'Copy Paste'; // TODO(juwa@google.com): i18n this!

    /**
     * @param {HTMLElement} element
     */
    constructor(element) {
      this.element_ = element;

      const windowsEl = window.CollapsibleWindows.create(
          'terminal_settings_category_copypaste', WINDOW_CONFIGS);
      WINDOW_CONFIGS.forEach(config => windowsEl
        .querySelector(`#${config.id}`)
        .appendChild(document.importNode(config.template.content, true)));

      this.element_.appendChild(windowsEl);

      document.getElementById('terminal_settings_automatically_copy_selected_text')
          .addEventListener('change', (event) => {
            TerminalSettingsPreferenceManager.set(
                'copy-on-select', event.target.checked);
          });
      this.onCopyOnSelect_ = encodedValue => {
        const value =
            TerminalSettingsPreferenceManager.decodeBoolean(encodedValue);
        const copyElement = document.getElementById('terminal_settings_automatically_copy_selected_text');
        if (value !== null && copyElement) {
          copyElement.checked = value;
        }
      };
      TerminalSettingsPreferenceManager.track(
          'copy-on-select', this.onCopyOnSelect_);

      // This is a bit of a hack, but will result in this object eventually
      // cleaning itself up if it is no longer in the DOM.
      // TODO(juwa@google.com) remove this once using Polymer.
      this.cleanupCheck_ = () => {
        if (document.getElementById('terminal_settings_subcategory_copy_behavior')) {
          window.setTimeout(this.cleanupCheck_, 5000);
        } else {
          this.cleanup_();
        }
      };
      this.cleanupCheck_();
    }

    // TODO(juwa@google.com): Remove this once using to Polymer.
    cleanup_() {
      TerminalSettingsPreferenceManager.stopTracking(
          'copy-on-select', this.onCopyOnSelect_);

      this.element_ = null;
      this.onCopyOnSelect_ = null;
    }
  };

  return CopyPaste;
})());
