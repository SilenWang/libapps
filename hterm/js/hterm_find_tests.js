// Copyright 2018 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview hterm.FindBar unit tests.
 */

describe('hterm_find_tests.js', () => {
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

    this.terminal = new hterm.Terminal();
    this.terminal.decorate(div);
    this.terminal.installKeyboard();

    // Removing findbar element and css
    // to insert fresh one before each unit test
    this.terminal.getDocument().getElementById('hterm:find-bar').remove();
    this.terminal.getDocument().getElementById('hterm:findbar-css').remove();
  });

  /**
   * Remove the terminal we added earlier.
   */
  after(function() {
    window.document.body.removeChild(this.div);
  });

  /**
   * Ensure fresh Find Bar is used for every test case
   */
  beforeEach(function() {
    const doc = this.terminal.getDocument();

    this.findBar = this.terminal.scrollPort_.findBar = new hterm.FindBar();
    this.findBar.setFindBar(doc);

    // Storing HTML elements
    this.findBarDiv = doc.getElementById('hterm:find-bar');
    this.inputElement = this.findBarDiv.querySelector('input');
    this.closeButton = this.findBarDiv.querySelector(`div[aria-label
                                                          ="close find bar"]`);
  });

  /**
   * Removing findbar element and css
   * to insert fresh one before each unit test
   */
  afterEach(function() {
    this.terminal.getDocument().getElementById('hterm:find-bar').remove();
    this.terminal.getDocument().getElementById('hterm:findbar-css').remove();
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
    this.findBar.displayFindBar();
    assert.isAtLeast(this.findBarDiv.getBoundingClientRect().top, 0);

    this.findBar.closeFindBar();
    // Wait 0.3s to transition to finish
    setTimeout(() => {
      assert.isAtMost(this.findBarDiv.getBoundingClientRect().bottom, 0);
    }, 300);
  });

  /**
   * Testing find bar opens when shift+ctrl+F key is pressed
   * and closes when ESC key is pressed
   */
  it('open-findbar-on-keys-pressed', function() {
    // Testing if findbar not null and is displayed after pressing
    // shift+ctrl+F and input element is focused
    const doc = this.terminal.getDocument();
    doc.body.dispatchEvent(new KeyboardEvent('keydown', {
      keyCode : 70,   // keyCode for key F
      ctrlKey : true,
      shiftKey : true,
      bubbles : true,
    }));

    assert(this.findBarDiv);
    assert.equal(this.findBarDiv.className, 'enabled');
    assert.equal(doc.activeElement, this.inputElement);

    // Testing findbar is disabled after pressing ESC focussed
    // on input element and xscreen is focused
    this.inputElement.dispatchEvent(new KeyboardEvent('keydown', {
      keyCode : 27,   // keyCode for key ESC
      bubbles : true,
    }));
    assert.equal(this.findBarDiv.className, 'disabled');
    assert.equal(doc.activeElement, doc.querySelector('x-screen'));
  });

  /**
   * Testing find bar close button
   */
  it('close-findbar-on-close-button-clicked', function() {
    const doc = this.terminal.getDocument();
    this.findBar.displayFindBar();
    this.closeButton.dispatchEvent(new Event('click', {
      bubbles : true,
    }));
    assert.equal(this.findBarDiv.className, 'disabled');
    assert.equal(doc.activeElement, doc.querySelector('x-screen'));
  });

  /**
   * Testing with fake input in find bar
   */
  it('handles-findbar-input', function() {
    const doc = this.terminal.getDocument();
    this.findBar.displayFindBar();

    setInputElementValue('Hello World', this.inputElement);

    assert.equal(this.inputElement.value, 'Hello World');
    assert.equal(doc.activeElement, this.inputElement);
  });
});

