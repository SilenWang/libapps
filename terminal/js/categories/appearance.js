// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

window.TerminalSettingsCategories = window.TerminalSettingsCategories || [];

window.TerminalSettingsCategories.push((() => {
  "use strict";

  // TODO(juwa@google.com): consolidate into a terminal subcategory polymer
  // element.
  const STYLE = document.createElement('style');
  STYLE.innerText = `
    .terminal_settings_appearance_subcategory {
      margin: 0;
      padding: 0;
    }

    .terminal_settings_appearance_subcategory > li {
      width: 100%;
      display: flex;
    }

    .terminal_settings_appearance_subcategory > li > * {
      flex-grow: 1;
    }
  `;
  document.head.appendChild(STYLE);

  const TEXT_STYLING_TEMPLATE = document.createElement('template');
  TEXT_STYLING_TEMPLATE.innerHTML = `<ul class="terminal_settings_appearance_subcategory">
    <!--TODO(juwa@google.com): Font-->
    <li>
      <!--TODO(juwa@google.com): Introduce color picker element-->
      <label>Color</label>
      <input type="range" id="terminal_settings_text_color_red" min="0" max="100">
      <input type="range" id="terminal_settings_text_color_green" min="0" max="100">
      <input type="range" id="terminal_settings_text_color_blue" min="0" max="100">
    </li>
    <li>
      <label for="terminal_settings_text_transparency">Transparency</label>
      <input type="range" id="terminal_settings_text_transparency" min="0" max="100">
    </li>
  </ul>`;

  const CURSOR_STYLING_TEMPLATE = document.createElement('template');
  CURSOR_STYLING_TEMPLATE.innerHTML = `<ul class="terminal_settings_appearance_subcategory">
    <li>
      <label for="terminal_settings_cursor_style">Style</label>
      <select id="terminal_settings_cursor_style">
        <option value="BLOCK">Block</option>
        <option value="BEAM">Beam</option>
        <option value="UNDERLINE">Underline</option>
      </select>
    </li>
    <!--TODO(juwa@google.com): Color-->
    <li>
      <label for="terminal_settings_cursor_transparency">Transparency</label>
      <input type="range" id="terminal_settings_cursor_transparency" min="0" max="100">
    </li>
    <li>
      <label for="terminal_settings_cursor_blink">Blinks</label>
      <input type="checkbox" id="terminal_settings_cursor_blink">
    </li>
  </ul>`;

  const WINDOW_CONFIGS = [
    {name: 'Text Styling', id: 'terminal_settings_appearance_subcategory_text_styling', template: TEXT_STYLING_TEMPLATE},
    {name: 'Cursor Styling', id: 'terminal_settings_appearance_subcategory_cursor_styling', template: CURSOR_STYLING_TEMPLATE},
  ];

  class Appearance {
    static NAME = 'Appearance'; // TODO(juwa@google.com): i18n this!

    /**
     * @param {HTMLElement} element
     */
    constructor(element) {
      this.element_ = element;

      const windowsEl = window.CollapsibleWindows.create(
          'terminal_settings_category_appearance', WINDOW_CONFIGS);
      WINDOW_CONFIGS.forEach(config => windowsEl
        .querySelector(`#${config.id}`)
        .appendChild(document.importNode(config.template.content, true)));

      this.element_.appendChild(windowsEl);

      document.getElementById('terminal_settings_text_color_red')
          .addEventListener('change', (event) => {
            const rgba = TerminalSettingsPreferenceManager.decodeColor(TerminalSettingsPreferenceManager.get('foreground-color'));
            rgba.red = 255 * event.target.value / 100;
            TerminalSettingsPreferenceManager.set(
                'foreground-color', TerminalSettingsPreferenceManager.encodeColor(rgba));
          });
      document.getElementById('terminal_settings_text_color_green')
          .addEventListener('change', (event) => {
            const rgba = TerminalSettingsPreferenceManager.decodeColor(TerminalSettingsPreferenceManager.get('foreground-color'));
            rgba.green = 255 * event.target.value / 100;
            TerminalSettingsPreferenceManager.set(
                'foreground-color', TerminalSettingsPreferenceManager.encodeColor(rgba));
          });
      document.getElementById('terminal_settings_text_color_blue')
          .addEventListener('change', (event) => {
            const rgba = TerminalSettingsPreferenceManager.decodeColor(TerminalSettingsPreferenceManager.get('foreground-color'));
            rgba.blue = 255 * event.target.value / 100;
            TerminalSettingsPreferenceManager.set(
                'foreground-color', TerminalSettingsPreferenceManager.encodeColor(rgba));
          });
      document.getElementById('terminal_settings_text_transparency')
          .addEventListener('change', (event) => {
            const rgba = TerminalSettingsPreferenceManager.decodeColor(TerminalSettingsPreferenceManager.get('foreground-color'));
            rgba.alpha = event.target.value / 100;
            TerminalSettingsPreferenceManager.set(
                'foreground-color', TerminalSettingsPreferenceManager.encodeColor(rgba));
          });
      this.onForegroundColor_ = encodedValue => {
        const value =
            TerminalSettingsPreferenceManager.decodeColor(encodedValue);
        const redElement = document.getElementById('terminal_settings_text_color_red');
        const greenElement = document.getElementById('terminal_settings_text_color_green');
        const blueElement = document.getElementById('terminal_settings_text_color_blue');
        const alphaElement = document.getElementById('terminal_settings_text_transparency');
        if (value !== null && redElement) {
          redElement.value = 100 * value.red / 255;
        }
        if (value !== null && greenElement) {
          greenElement.value = 100 * value.green / 255;
        }
        if (value !== null && blueElement) {
          blueElement.value = 100 * value.blue / 255;
        }
        if (value !== null && alphaElement) {
          alphaElement.value = 100 * value.alpha;
        }
      };
      TerminalSettingsPreferenceManager.track(
          'foreground-color', this.onForegroundColor_);

      document.getElementById('terminal_settings_cursor_style')
          .addEventListener('change', (event) => {
            TerminalSettingsPreferenceManager.set(
                'cursor-shape', event.target.value);
          });
      this.onCursorShape_ = encodedValue => {
        const cursorElement = document.getElementById('terminal_settings_cursor_style');
        if (cursorElement) {
          cursorElement.value = encodedValue;
        }
      };
      TerminalSettingsPreferenceManager.track(
          'cursor-shape', this.onCursorShape_);

      document.getElementById('terminal_settings_cursor_transparency')
          .addEventListener('change', (event) => {
            const rgba = TerminalSettingsPreferenceManager.decodeColor(TerminalSettingsPreferenceManager.get('cursor-color'));
            rgba.alpha = event.target.value / 100;
            TerminalSettingsPreferenceManager.set(
                'cursor-color', TerminalSettingsPreferenceManager.encodeColor(rgba));
          });
      this.onCursorColor_ = encodedValue => {
        const value =
            TerminalSettingsPreferenceManager.decodeColor(encodedValue);
        const transparencyElement = document.getElementById('terminal_settings_cursor_transparency');
        if (value !== null && transparencyElement) {
          transparencyElement.value = 100 * value.alpha;
        }
      };
      TerminalSettingsPreferenceManager.track(
          'cursor-color', this.onCursorColor_);

      document.getElementById('terminal_settings_cursor_blink')
          .addEventListener('change', (event) => {
            TerminalSettingsPreferenceManager.set(
                'cursor-blink', event.target.checked);
          });
      this.onCursorBlink_ = encodedValue => {
        const value =
            TerminalSettingsPreferenceManager.decodeBoolean(encodedValue);
        const blinkElement = document.getElementById('terminal_settings_cursor_blink');
        if (value !== null && blinkElement) {
          blinkElement.checked = value;
        }
      };
      TerminalSettingsPreferenceManager.track(
          'cursor-blink', this.onCursorBlink_);

      // This is a bit of a hack, but will result in this object eventually
      // cleaning itself up if it is no longer in the DOM.
      // TODO(juwa@google.com) remove this once using Polymer.
      this.cleanupCheck_ = () => {
        if (document.getElementById('terminal_settings_category_appearance')) {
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
          'foreground-color', this.onForegroundColor_);
      TerminalSettingsPreferenceManager.stopTracking(
          'cursor-shape', this.onCursorShape_);
      TerminalSettingsPreferenceManager.stopTracking(
          'cursor-color', this.onCursorColor_);
      TerminalSettingsPreferenceManager.stopTracking(
          'cursor-blink', this.onCursorBlink_);

      this.element_ = null;
      this.onForegroundColor_ = null;
      this.onCursorShape_ = null;
      this.onCursorColor_ = null;
      this.onCursorBlink_ = null;
    }
  };

  return Appearance;
})());
