// Copyright 2022 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

import {TerminalSettingsProfileSelector}
    from './terminal_settings_profile_selector.js';

describe('terminal_settings_profile_selector.js', function() {
  beforeEach(async function() {
    window.storage = new lib.Storage.Memory();
    await window.storage.setItem('/hterm/profile-ids', ['default', 'red']);
    window.preferenceManager =
      new hterm.PreferenceManager(window.storage);

    this.el = /** @type {!TerminalSettingsProfileSelector} */ (
        document.createElement('terminal-settings-profile-selector'));
    document.body.appendChild(this.el);

    await new Promise((resolve) => this.el.addEventListener('load', resolve));
    this.dropdown = this.el.shadowRoot.querySelector('terminal-dropdown');
    this.dialog = this.el.shadowRoot.querySelector('terminal-dialog');
  });

  afterEach(function() {
    document.body.removeChild(this.el);

    delete window.preferenceManager;
    delete window.storage;
  });

  it('loads-profiles-at-start', async function() {
    assert.equal(2, this.dropdown.options.length);
    assert.deepEqual(this.dropdown.options, [
      {value: 'default', deletable: false},
      {value: 'red', deletable: true},
    ]);
    assert.equal(window.preferenceManager.prefix, '/hterm/profiles/default/');
  });

  it('selects-new-profile-after-add', async function() {
    this.dialog.show();
    const closed = new Promise((resolve) => {
      this.dialog.addEventListener('close', resolve);
    });
    this.el.shadowRoot.querySelector('terminal-textfield').value = 'green';
    this.dialog.accept();
    await closed;
    await this.el.updateComplete;
    assert.deepEqual(this.el.settingsProfiles_, [
      {value: 'default', deletable: false},
      {value: 'red', deletable: true},
      {value: 'green', deletable: true},
    ]);
    assert.equal(window.preferenceManager.prefix, '/hterm/profiles/green/');
  });

  it('updates-profile-manager-profile-id-on-change', async function() {
    this.dropdown.value = 'red';
    await this.el.updateComplete;
    assert.equal(window.preferenceManager.prefix, '/hterm/profiles/red/');
  });

  it('selects-default-after-delete', async function() {
    this.dropdown.value = 'red';
    await this.el.updateComplete;
    await this.el.onSettingsProfileDelete_({detail:{index:1}});
    assert.deepEqual(this.el.settingsProfiles_, [
      {value: 'default', deletable: false},
    ]);
    assert.equal(this.el.activeSettingsProfile_, 'default');
  });
});
