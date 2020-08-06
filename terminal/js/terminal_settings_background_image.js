// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-settings-background.
 *
 * @suppress {moduleLoad}
 */
import {css, html, unsafeCSS} from './lit_element.js';
import {TerminalSettingsElement} from './terminal_settings_element.js';
import './terminal_settings_button.js';
import './terminal_settings_textfield.js';

export const BACKGROUND_IMAGE_CONVERTER = {
  preferenceToDisplay: (preference) => {
    preference = preference ? preference.toString().trim() : '';
    const result = preference.match(/^url\(['"]?(.*?)['"]?\)$/i);
    return result ? result[1] : preference;
  },
  displayToPreference: (display) => {
    display = display.trim();
    if (!display) {
      return '';
    }
    const prefix = RegExp('^https?://', 'i').test(display) ? '' : 'http://';
    return `url(${prefix}${display})`;
  },
};

const FOLDER_OPEN =
    '<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" ' +
    'width="24"><path d="M0 0h24v24H0z" fill="none"/><path d="M20 ' +
    '6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 ' +
    '2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"/></svg>';

const CLEAR =
    '<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" ' +
    'width="24"><path d="M0 0h24v24H0z" fill="none"/><path d="M19 6.41L17.59 ' +
    '5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 ' +
    '17.59 13.41 12z"/></svg>';

export class TerminalSettingsBackgroundImageElement extends
    TerminalSettingsElement {
  static get is() { return 'terminal-settings-background-image'; }

  /** @override */
  static get properties() {
    return {
      imagePreviewSrc: {
        type: String,
      },
      showUrl: {
        type: Boolean,
      },
      errorMsg: {
        type: String,
      },
    };
  }

  /** @override */
  static get styles() {
    return css`
      :host {
        align-items: center;
        display: flex;
        flex-wrap: nowrap;
      }

      .error {
        margin-left: 6px;
        color: #d93025;
      }

      img {
        border-radius: 8px;
        margin-left: 6px;
        max-height: 40px;
        max-width: 100px;
      }

      #bg-file {
        background: url('data:image/svg+xml;utf8,${unsafeCSS(FOLDER_OPEN)}')
            no-repeat left;
        cursor: pointer;
        height: 24px;
        margin-left: 6px;
        width: 24px;
      }

      #bg-remove {
        background: url('data:image/svg+xml;utf8,${unsafeCSS(CLEAR)}')
            no-repeat left;
        cursor: pointer;
        height: 24px;
        margin-left: 6px;
        width: 24px;
      }

      input[type="file"] {
        display: none;
      }
    `;
  }

  constructor() {
    super();
    this.preference = 'background-image';
    /** @private {string} */
    this.imagePreviewSrc = '';
    /** @private {boolean} */
    this.showUrl = true;
    /** @private {string} */
    this.errorMsg = '';
  }

  /** @override */
  render() {
    const msg = hterm.messageManager.get.bind(hterm.messageManager);

    const textfield = html`
      <terminal-settings-textfield preference="background-image"
           placeholder="${msg('URL_LABEL')}"
           .converter=${BACKGROUND_IMAGE_CONVERTER}>
      </terminal-settings-textfield>
    `;
    const previewRemove = html`
      <img src="${this.imagePreviewSrc}">
      <div id="bg-remove"  title="${msg('REMOVE_LABEL')}"
          @click="${this.onRemove_}" />
    `;
    const select = html`
      <div id ="bg-file" title="${msg('FILE_LABEL')}"
          @click="${this.onOpenFile_}"/>
      <input id="upload" type="file" @change="${this.onFileChange_}"/>
    `;

    return html`
      <div class="error">${this.errorMsg}</div>
      ${this.showUrl ? textfield : ''}
      ${this.imagePreviewSrc ? previewRemove : select}
    `;
  }

  /** @override */
  preferenceChanged_(prefValue) {
    super.preferenceChanged_(prefValue);
    const localImage = window.localStorage.getItem(this.preference);
    this.showUrl = !!prefValue || !localImage;
    this.imagePreviewSrc =
        BACKGROUND_IMAGE_CONVERTER.preferenceToDisplay(prefValue) ||
        localImage;
  }

  /** @param {!Event} event */
  onOpenFile_(event) {
    this.errorMsg = '';
    this.shadowRoot.querySelector('#upload').click();
  }

  /** @param {!Event} event */
  onRemove_(event) {
    this.imagePreviewSrc = '';
    this.errorMsg = '';
    window.localStorage.removeItem(this.preference);
    this.showUrl = true;
    this.uiChanged_('');
  }

  /** @param {!Event} event */
  onFileChange_(event) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      const dataUrl = /** @type {string} */ (reader.result);
      try {
        window.localStorage.setItem(this.preference, dataUrl);
        this.imagePreviewSrc = dataUrl;
        this.showUrl = false;
      } catch (e) {
        console.error(e);
        this.errorMsg = hterm.messageManager.get(
            'TERMINAL_SETTINGS_BACKGROUND_IMAGE_ERROR_SIZE');
      }
    });
    reader.readAsDataURL(file);
    event.target.value = null;
  }
}

customElements.define(TerminalSettingsBackgroundImageElement.is,
    TerminalSettingsBackgroundImageElement);
