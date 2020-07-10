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
  this.findBar.close();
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
 * Test findInRow function with fake input and fake text on terminal
 * assuming no overflow.
 */
it('handles-findbar-row-search-without-overflow', function() {
  const sampleText = `Findbar Findbar Findbar`;
  const searchText = 'fInDbAr';

  // Contains the matching index for searchText and sampleText above.
  const matches = [0, 8, 16];

  // Width is choosen to avoid wrapping of matches for sampleText above.
  const width = 23;
  this.terminal.setWidth(width);

  // Test for 1st row.
  this.terminal.io.println(sampleText);

  this.findBar.display();
  setInputElementValue(searchText, this.inputElement);

  this.findBar.findInRow_(0);
  const rowResult = this.findBar.results_.get(0);
  assert.deepEqual(rowResult, matches);
});

/**
 * Test closing of findbar in middle of searching process.
 */
it('handles-closing-findbar-during-searching', function(done) {
  const sampleText = `Findbar Findbar Findbar`;
  const searchText = 'fInDbAr';

  // Width is choosen to avoid wrapping of matches for sampleText above.
  const width = 23;
  this.terminal.setWidth(width);

  for (let i = 0; i < 10; i++) {
    this.terminal.io.println(sampleText);
  }

  this.findBar.display();
  this.findBar.batchSize_ = 2;
  setInputElementValue(searchText, this.inputElement);

  // Close findbar after 3rd batch run.
  const runCloseAfterBatch = 3;
  this.findBar.addBatchCallback(runCloseAfterBatch, () => {
    this.findBar.close();
  });

  let batchNum = 1;
  const runNextBatch = () => {
    // Searching should finish.
    if (batchNum == runCloseAfterBatch) {
      // No pending search.
      assert.isNull(this.findBar.pendingFind_);
      // Results are cleared.
      assert.isEmpty(this.findBar.results_);
      done();
      return;
    }
    setTimeout(runNextBatch);
    batchNum++;
  };

  // Set runNextBatch just after the first search batch.
  this.findBar.addBatchCallback(1, runNextBatch);
});

/**
 * Test changing of searchText in middle of searching process.
 */
it('handles-changing-of-searchtext-during-searching', function(done) {
  const sampleText = `Findbar Findbar Findbar`;
  const searchText = 'fInDbAr';
  const changedSearchText = 'bAr';

  // Contains the matching index for searchText and sampleText above.
  let matches = [0, 8, 16];
  const changedMatches = [4, 12, 20];

  // Width is choosen to avoid wrapping of matches for sampleText above.
  const width = 23;
  this.terminal.setWidth(width);

  for (let i = 0; i < 10; i++) {
    this.terminal.io.println(sampleText);
  }

  this.findBar.display();
  this.findBar.batchSize_ = 2;
  setInputElementValue(searchText, this.inputElement);

  const changeSearchTextAfterBatch = 3;

  // First 3 batches should run for intial searchText.
  let batchNum = 1;
  let batchCount = 3;
  let isSearchTextChanged = false;

  const runNextBatch = () => {
    // Search Text has changed or searching is finished.
    if (batchNum == batchCount) {
      const totalRows = (batchCount) * this.findBar.batchSize_;
      assert.equal(this.findBar.results_.size, totalRows);
      for (let row = 0; row < totalRows; row++) {
        assert.deepEqual(this.findBar.results_.get(row), matches);
      }
      if (isSearchTextChanged) {
        done();
      }
      return;
    }
    setTimeout(runNextBatch);
    batchNum++;
  };

  // Restart searching with new parameters. All 5 batches should run.
  const restartSearch = () => {
    isSearchTextChanged = true;
    matches = changedMatches;
    batchNum = 1;
    batchCount = 5;
    runNextBatch();
  };

  // Change searchText after 3rd batch run.
  const changeSearchText = () => {
    setInputElementValue(changedSearchText, this.inputElement);
    delete this.findBar.batchCallbacks_[3];
    this.findBar.addBatchCallback(1, restartSearch);
  };
  this.findBar.addBatchCallback(changeSearchTextAfterBatch, changeSearchText);

  // Set runNextBatch just after the first search batch.
  this.findBar.addBatchCallback(1, runNextBatch);
});

/**
 * Test searching process with fake input and fake text on terminal
 * assuming no overflow.
 */
it('handles-findbar-search-without-overflow', function(done) {
  const sampleText = `Findbar Findbar Findbar`;
  const searchText = 'fInDbAr';

  // Contains the matching index for searchText and sampleText above.
  const matches = [0, 8, 16];

  // Width is choosen to avoid wrapping of matches for sampleText above.
  const width = 23;
  this.terminal.setWidth(width);

  for (let i = 0; i < 10; i++) {
    this.terminal.io.println(sampleText);
  }

  this.findBar.display();
  this.findBar.batchSize_ = 2;
  const batchCount = 5;

  setInputElementValue(searchText, this.inputElement);
  let batchNum = 1;

  const runNextBatch = () => {
    // Searching is finished.
    if (batchNum == batchCount) {
      for (let row = 0; row < 10; row++) {
        const rowResult = this.findBar.results_.get(row);
        assert.deepEqual(rowResult, matches);
      }
      done();
      return;
    }
    setTimeout(runNextBatch);
    batchNum++;
  };

  // Set runNextBatch just after the first search batch.
  this.findBar.addBatchCallback(1, runNextBatch);
});

});
