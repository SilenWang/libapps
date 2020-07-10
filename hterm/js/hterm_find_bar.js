// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Find bar handling.
 */

/**
 * Manage the find bar.
 *
 * @param {!hterm.Terminal} terminal
 * @constructor
 */
hterm.FindBar = function(terminal) {
  /**
   * @private {!hterm.Terminal}
   * @const
   */
  this.terminal_ = terminal;

  /**
   * @private {!hterm.ScrollPort}
   * @const
   */
  this.scrollPort_ = terminal.getScrollPort();

  /** @private {?Element} */
  this.findBar_ = null;

  /** @private {?Element} */
  this.input_ = null;

  /** @private {?Element} */
  this.upArrow_ = null;

  /** @private {?Element} */
  this.downArrow_ = null;

  /** @private {?Element} */
  this.closeButton_ = null;

  /** @type {boolean} */
  this.underTest = false;

  /**
   * The Map that stores all the results of find bar.
   * Stores current search results mapping row number to result.
   *
   * @private {!Map<number, !hterm.FindBar.RowResult>}
   * @const
   */
  this.results_ = new Map();

  /**
   * Timeouts of findbar that need to be clear.
   *
   * @private {!Object}
   * @const
   */
  this.timeouts_ = {};

  /** @private {string} */
  this.inputText_ = '';

  /**
   * Findbar is visible or not.
   *
   * @private {boolean}
   */
  this.isVisible_ = false;
};

/** @typedef {{rowResult: !Array<!hterm.FindBar.Result>}} */
hterm.FindBar.RowResult;

/** @typedef {{index: number}} */
hterm.FindBar.Result;

/**
 * Add find bar to the terminal.
 *
 * @param {!Document} document
 */
hterm.FindBar.prototype.decorate = function(document) {
  this.findBar_ = document.createElement('div');
  this.findBar_.id = 'hterm:find-bar';
  this.findBar_.setAttribute('aria-hidden', 'true');
  this.findBar_.innerHTML = lib.resource.getData('hterm/html/find_bar');

  this.input_ = this.findBar_.querySelector('input');
  this.upArrow_ = this.findBar_.querySelector('#hterm\\:find-bar-up');
  this.downArrow_ = this.findBar_.querySelector('#hterm\\:find-bar-down');
  this.closeButton_ = this.findBar_.querySelector('#hterm\\:find-bar-close');

  // Add aria-label and svg icons.
  this.upArrow_.innerHTML = lib.resource
      .getData('hterm/images/keyboard_arrow_up');
  this.downArrow_.innerHTML = lib.resource
      .getData('hterm/images/keyboard_arrow_down');
  this.closeButton_.innerHTML = lib.resource.getData('hterm/images/close');

  this.upArrow_.setAttribute('aria-label', hterm.msg('BUTTON_PREVIOUS'));
  this.downArrow_.setAttribute('aria-label', hterm.msg('BUTTON_NEXT'));
  this.input_.setAttribute('aria-label', hterm.msg('BUTTON_FIND'));
  this.closeButton_.setAttribute('aria-label', hterm.msg('BUTTON_CLOSE'));

  // Add event listeners to the elements.
  const el = (e) => /** @type {!EventListener} */ (e.bind(this));
  this.input_.addEventListener('input', el(this.onInput_));
  this.input_.addEventListener('keydown', el(this.onKeyDown_));
  this.input_.addEventListener('keypress', el(this.onKeyPressed_));
  this.input_.addEventListener('textInput', el(this.onInputText_));
  this.closeButton_.addEventListener('click', el(this.close));

  document.body.appendChild(this.findBar_);
};

/**
 * Display find bar.
 */
hterm.FindBar.prototype.display = function() {
  if (!this.underTest) {
    // TODO(crbug.com/209178): To be implemented.
    return;
  }
  this.findBar_.classList.add('enabled');
  this.findBar_.removeAttribute('aria-hidden');
  this.input_.focus();
  this.isVisible_ = true;

  // Dispatch event for stored text in findbar.
  this.input_.dispatchEvent(new Event('input'));
};

/**
 * Close find bar.
 */
hterm.FindBar.prototype.close = function() {
  this.findBar_.classList.remove('enabled');
  this.findBar_.setAttribute('aria-hidden', 'true');
  this.terminal_.focus();

  this.isVisible_ = false;
};

/**
 * Enable batch-wise searching when search text changes.
 */
hterm.FindBar.prototype.syncResults_ = function() {
  // Clear all the results.
  this.results_.clear();

  // No input text means no results.
  if (this.inputText_ == '') {
    return;
  }

  const topRowIndex = this.scrollPort_.getTopRowIndex();
  const rowCount = this.terminal_.getRowCount();

  const batchSize = 50;

  // Search visible screen first and then remaining portions.
  const slots = [[topRowIndex, rowCount, 1], [topRowIndex - 1, -1, -1]];
  let slotNumber = 0;
  let [row, end, add] = slots[slotNumber];

  // Runs a batch and schedule the next run asynchronously.
  const runNextBatch = () => {
    if (this.timeouts_.results || !this.isVisible_) {
      return;
    }
    for (let i = 0; i < batchSize && row != end; i++) {
      this.updateRowResult_(row);
      row = row + add;
    }
    if (row == end) {
      slotNumber++;
      if (slotNumber == slots.length) {
        return;
      }
      [row, end, add] = slots[slotNumber];
    }
    setTimeout(runNextBatch);
  };
  runNextBatch();
};

/**
 * Find the results for a particular row and set them in result map.
 *
 * @param {number} row
 */
hterm.FindBar.prototype.findRowResult_ = function(row) {
  // No input text means no results.
  if (this.inputText_ == '') {
    this.results_.delete(row);
    return;
  }

  const rowText = this.terminal_.getRowText(row).toLowerCase();
  const searchText = this.inputText_;
  const rowResult = [];
  let index;
  let startIndex = 0;

  // Find and create highlight for matching texts.
  while ((index = rowText.indexOf(searchText, startIndex)) != -1) {
    rowResult.push({index});
    startIndex = index + searchText.length;
  }

  if (rowResult.length) {
    this.results_.set(row, {rowResult});
  }
};

/**
 * @param {!Event} event The event triggered on input in find bar.
 */
hterm.FindBar.prototype.onInput_ = function(event) {
  this.inputText_ = event.target.value.toLowerCase();

  // If a timeouts is already pending, reset the clock due to the new input.
  clearTimeout(this.timeouts_.results);

  this.timeouts_.results = setTimeout(() => {
    delete this.timeouts_.results;
    this.syncResults_();
  }, 200);
};

/**
 * @param {!Event} event The event triggered on key press in find bar.
 */
hterm.FindBar.prototype.onKeyPressed_ = function(event) {
  event.stopPropagation();
};

/**
 * @param {!Event} event The event triggered on text input in find bar.
 */
hterm.FindBar.prototype.onInputText_ = function(event) {
  event.stopPropagation();
};

/**
 * @param {!Event} event The event triggered on keydown in find bar.
 */
hterm.FindBar.prototype.onKeyDown_ = function(event) {
  if (event.key == 'Escape') {
    this.close();
  }
  // TODO(crbug.com/209178): To be implemented.
  event.stopPropagation();
};

/**
 * Event triggered during text input in terminal.
 */
hterm.FindBar.prototype.onTerminalTextInput = function() {
  if (!this.isVisible_) {
    return;
  }

  // Delete the result of row updated, find and redraw new results on terminal.
  const cursorRow = this.terminal_.getCursorRow()
      + this.scrollPort_.getTopRowIndex();

  // Update result map.
  this.updateRowResult_(cursorRow);
};

/**
 * Update row result.
 *
 * @param {number} row
 */
hterm.FindBar.prototype.updateRowResult_ = function(row) {
  this.findRowResult_(row);
};

/**
 * Set the background color to highlight find results.
 *
 * @param {string=} color The color to set.  If not defined, we reset to the
 *     saved user preference.
 */
hterm.FindBar.prototype.setFindResultColor = function(color) {
  if (color === undefined) {
    color = this.terminal_.getPrefs().getString('find-result-color');
  }

  this.terminal_.setCssVar('find-result-color', color);
};
