// Copyright 2022 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-settings-profile-selector.
 *
 * @suppress {moduleLoad}
 */

import {LitElement, createRef, css, html, ref} from './lit.js';
import './terminal_dropdown.js';
import {ICON_PLUS} from './terminal_icons.js';
import {ProfileType, getProfileIds, setProfileIds}
  from './terminal_profiles.js';

export class TerminalSettingsProfileSelector extends LitElement {
  /** @override */
  static get properties() {
    return {
      activeSettingsProfile_: {state: true},
      settingsProfiles_: {state: true},
    };
  }

  /** @override */
  static get styles() {
    return css`
      :host {
        display: block;
      }

      h2 {
        font-size: 14px;
        font-weight: 500;
        line-height: 20px;
        margin: 18px 0 8px 0;
      }

      #terminal-profile-new {
        cursor: pointer;
        float: right;
      }

      .icon svg {
        fill: rgb(95,99,104);
        height: 20px;
        width: 20px;
      }
    `;
  }

  constructor() {
    super();

    this.newProfileRef_ = createRef();
    this.settingsProfiles_ = [{value: hterm.Terminal.DEFAULT_PROFILE_ID}];
    this.activeSettingsProfile_ = hterm.Terminal.DEFAULT_PROFILE_ID;

    getProfileIds(ProfileType.HTERM).then((profiles) => {
      profiles = profiles || [];
      // Ensure 'default' is first.
      profiles = profiles.filter(
         (i) => i !== hterm.Terminal.DEFAULT_PROFILE_ID);
      profiles.splice(0, 0, hterm.Terminal.DEFAULT_PROFILE_ID);
      this.settingsProfiles_ = profiles.map((value) => ({
          value,
          deletable: value !== hterm.Terminal.DEFAULT_PROFILE_ID,
      }));
      this.dispatchEvent(new CustomEvent('load'));
    });
  }

  /** @override */
  render() {
    const msg = hterm.messageManager.get.bind(hterm.messageManager);
    return html`
      <div id="terminal-profile-new" class="icon"
          @click="${this.openDialog_}">${ICON_PLUS}
      </div>
      <h2>${msg('TERMINAL_PROFILE_LABEL')}</h2>
      <terminal-dropdown
          .value=${this.activeSettingsProfile_}
          @change=${this.onSettingsProfileChange_}
          @delete-item=${this.onSettingsProfileDelete_}
          .options="${this.settingsProfiles_}">
      </terminal-dropdown>
      <terminal-dialog @close="${this.onDialogClose_}">
        <terminal-textfield ${ref(this.newProfileRef_)}
            label="${msg('TERMINAL_PROFILE_LABEL')}"
            @keydown="${this.onNewProfileKeydown_}">
        </terminal-textfield>
      </terminal-dialog>
    `;
  }


  /** @private */
  openDialog_() {
    this.newProfileRef_.value.value = '';
    this.shadowRoot.querySelector('terminal-dialog').show();
  }

  onNewProfileKeydown_(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      this.shadowRoot.querySelector('terminal-dialog').accept();
    }
  }

  /**
   * Handles dialog close.
   *
   * @param {!Event} e
   */
  onDialogClose_(e) {
    if (!e.detail.accept) {
      return;
    }
    const value = this.newProfileRef_.value.value;
    const ids = this.settingsProfiles_.map((i) => i.value);
    if (ids.indexOf(value) === -1) {
      this.settingsProfiles_.push({value, deletable: true});
    }
    this.activeSettingsProfile_ = value;
    this.updateStorage_();
  }

  /**
   * @param {!Event} e
   * @private
   */
  onSettingsProfileChange_(e) {
    this.activeSettingsProfile_ = e.detail.value;
    window.preferenceManager.setProfile(this.activeSettingsProfile_);
  }

  /**
   * @param {!Event} e
   * @private
   */
  async onSettingsProfileDelete_(e) {
    window.preferenceManager.resetAll();
    this.settingsProfiles_.splice(e.detail.index, 1);
    this.activeSettingsProfile_ = hterm.Terminal.DEFAULT_PROFILE_ID;
    await this.updateStorage_();
  }

  /** @private */
  async updateStorage_() {
    const ids = this.settingsProfiles_.map((i) => i.value);
    await setProfileIds(ProfileType.HTERM, ids);
  }
}

customElements.define('terminal-settings-profile-selector',
    TerminalSettingsProfileSelector);
