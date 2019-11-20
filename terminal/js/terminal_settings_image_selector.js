// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-settings-image-selector.
 *
 * @suppress {moduleLoad}
 */

import {html, css} from './lit_element.js';
import {TerminalSettingsElement} from './terminal_settings_element.js';

const FILE_SIZE_LIMIT = 512*1024;  // 0.5 MB

export class TerminalSettingsImageSelector extends TerminalSettingsElement {
  /** @override */
  static get properties() {
    return {
      preference: {
        type: String,
      },
      value: {
        type: String,
      },
    };
  }

  /** @override */
  static get styles() {
    return css`
        #preview {
          height: 30px;
          max-width: 100px;
        }

        #file-input {
          display: none;
        }
    `;
  }

  /** @override */
  render() {
    if (!!this.value) {
      return this.renderNonEmpty_();
    } else {
      return this.renderEmpty_();
    }
  }

  /**
   * @private
   * @return {!TemplateResult}
   */
  renderNonEmpty_() {
    return html`
        <img id="preview" .src=${this.value.slice(5, -2)}>
        <button @click=${this.onRemoveButtonClicked_}>
        Remove
        </button>
    `;
  }

  /**
   * @private
   * @return {!TemplateResult}
   */
  renderEmpty_() {
    return html`
        <input id="file-input" type="file" accept="image/*"
            @change="${this.onSelected_}">
        <button @click=${this.onSelectFileClicked_}>Select</button>
    `;
  }

  /**
   * @param {!Event} event
   * @private
   */
  onSelected_(event) {
    console.log(event);
    const file = event.target.files[0];
    if (file.size > FILE_SIZE_LIMIT) {
      // TODO(lxj@google.com) Implement our own alert UI (e.g. as a modal
      // dialog).
      alert("File is too large");  // eslint-disable-line no-alert
    } else {
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        this.uiChanged_(`url('${reader.result}')`);
      });
      reader.readAsDataURL(file);
    }
  }

  /**
   * @private
   */
  onRemoveButtonClicked_() {
    this.uiChanged_('');
  }

  /**
   * @private
   */
  onSelectFileClicked_() {
    this.shadowRoot.querySelector('#file-input').click();
  }
}

customElements.define('terminal-settings-image-selector',
    TerminalSettingsImageSelector);
