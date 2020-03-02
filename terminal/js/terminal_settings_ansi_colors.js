// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-settings-ansi-colors.
 *
 * @suppress {moduleLoad}
 */
import {css, html} from './lit_element.js';
import {TerminalSettingsColorpickerElement}
    from './terminal_settings_colorpicker.js';
import {TerminalSettingsElement} from './terminal_settings_element.js';

const defaultColors = lib.colors.stockColorPalette.slice(0, 16).map(
          lib.colors.normalizeCSSToHSL);
const row1 = [0, 1, 2, 3, 4, 5, 6, 7];
const row2 = [8, 9, 10, 11, 12, 13, 14, 15];

export class TerminalSettingsAnsiColorsElement extends
    TerminalSettingsElement {
  static get is() { return 'terminal-settings-ansi-colors'; }

  /** @override */
  static get properties() {
    return {
      preference: {
        type: String,
      },
      value: {
        type: Array,
      },
    };
  }

  /** @override */
  static get styles() {
    return css`
        .color-row {
          display: flex;
          flex-wrap: nowrap;
        }
    `;
  }

  /** @override */
  render() {
    return html`
        <div class="color-row">
          ${row1.map((i) =>
              html`<terminal-settings-colorpicker index=${i}
                       value=${this.value[i]}
                       @ui-changed="${this.colorChanged_}" inputInDialog/>`)}
        </div>
        <div class="color-row">
          ${row2.map((i) =>
              html`<terminal-settings-colorpicker index=${i}
                       value=${this.value[i]}
                       @ui-changed="${this.colorChanged_}" inputInDialog/>`)}
        </div>
    `;
  }

  constructor() {
    super();
  }

  /** @override */
  preferenceChanged_(value) {
    if (!value) {
      this.value = defaultColors;
    } else {
      this.value = value;
    }
  }

  /**
   * Handle 'ui-changed' event when one of the colors changes.
   *
   * @param {!CustomEvent} event Event with index and value.
   * @private
   */
  colorChanged_(event) {
    this.value[event.target.index] = event.target.value;
    super.uiChanged_(this.value);
  }
}

customElements.define(TerminalSettingsAnsiColorsElement.is,
    TerminalSettingsAnsiColorsElement);
