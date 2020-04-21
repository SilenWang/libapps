// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-settings-fronts-dropdown
 *
 * @suppress {moduleLoad}
 */
import {html, LitElement} from './lit_element.js';
import {SUPPORTED_FONT_FAMILIES} from
    './terminal_common.js';
import './terminal_settings_dropdown.js';

export class TerminalSettingsFontsDropdown extends LitElement {
  /** @override */
  static get properties() {
    return {
      failedWebFonts_: {
        type: Array,
      },
    };
  }

  constructor() {
    super();

    this.failedWebFonts_ = [];
    window.webFontPromises.forEach((promise, font) => promise.catch(() => {
      this.failedWebFonts_.push(font);
      this.requestUpdate();
    }));
  }

  /** @override */
  render() {
    const options = Array.from(SUPPORTED_FONT_FAMILIES.keys()).map((font) => ({
      value: font,
      style: `font-family: ${font}`,
      disabled: this.failedWebFonts_.includes(font),
    }));
    return html`
        <terminal-settings-dropdown preference="font-family"
            .options=${options}>
        </terminal-settings-dropdown>
    `;
  }
}

customElements.define('terminal-settings-fonts-dropdown',
    TerminalSettingsFontsDropdown);
