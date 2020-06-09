// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview hterm.FindBar unit tests.
 */

describe('hterm_find_bar_tests.js', () => {
  /**
   * Setting up terminal and installing keyboard on it.
   */
  before(function() {
    const document = window.document;

    const div = this.div = document.createElement('div');
    div.style.position = 'absolute';
    div.style.height = '100%';
    div.style.width = '100%';

    document.body.appendChild(div);
  });

  /**
   * Remove the terminal we added earlier.
   */
  after(function() {
    window.document.body.removeChild(this.div);
  });

  /**
   * Remove all the decorations of terminal
   */
  afterEach(function() {
    while (this.div.firstChild) {
      this.div.removeChild(this.div.firstChild);
    }
  });

  /**
   * Ensure fresh terminal is used for every test case
   */
  beforeEach(function() {
    this.terminal = new hterm.Terminal();
    this.terminal.decorate(this.div);
    this.terminal.installKeyboard();

    this.findBar = this.terminal.getFindBar();

    // Storing HTML elements
    const doc = this.terminal.getDocument();
    this.findBarDiv = doc.getElementById('hterm:find-bar');
    this.inputElement = this.findBarDiv.querySelector('input');
    this.closeButton = doc.getElementById('find-bar-close');
  });

  function setInputElementValue(value, inputElement) {
    inputElement.value = value;
    inputElement.dispatchEvent(new Event('input'), {
      bubbles: true,
    });
  }

  /**
   * Testing if find bar not visible when disabled and vice-versa
   */
  it('findbar-visible', function() {
    // Find bar should be not null and closed by default and not visible
    assert(this.findBarDiv);
    assert.isFalse(this.findBarDiv.classList.contains('enabled'));
    assert.isAtMost(this.findBarDiv.getBoundingClientRect().bottom, 0);

    // Find bar is displayed
    this.findBar.display();
    assert.isTrue(this.findBarDiv.classList.contains('enabled'));

    this.findBar.close();
    assert.isFalse(this.findBarDiv.classList.contains('enabled'));
  });

  /**
   * Testing find bar opens when shift+ctrl+F key is pressed
   * and closes when ESC key is pressed
   */
  it('open-findbar-on-keys-pressed', function() {
    // Testing findbar is displayed after pressing shift+ctrl+F
    // and input element is focused
    const doc = this.terminal.getDocument();
    doc.body.dispatchEvent(new KeyboardEvent('keydown', {
      keyCode : 70,   // keyCode for key F
      ctrlKey : true,
      shiftKey : true,
      bubbles : true,
    }));

    assert.isTrue(this.findBarDiv.classList.contains('enabled'));
    assert.equal(doc.activeElement, this.inputElement);

    // Testing findbar is disabled after pressing ESC focussed
    // on input element and xscreen is focused
    this.inputElement.dispatchEvent(new KeyboardEvent('keydown', {
      keyCode : 27,   // keyCode for key ESC
      bubbles : true,
    }));
    assert.isFalse(this.findBarDiv.classList.contains('enabled'));
    assert.equal(doc.activeElement, doc.querySelector('x-screen'));
  });

  /**
   * Testing find bar close button
   */
  it('close-findbar-on-close-button-clicked', function() {
    const doc = this.terminal.getDocument();
    this.findBar.display();
    this.closeButton.dispatchEvent(new Event('click', {
      bubbles : true,
    }));
    assert.isFalse(this.findBarDiv.classList.contains('enabled'));
    assert.equal(doc.activeElement, doc.querySelector('x-screen'));
  });

  /**
   * Testing with fake input in find bar
   */
  it('handles-findbar-input', function() {
    const doc = this.terminal.getDocument();
    this.findBar.display();

    setInputElementValue('Hello World', this.inputElement);

    assert.equal(this.inputElement.value, 'Hello World');
    assert.equal(doc.activeElement, this.inputElement);
  });
});

