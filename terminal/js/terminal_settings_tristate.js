// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-settings-tristate
 *
 * @suppress {moduleLoad}
 */
import {html, LitElement} from './lit_element.js';
import './terminal_settings_dropdown.js'

export class TerminalSettingsTristate extends LitElement {
  /** @override */
  static get properties() {
    return {
      preference: {
        type: String,
      },
    };
  }

  /** @override */
  render() {
    return html`
        <terminal-settings-dropdown
          preference=${this.preference}
          .options=${[null, true, false]}
          .toText=${TerminalSettingsTristate.textGetter}
        >
        </terminal-settings-dropdown>
    `;
  }

  /**
   * @param {?Boolean}
   * @return {String}
   */
  static textGetter(value) {
    switch (value) {
      case true:
        return "Enable";
      case false:
        return "Disable";
      default:
        return "Auto"
    }
  }
}

customElements.define('terminal-settings-tristate', TerminalSettingsTristate);
