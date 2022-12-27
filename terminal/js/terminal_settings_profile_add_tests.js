// Copyright 2023 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

import {lib} from './deps_local.concat.js';

import {ProfileType, getProfileIds, setProfileIds}
  from './terminal_profiles.js';
import {TerminalSettingsProfileAdd}
  from './terminal_settings_profile_add.js';

describe('terminal_settings_profile_add.js', function() {
  beforeEach(async function() {
    window.storage = new lib.Storage.Memory();
    await setProfileIds(ProfileType.HTERM, ['default']);
    this.el = /** @type {!TerminalSettingsProfileAdd} */ (
        document.createElement('terminal-settings-profile-add'));
    document.body.appendChild(this.el);
    await this.el.updateComplete;
    this.button = this.el.shadowRoot.querySelector('mwc-icon-button');
    this.dialog = this.el.shadowRoot.querySelector('terminal-dialog');
  });

  afterEach(function() {
    document.body.removeChild(this.el);
    delete window.storage;
  });

  it('adds-new-profiles-and-dispatches-add-event', async function() {
    const eventFired = new Promise((resolve) => {
      this.el.addEventListener('settings-profile-add', resolve);
    });
    assert.isFalse(this.dialog.open);
    this.button.click();
    assert.isTrue(this.dialog.open);
    this.el.shadowRoot.querySelector('terminal-textfield').value = 'red';
    this.dialog.accept();
    await eventFired;
    assert.deepEqual(
        ['default', 'red'], await getProfileIds(ProfileType.HTERM));
  });
});
