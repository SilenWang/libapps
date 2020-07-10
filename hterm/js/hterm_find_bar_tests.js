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
beforeEach(function(done) {
  const document = window.document;

  const div = this.div = document.createElement('div');
  div.style.position = 'absolute';
  div.style.height = '100%';
  div.style.width = '100%';

  document.body.appendChild(div);

  this.terminal = new hterm.Terminal();
  this.terminal.decorate(div);
  this.terminal.onTerminalReady = () => {
    this.terminal.installKeyboard();
    this.findBar = this.terminal.findBar;
    this.document = this.terminal.getDocument();

    // Store HTML elements.
    /** @suppress {visibility} */
    this.findBarDiv = this.findBar.findBar_;
    /** @suppress {visibility} */
    this.inputElement = this.findBar.input_;
    /** @suppress {visibility} */
    this.closeButton = this.findBar.closeButton_;

    // Add check to indicate test state.
    this.findBar.underTest = true;
    done();
  };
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

const classes = (ele) => Array.from(ele.classList.values());

/**
 * Test if find bar is not visible when disabled and vice-versa.
 */
it('findbar-visible', function() {
  // Find bar should be non-null, closed by default and not visible.
  assert(this.findBarDiv);
  assert.isFalse(this.findBarDiv.classList.contains('enabled'));
  assert.isAtMost(this.findBarDiv.getBoundingClientRect().bottom, 0);

  this.findBar.display();
  assert.include(classes(this.findBarDiv), 'enabled');

  this.findBar.close();
  assert.notInclude(classes(this.findBarDiv), 'enabled');
});

/**
 * Test if find bar opens when Ctrl+Shift+F key is pressed
 * and closes when ESC key is pressed.
 */
it('open-findbar-on-keys-pressed', function() {
  this.document.body.dispatchEvent(new KeyboardEvent('keydown', {
    keyCode: 70,   // keyCode for key F.
    ctrlKey: true,
    shiftKey: true,
    bubbles: true,
  }));

  assert.include(classes(this.findBarDiv), 'enabled');
  assert.equal(this.document.activeElement, this.inputElement);

  this.inputElement.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
  }));
  assert.notInclude(classes(this.findBarDiv), 'enabled');
});

/**
 * Test find bar close button.
 */
it('close-findbar-on-close-button-clicked', function() {
  this.findBar.display();
  this.closeButton.dispatchEvent(new Event('click', {
    bubbles: true,
  }));
  assert.notInclude(classes(this.findBarDiv), 'enabled');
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

/**
 * Test searching process with fake input and fake text on terminal
 * assuming no overflow.
 */
it('handles-findbar-search-without-overflow', function(done) {
  let sampleText = `James, while John had had "had", had had "had had";` +
    `"had had" had had a better effect on the teacher.`;
  let searchText = 'HAd';

  // Width is choosen to avoid wrapping of matches for sampleText above.
  const width = 15;
  const height = 2;
  this.terminal.setWidth(width);
  this.terminal.setHeight(height);
  this.terminal.io.print(sampleText);

  this.findBar.display();
  setInputElementValue(searchText, this.inputElement);

  // Map row number to result.
  const matches = new Map();
  let index;
  let startIndex = 0;
  sampleText = sampleText.toLowerCase();
  searchText = searchText.toLowerCase();

  while ((index = sampleText.indexOf(searchText, startIndex)) != -1) {
    const row = Math.floor(index / width);
    if (matches.has(row)) {
      matches.get(row).push(index % width);
    } else {
      matches.set(row, [index % width]);
    }
    startIndex = index + searchText.length;
  }

  const batchSize = 50;
  const batchCount = Math.ceil(this.terminal.getRowCount() / batchSize) + 1;
  let batch = 1;
  const runNextBatch = () => {
    // Searching is finished.
    if (batch == batchCount) {
      matches.forEach((rowMatch, row) => {
        const rowResult = this.findBar.results_.get(row)
            .rowResult.map((result) => result.index);
        assert.deepEqual(rowResult, rowMatch);
      });
      done();
      return;
    }
    batch++;
    setTimeout(runNextBatch);
  };

  setTimeout(() => {
    runNextBatch();
  }, 200);
});

});
