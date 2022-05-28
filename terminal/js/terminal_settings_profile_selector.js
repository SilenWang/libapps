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
import {ProfileType, deleteProfile, getProfileIds, setProfileIds}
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
    /** @private {?Event} */
    this.deleteEvent_;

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
    });
  }

  /** @override */
  render() {
    const msg = hterm.messageManager.get.bind(hterm.messageManager);
    return html`
      <div id="terminal-profile-new" class="icon"
          @click="${this.openNewDialog_}">${ICON_PLUS}
      </div>
      <h2>${msg('TERMINAL_PROFILE_LABEL')}</h2>
      <terminal-dropdown
          .value=${this.activeSettingsProfile_}
          @change=${this.onSettingsProfileChange_}
          @delete-item=${this.openDeleteDialog_}
          .options="${this.settingsProfiles_}">
      </terminal-dropdown>
      <terminal-dialog id="new-profile" @close="${this.onNewDialogClose_}">
        <div slot="title">
          <terminal-textfield ${ref(this.newProfileRef_)}
              label="${msg('TERMINAL_PROFILE_LABEL')}"
              @keydown="${this.onNewProfileKeydown_}">
          </terminal-textfield>
        </div>
      </terminal-dialog>
      <terminal-dialog id="delete-profile"
          acceptText="${msg('DELETE_BUTTON_LABEL')}"
          @close=${this.onDeleteDialogClose_}>
        <div slot="title">${msg('DELETE_BUTTON_LABEL')}</div>
        ${msg('TERMINAL_SETTINGS_DELETE_PROFILE_DIALOG_MESSAGE')}
      </terminal-dialog>
    `;
  }


  /** @private */
  openNewDialog_() {
    this.newProfileRef_.value.value = '';
    this.shadowRoot.querySelector('#new-profile').show();
  }

  /**
   * @param {!Event} e
   * @private
   */
  onNewProfileKeydown_(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      this.shadowRoot.querySelector('#new-profile').accept();
    }
  }

  /**
   * @param {!Event} e
   * @private
   */
  async onNewDialogClose_(e) {
    if (!e.detail.accept) {
      return;
    }
    const value = this.newProfileRef_.value.value;
    const ids = this.settingsProfiles_.map((i) => i.value);
    if (ids.indexOf(value) === -1) {
      this.settingsProfiles_.push({value, deletable: true});
    }
    this.activeSettingsProfile_ = value;
    await this.updateStorage_();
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
  openDeleteDialog_(e) {
    this.deleteEvent_ = e;
    this.shadowRoot.querySelector('#delete-profile').show();
  }

  /**
   * @param {!Event} e
   * @private
   */
  async onDeleteDialogClose_(e) {
    if (!e.detail.accept) {
      return;
    }
    const i = this.deleteEvent_.detail.index;
    // Never delete first 'default' profile.
    if (i === 0) {
      return;
    }
    this.settingsProfiles_.splice(i, 1);
    const profile = this.deleteEvent_.detail.option.value;
    if (this.activeSettingsProfile_ === profile) {
      this.activeSettingsProfile_ = this.settingsProfiles_[i - 1].value;
    }
    await this.updateStorage_();
    await deleteProfile(ProfileType.HTERM, profile);
  }

  /** @private */
  async updateStorage_() {
    const ids = this.settingsProfiles_.map((i) => i.value);
    await setProfileIds(ProfileType.HTERM, ids);
  }
}

customElements.define('terminal-settings-profile-selector',
    TerminalSettingsProfileSelector);
