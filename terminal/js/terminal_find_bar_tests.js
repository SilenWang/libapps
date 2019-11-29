// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Terminal find bar unit tests.
 */

import './terminal_find_bar.js';

describe('terminal_find_bar_tests.js', () => {
  let findBar;
  let inputElement;

  beforeEach(async function() {
    findBar = document.createElement('terminal-find-bar');
    document.body.appendChild(findBar);
    await findBar.updateComplete;
    inputElement = findBar.shadowRoot.querySelector('input')
  });

  afterEach(function() {
    document.body.removeChild(findBar);
  });

  function queryEnabledButtons() {
    return findBar.shadowRoot.querySelectorAll('.button.enabled');
  }

  function setInputElementValue(value) {
    inputElement.value = value;
    inputElement.dispatchEvent(new Event('input'), {
      bubbles: true,
    });
  }

  it('enables-up-down-button-iff-input-has-content', async function() {
    assert.equal(queryEnabledButtons().length, 1);

    setInputElementValue('x');
    await findBar.updateComplete;
    assert.equal(queryEnabledButtons().length, 3)

    setInputElementValue('');
    await findBar.updateComplete;
    assert.equal(queryEnabledButtons().length, 1)
  });

  // TODO: we need to test clicking the buttons. How we are
  // going to do it is to select by aria-label, so I should finish the a11y
  // thing first.
  //const findEventTestParameters = [{
    //type: 'find-next',
  //}]
});
