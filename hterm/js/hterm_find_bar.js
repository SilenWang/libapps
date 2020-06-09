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
   * The key of map will act like row number.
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

  /** @private {?Element} */
  this.resultScreen_ = null;

  /**
   * Findbar is visible or not.
   *
   * @private {boolean}
   */
  this.isVisible_ = false;

  /**
   * Keep track of subscribers.
   *
   * @private {!Object}
   * @const
   */
  this.subscribers_ = {};

  /**
   * Keep track of visible rows.
   *
   * @private {!Array<!Element>}
   */
  this.visibleRows_ = [];
};

/** @typedef {{findRow: !Element,
    rowResult: !Array<!hterm.FindBar.Result>,
    overflowStart: number, overflowEnd: number}} */
hterm.FindBar.RowResult;

/** @typedef {{index: number, wrapper: !Element, overflow: boolean}} */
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

  this.setupFindScreen_();
};

/**
 * Initialize a new find result screen.
 */
hterm.FindBar.prototype.setupFindScreen_ = function() {
  const document = this.terminal_.getDocument();

  // Create Result screen and append find-rows.
  this.resultScreen_ = document.createElement('div');
  this.resultScreen_.id = 'hterm:find-result-Screen';
  this.resultScreen_.style.cssText = `
      height: 100%;
      left: var(--hterm-screen-padding-size);
      position: absolute;
      pointer-events: none;
      top: var(--hterm-screen-padding-size);
      width: 100%;`;

  const rowStyle = document.createElement('style');
  rowStyle.textContent = (
      'find-row {' +
      '  display: block;' +
      '  height: var(--hterm-charsize-height);' +
      '  line-height: var(--hterm-charsize-height);' +
      '}' +
      'find-row > .wrapper {' +
      '   background-color: var(--hterm-find-result-color);' +
      '   height: var(--hterm-charsize-height);' +
      '   position: absolute;' +
      '}');
  this.resultScreen_.appendChild(rowStyle);

  const visibleRowCount = this.scrollPort_.visibleRowCount;
  for (let row = 0; row < visibleRowCount; row++) {
    const newRow = document.createElement('find-row');
    this.resultScreen_.appendChild(newRow);
    this.visibleRows_.push(newRow);
  }

  this.terminal_.setCssVar('find-result-color',
      this.terminal_.getPrefs().getString('find-result-color'));
};

/**
 * Display find bar.
 */
hterm.FindBar.prototype.display = function() {
  if (!this.underTest) {
    // TODO(crbug.com/209178): To be implemented.
    return;
  }
  this.subscribers_.scroll = this.onScroll_.bind(this);
  this.scrollPort_.subscribe('scroll', this.subscribers_.scroll);

  this.findBar_.classList.add('enabled');
  this.findBar_.removeAttribute('aria-hidden');
  this.input_.focus();
  this.isVisible_ = true;

  // Redraw on visible result screen and append it to terminal.
  this.redraw_();
  this.terminal_.getDocument().body.appendChild(this.resultScreen_);

  // Dispatch event for stored text in findbar.
  this.input_.dispatchEvent(new Event('input'));
};

/**
 * Close find bar.
 */
hterm.FindBar.prototype.close = function() {
  // Clear all results of findbar.
  this.resultScreen_.remove();

  this.scrollPort_.unsubscribe('scroll', this.subscribers_.scroll);

  this.findBar_.classList.remove('enabled');
  this.findBar_.setAttribute('aria-hidden', 'true');
  this.terminal_.focus();

  this.isVisible_ = false;
};

/**
 * Find all the matching strings in terminal and insert
 * them into the results map.
 */
hterm.FindBar.prototype.syncResults_ = function() {
  // Clear result screen to find.
  this.results_.clear();

  // No input text means no results. Just redraw results on result screen.
  if (this.inputText_ == '') {
    this.redraw_();
    return;
  }

  const searchText = this.inputText_;
  const topRowIndex = this.scrollPort_.getTopRowIndex();
  const rowCount = this.terminal_.getRowCount();

  const batchSize = 50;
  let currentBatch = 0;

  // Search visible screen first and then remaining portions.
  const slots = [[topRowIndex, rowCount, 1], [topRowIndex - 1, -1, -1]];
  let slotNumber = 0;
  let [row, end, add] = slots[slotNumber];

  // Runs a phase and schedule the next run asynchronously.
  const runNextPhase = () => {
    if (searchText != this.inputText_ || !this.isVisible_) {
      return;
    }
    while (currentBatch < batchSize && row != end) {
      this.changeRowResult_(row);
      currentBatch++;
      row = row + add;
    }
    if (row == end) {
      slotNumber++;
      if (slotNumber == slots.length) {
        return;
      }
      [row, end, add] = slots[slotNumber];
    }
    currentBatch = 0;
    setTimeout(runNextPhase);
  };
  runNextPhase();
};

/**
 * Find the results for a particular row and append them to find-row.
 *
 * @param {number} row
 * @return {!hterm.FindBar.RowResult}
 */
hterm.FindBar.prototype.findRowResult_ = function(row) {
  const searchText = this.inputText_;
  const rowCount = this.terminal_.getRowCount();

  // No input text means no results.
  if (searchText == '') {
    const rowResult = [];
    const findRow = this.terminal_.getDocument().createElement('find-row');
    const overflowStart = row;
    const overflowEnd = row;
    return {findRow, rowResult, overflowStart, overflowEnd};
  }

  /**
   * Find the rows above which are overflowed. Iterate backward to find
   * rows which sums up to twice of search text length.
   */
  let prevText = '';
  let previousRow = row - 1;
  while (previousRow != -1 && prevText.length <= 2 * searchText.length
      && this.terminal_.getRowNode(previousRow).getAttribute('line-overflow')) {
      prevText = this.terminal_.getRowText(previousRow) + prevText;
      previousRow = previousRow - 1;
  }

  /**
   * Find the rows below which are dependent. Iterate forward to find
   * rows which sums up to search text length and will affect the current row.
   * Also consider an extra row.
   */
  let nextText = '';
  let nextRow = row + 1;
  if (this.terminal_.getRowNode(row).getAttribute('line-overflow')) {
    while (nextRow != rowCount && nextText.length <= searchText.length
      && this.terminal_.getRowNode(nextRow).getAttribute('line-overflow')) {
      nextText = nextText + this.terminal_.getRowText(nextRow);
      nextRow = nextRow + 1;
    }
    if (nextRow != rowCount && nextText.length <= searchText.length) {
      nextText = nextText + this.terminal_.getRowText(nextRow);
      nextRow = nextRow + 1;
    }
  }

  /**
   * Combine all text and retain information about
   * starting and ending index of row.
   */
  let rowText = this.terminal_.getRowText(row).toLowerCase();
  let index;
  let startIndex = 0;
  const rowLength = rowText.length;
  const startRowIndex = prevText.length;
  const endRowIndex = startRowIndex + rowLength - 1;
  rowText = prevText + rowText + nextText;

  index = rowText.indexOf(searchText, startIndex);

  // Find the index just before starting index where search has to be started.
  while (index + searchText.length < startRowIndex && index != -1) {
    startIndex = index + searchText.length;
    index = rowText.indexOf(searchText, startIndex);
  }

  const rowResult = [];
  const findRow = this.terminal_.getDocument().createElement('find-row');
  // Find matching text.
  while (index <= endRowIndex && index != -1) {
    let left = index - startRowIndex;
    let width = searchText.length;
    let overflow = false;
    // handle overflow of result.
    if (index < startRowIndex) {
      left = 0;
      width = searchText.length - (startRowIndex - index);
    }

    width = Math.min(width, rowLength - left);
    // If width not equal to search text then it is part of overflow.
    if (width != searchText.length) {
      overflow = true;
    }
    const wrapper = this.terminal_.getDocument().createElement('div');
    wrapper.classList.add('wrapper');
    wrapper.style.left = `calc(var(--hterm-charsize-width) * ${left})`;
    wrapper.style.width = `calc(var(--hterm-charsize-width) * ${width})`;

    // Push in row result only if starting index of match lies within the row.
    if (index >= startRowIndex) {
      rowResult.push({index, wrapper, overflow});
    }
    findRow.append(wrapper);
    startIndex = index + searchText.length;
    index = rowText.indexOf(searchText, startIndex);
  }

  const overflowStart = previousRow + 1;
  const overflowEnd = nextRow - 1;
  return {findRow, rowResult, overflowStart, overflowEnd};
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
  // Catches Ctrl+F key to prevent default chrome findbar.
  if (event.ctrlKey && event.key == 'f') {
    event.preventDefault();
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

  // Delete the result of row changed, find and redraw new results on terminal.
  const cursorRow = this.terminal_.getCursorRow()
      + this.scrollPort_.getTopRowIndex();

  // Update result map.
  this.changeRowResult_(cursorRow, true);
};

/**
 * Event triggered when screen is scrolled.
 */
hterm.FindBar.prototype.onScroll_ = function() {
  this.scheduleSyncRedrawResults_();
};

/**
 * Synchronize redrawing of search results present on the screen.
 *
 * The sync will happen asynchronously, soon after the call stack winds down.
 * Multiple calls will be coalesced into a single sync.
 */
hterm.FindBar.prototype.scheduleSyncRedrawResults_ = function() {
  if (this.timeouts_.redraw) {
    return;
  }
  this.timeouts_.redraw = setTimeout(() => {
    this.redraw_();
    delete this.timeouts_.redraw;
  });
};

/**
 * Redraws the results of findbar on visible screen of terminal.
 */
hterm.FindBar.prototype.redraw_ = function() {
  const topRowIndex = this.scrollPort_.getTopRowIndex();
  const bottomRowIndex = this.scrollPort_.getBottomRowIndex(topRowIndex);

  // Clear the visible screen.
  this.visibleRows_.forEach((row) => {
    row.remove();
  });
  this.visibleRows_ = [];

  for (let row = topRowIndex; row <= bottomRowIndex; row++) {
    const newRow = this.fetchRowNode_(row);
    this.resultScreen_.appendChild(newRow);
    this.visibleRows_.push(newRow);
  }
};

/**
 * Change/Add row result.
 * Redraw them on terminal if it is within visible screen.
 *
 * @param {number} row
 * @param {boolean=} changeOverflow Change dependent rows if line is overflow.
 */
hterm.FindBar.prototype.changeRowResult_ = function(row, changeOverflow) {
  this.results_.set(row, this.findRowResult_(row));
  // Change dependent rows.
  if (changeOverflow) {
    const rowResult = this.results_.get(row);
    for (let overflowRow = rowResult.overflowStart;
        overflowRow <= rowResult.overflowEnd; overflowRow++) {
      this.changeRowResult_(overflowRow);
    }
    return;
  }

  const topRowIndex = this.scrollPort_.getTopRowIndex();
  const bottomRowIndex = this.scrollPort_.getBottomRowIndex(topRowIndex);
  const findRow = this.fetchRowNode_(row);

  // Draws row only if within visible screen.
  if (row >= topRowIndex && row <= bottomRowIndex) {
    this.visibleRows_[row - topRowIndex].replaceWith(findRow);
    this.visibleRows_[row - topRowIndex] = findRow;
  }
};

/**
 * Fetch find-row if available in results map or return new find-row.
 *
 * @param {number} row
 * @return {!Element}
 */
hterm.FindBar.prototype.fetchRowNode_ = function(row) {
  if (this.results_.has(row)) {
    return this.results_.get(row).findRow;
  }
  return this.terminal_.getDocument().createElement('find-row');
};
