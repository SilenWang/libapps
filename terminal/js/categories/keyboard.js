// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

window.TerminalSettingsCategories = window.TerminalSettingsCategories || [];

window.TerminalSettingsCategories.push((() => {
  'use strict';

  // TODO(juwa@google.com): consolidate into a terminal subcategory polymer
  // element.
  const STYLE = document.createElement('style');
  STYLE.innerText = `
    .terminal_settings_keyboard_subcategory {
      margin: 0;
      padding: 0;
    }

    .terminal_settings_keyboard_subcategory > li {
      width: 100%;
      display: flex;
    }

    .terminal_settings_keyboard_subcategory > li > * {
      flex-grow: 1;
    }
  `;
  document.head.appendChild(STYLE);

  const KEYBOARD_BEHAVIOUR_TEMPLATE = document.createElement('template');
  KEYBOARD_BEHAVIOUR_TEMPLATE.innerHTML =
      `<ul class="terminal_settings_keyboard_subcategory">
    <li>
      <label for="terminal_settings_hide_mouse_cursor_while_typing">Hide mouse cursor while typing</label>
      <select id="terminal_settings_hide_mouse_cursor_while_typing">
        <option value="null">auto</option>
        <option value="true">true</option>
        <option value="false">false</option>
      </select>
    </li>
  </ul>`;

  const WINDOW_CONFIGS = [
    {
      name: 'Keyboard',
      id: 'terminal_settings_subcategory_keyboard_behavior',
      template: KEYBOARD_BEHAVIOUR_TEMPLATE
    },
  ];

  class Keyboard {
    static NAME = 'Keyboard';  // TODO(juwa@google.com): i18n this!

    /**
     * @param {HTMLElement} element
     */
    constructor(element) {
      this.element_ = element;

      const windowsEl = window.CollapsibleWindows.create(
          'terminal_settings_category_keyboard', WINDOW_CONFIGS);
      WINDOW_CONFIGS.forEach(
          config => windowsEl.querySelector(`#${config.id}`)
                        .appendChild(document.importNode(
                            config.template.content, true)));

      this.element_.appendChild(windowsEl);

      document
          .getElementById('terminal_settings_hide_mouse_cursor_while_typing')
          .addEventListener('change', (event) => {
            TerminalSettingsPreferenceManager.set(
                'hide-mouse-while-typing',
                TerminalSettingsPreferenceManager.decodeBoolean(
                    event.target.value));
          });
      this.onHideMouseWhileTyping_ = encodedValue => {
        const value =
            TerminalSettingsPreferenceManager.decodeBoolean(encodedValue);
        const hideElement = document.getElementById(
            'terminal_settings_hide_mouse_cursor_while_typing');
        if (hideElement) {
          hideElement.value = value;
        }
      };
      TerminalSettingsPreferenceManager.track(
          'hide-mouse-while-typing', this.onHideMouseWhileTyping_);

      // This is a bit of a hack, but will result in this object eventually
      // cleaning itself up if it is no longer in the DOM.
      // TODO(juwa@google.com) remove this once using Polymer.
      this.cleanupCheck_ = () => {
        if (document.getElementById(
                'terminal_settings_subcategory_keyboard_behavior')) {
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
          'hide-mouse-while-typing', this.onHideMouseWhileTyping_);

      this.element_ = null;
      this.onHideMouseWhileTyping_ = null;
    }
  };

  return Keyboard;
})());

