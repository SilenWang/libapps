// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-settings-theme.
 *
 * @suppress {moduleLoad}
 */
import {css, html} from './lit_element.js';
import {LitElement} from './lit_element.js';

export class TerminalSettingsThemeElement extends LitElement {
  static get is() { return 'terminal-settings-theme'; }

  /** @override */
  static get properties() {
    return {
      name: {
        type: String,
      },
      backgroundcolor: {
        type: String,
      },
      fontcolor: {
        type: String,
      },
      invertLabel_: {
        type: Boolean,
      },
    };
  }

  static get styles() {
    return css`
        #picker {
          border: 1px solid lightgrey;
          cursor: pointer;
          height: 100%;
          position: relative;
          width: 100%;
        }

        #example {
          padding: 8px;
        }

        #label {
          background-color: rgba(0, 0, 0, 0.75);
          bottom: 2px;
          color: rgb(26, 115, 232);
          cursor: inherit;
          font-size: medium;
          left: 0;
          padding: 8px;
          position: absolute;
          right: 0;
        }

        #label.invert {
          background-color: rgba(255, 255, 255, 0.75);
        }
    `;
  }

  /** @override */
  render() {
    return html`
        <div id="picker" style="background-color: ${this.backgroundcolor}">
          <a id="example" style="color: ${this.fontcolor}">
            Example Text
          </a>
          <label id="label" for="picker"
              class="${this.invertLabel_ ? 'invert' : ''}" >
            ${this.name}
          </label>
        </div>
    `;
  }

  /** @override */
  connectedCallback() {
    super.connectedCallback();

    // TODO(juwa@google.com): set invert if color is dark.
    this.invertLabel_ = this.backgroundcolor === '#444444';

    this.addEventListener('click', this.onClick_);
  }

  /** @override */
  disconnectedCallback() {
    super.disconnectedCallback();

    this.removeEventListener('click', this.onClick_);
  }

  /** @param {!Event} event */
  onClick_(event) {
    window.preferenceManager.set('background-color', this.backgroundcolor);
    window.preferenceManager.set('foreground-color', this.fontcolor);
  }
}
