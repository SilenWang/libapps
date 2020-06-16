// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-settings-fonts
 *
 * @suppress {moduleLoad}
 */
import {html, LitElement} from './lit_element.js';
import {SUPPORTED_FONT_FAMILIES, fontFamilyToCSS} from './terminal_common.js';
import './terminal_settings_dropdown.js';

export class TerminalSettingsFonts extends LitElement {
  constructor() {
    super();
  }

  /** @override */
  render() {
    const options = SUPPORTED_FONT_FAMILIES.map(
        (font) => ({
          value: fontFamilyToCSS(font),
          label: font,
          style: `font-family: ${font}`,
        }),
    );
    return html`
        <terminal-settings-dropdown preference="font-family"
            .options="${options}">
        </terminal-settings-dropdown>
    `;
  }
}

customElements.define('terminal-settings-fonts',
    TerminalSettingsFonts);
