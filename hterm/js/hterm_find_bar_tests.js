// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview hterm.FindBar unit tests.
 */

describe('hterm_find_bar_tests.js', () => {

  /**
   * Ensure fresh terminal is used for every test case.
   */
  beforeEach(function() {
    const document = window.document;

    const div = this.div = document.createElement('div');
    div.style.position = 'absolute';
    div.style.height = '100%';
    div.style.width = '100%';

    document.body.appendChild(div);

    this.terminal = new hterm.Terminal();
    this.terminal.decorate(div);
    this.terminal.installKeyboard();

    this.findBar = this.terminal.findBar;

    // Store HTML elements.
    const doc = this.terminal.getDocument();
    this.findBarDiv = doc.getElementById('hterm:find-bar');
    this.inputElement = this.findBarDiv.querySelector('input');
    this.closeButton = doc.getElementById('hterm:find-bar-close');

    // Add check to indicate mocha state.
    this.findBar.isMocha = true;
  });

  /**
   * Remove the terminal.
   */
  afterEach(function() {
    window.document.body.removeChild(this.div);
  });

  function setInputElementValue(value, inputElement) {
    inputElement.value = value;
    inputElement.dispatchEvent(new Event('input'), {
      bubbles: true,
    });
  }

  /**
   * Test if find bar is not visible when disabled and vice-versa.
   */
  it('findbar-visible', function() {
    // Find bar should be non-null, closed by default and not visible.
    assert(this.findBarDiv);
    assert.isFalse(this.findBarDiv.classList.contains('enabled'));
    assert.isAtMost(this.findBarDiv.getBoundingClientRect().bottom, 0);

    this.findBar.display();
    assert.isTrue(this.findBarDiv.classList.contains('enabled'));

    this.findBar.close();
    assert.isFalse(this.findBarDiv.classList.contains('enabled'));
  });

  /**
   * Test if find bar opens when Ctrl+Shift+F key is pressed
   * and closes when ESC key is pressed.
   */
  it('open-findbar-on-keys-pressed', function() {
    const doc = this.terminal.getDocument();
    doc.body.dispatchEvent(new KeyboardEvent('keydown', {
      keyCode: 70,   // keyCode for key F.
      ctrlKey: true,
      shiftKey: true,
      bubbles: true,
    }));

    assert.isTrue(this.findBarDiv.classList.contains('enabled'));
    assert.equal(doc.activeElement, this.inputElement);

    this.inputElement.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
    }));
    assert.isFalse(this.findBarDiv.classList.contains('enabled'));
    assert.equal(doc.activeElement, doc.querySelector('x-screen'));
  });

  /**
   * Test find bar close button.
   */
  it('close-findbar-on-close-button-clicked', function() {
    const doc = this.terminal.getDocument();
    this.findBar.display();
    this.closeButton.dispatchEvent(new Event('click', {
      bubbles: true,
    }));
    assert.isFalse(this.findBarDiv.classList.contains('enabled'));
    assert.equal(doc.activeElement, doc.querySelector('x-screen'));
  });

  /**
   * Test with fake input in find bar.
   */
  it('handles-findbar-input', function() {
    const doc = this.terminal.getDocument();
    this.findBar.display();

    setInputElementValue('Hello World', this.inputElement);

    assert.equal(this.inputElement.value, 'Hello World');
    assert.equal(doc.activeElement, this.inputElement);
  });
});
