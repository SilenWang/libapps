// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview unit tests for <terminal-settings-image-selector>
 */

import './terminal_settings_image_selector.js';

describe('terminal_settings_image_selector_tests.js', () => {
  const preference = 'image';
  const imageData = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKC' +
      'AIAAAACUFjqAAAACXBIWXMAAC4jAAAuIwF4pT92AAAAB3RJTUUH4wsUAzsTTuUi6gAAAB' +
      'l0RVh0Q29tbWVudABDcmVhdGVkIHdpdGggR0lNUFeBDhcAAAAVSURBVBjTY/z//z8DbsD' +
      'EgBeMVGkApeMDEf/QObkAAAAASUVORK5CYII=';
  const imageUrlData = `url('${imageData}')`;

  async function loadImageAsFile() {
    // Use fetch() api to convert the data url to an ArrayBuffer.
    return new File([await (await fetch(imageData)).arrayBuffer()],
        'image.png', {type: 'image/png'});
  }

  beforeEach(async function() {
    window.preferenceManager =
        new lib.PreferenceManager(new lib.Storage.Memory());
    window.preferenceManager.definePreference(preference, '');
    this.el = document.createElement('terminal-settings-image-selector');
    this.el.setAttribute('preference', preference);
    document.body.appendChild(this.el);
    await this.el.updateComplete;
  });

  afterEach(function() {
    document.body.removeChild(this.el);
    delete window.preferenceManager;
  });


  it('updates-ui-when-preference-changes', async function() {
    const hasInputElement = () => {
      return this.el.shadowRoot.querySelector('input[type="file"]') !== null;
    };

    assert.isTrue(hasInputElement());

    await window.preferenceManager.set(preference, imageUrlData);
    assert.isFalse(hasInputElement());
    assert.equal(this.el.shadowRoot.querySelector('img').src, imageData);

    await window.preferenceManager.set(preference, '');
    assert.isTrue(hasInputElement());
  });

  it('reads-file-and-sets-value-when-file-is-selected', async function() {
    const fakeFileSelectEvent = {
      target: {
        files: [await loadImageAsFile()]
      }
    };
    const listener =
        test.listenForPrefChange(window.preferenceManager, preference);
    // We are not able to fake file selection, emitting a "change" event on the
    // input element is also hard because there is no constructor for FileList,
    // so we directly call the private method with an acceptable fake "event".
    this.el.onSelected_(fakeFileSelectEvent);

    await listener;
    assert.equal(window.preferenceManager.get(preference), imageUrlData);
  });

  it('reset-value-on-remove-button-clicked', async function() {
    await window.preferenceManager.set(preference, imageUrlData);
    const listener =
        test.listenForPrefChange(window.preferenceManager, preference);
    this.el.shadowRoot.querySelector('button').click();

    await listener;
    assert.equal(window.preferenceManager.get(preference), '');
  });
});
