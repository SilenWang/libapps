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

  /** @private {?Element} */
  this.counter_ = null;

  /** @type {boolean} */
  this.underTest = false;

  /**
   * The Map that stores all the results of find bar.
   * The key of map will act like row number and value contains
   * the corresponding find-row ,an array of results whose starting index
   * lies within the row and a wrapper belonging to result of previous row
   * in case of line overflow.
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
   * Keep track of visible rows.
   *
   * @private {!Array<!Element>}
   */
  this.visibleRows_ = [];

  /** @private {boolean} */
  this.upArrowEnabled_ = false;

  /** @private {boolean} */
  this.downArrowEnabled_ = false;

  /**
   * Keep track of position of selected result.
   *
   * @private {number}
   */
  this.selectedResult_ = 0;

  /**
   * Keep track of row of selected result.
   *
   * @private {number}
   */
  this.selectedRow_ = 0;

  /**
   * Keep track of ending row of selected result in case of line overflow.
   *
   * @private {number}
   */
  this.selectedEndRow_ = 0;

  /**
   * Keep track of index of selected result.
   *
   * @private {number}
   */
  this.selectedIndex_ = 0;

  /**
   * Keep track of changes in position of selected result.
   *
   * @private {number}
   */
  this.changeSelectedResult_ = 0;

  /** @private {number} */
  this.resultCount_ = 0;

  /** @private {boolean} */
  this.gotFirstResult_ = false;

  /** @private {!Array<?Element>} */
  this.wrapperSelected_ = [];
};

/** @typedef {{findRow: !Element,
    rowResult: !Array<!hterm.FindBar.Result>,
    overflowWrapper : ?Element}} */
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
  this.closeButton_ = this.findBar_.querySelector('#hterm\\:find-bar-close');
  this.counter_ = this.findBar_.querySelector('#hterm\\:find-bar-count');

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
  this.upArrow_.addEventListener('click', el(this.onPrevious_));
  this.downArrow_.addEventListener('click', el(this.onNext_));

  document.body.appendChild(this.findBar_);

  this.resultScreen_ = document.createElement('div');
  this.resultScreen_.id = 'hterm:find-result-screen';
  this.resultScreen_.innerHTML = lib.resource.getData('hterm/html/find_screen');

  this.terminal_.setCssVar('find-result-color',
      this.terminal_.getPrefs().getString('find-result-color'));
  this.terminal_.setCssVar('find-result-select-color',
      this.terminal_.getPrefs().getString('find-result-select-color'));
};

/**
 * Display find bar.
 */
hterm.FindBar.prototype.display = function() {
  if (!this.underTest) {
    // TODO(crbug.com/209178): To be implemented.
    return;
  }
  this.onScroll_ = this.onScroll_.bind(this);
  this.scrollPort_.subscribe('scroll', this.onScroll_);

  this.findBar_.classList.add('enabled');
  this.findBar_.removeAttribute('aria-hidden');
  this.input_.focus();
  this.isVisible_ = true;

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

  this.scrollPort_.unsubscribe('scroll', this.onScroll_);

  this.findBar_.classList.remove('enabled');
  this.findBar_.setAttribute('aria-hidden', 'true');
  this.terminal_.focus();

  this.isVisible_ = false;
};

/**
 * Find all the matching strings in terminal and insert
 * them into the result map.
 */
hterm.FindBar.prototype.syncResults_ = function() {
  // Clear all the results and reset the counter.
  this.results_.clear();
  this.resetCounter_();

  // No input text means no results. Just redraw find-bar on result screen.
  if (this.inputText_ == '') {
    this.redraw_();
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
      this.updateRowResult_(row, false, true);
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
 * Returns an array of rows which may require update
 * if the particular row is changed.
 *
 * @param {number} row
 * @return {!Array<number>}
 */
hterm.FindBar.prototype.findRowResult_ = function(row) {
  // No input text means no results.
  if (this.inputText_ == '') {
    const newRow = {
      findRow: this.terminal_.getDocument().createElement('find-row'),
      rowResult: [],
      overflowWrapper: null,
    };
    this.results_.set(row, newRow);
    return [];
  }

  const searchText = this.inputText_;
  const rowCount = this.terminal_.getRowCount();
  const rowsThatNeedUpdate = [];

  /**
   * Find the rows which may required to be updated
   * along with this particular row.
   */
  let prevText = '';
  let previousRow = row - 1;
  while (previousRow != -1 && prevText.length <= 2 * searchText.length
      && this.terminal_.getRowNode(previousRow).getAttribute('line-overflow')) {
      prevText = this.terminal_.getRowText(previousRow) + prevText;
      rowsThatNeedUpdate.push(previousRow);
      previousRow = previousRow - 1;
  }

  let nextText = '';
  let nextRow = row + 1;
  if (this.terminal_.getRowNode(row).getAttribute('line-overflow')) {
    while (nextRow != rowCount && nextText.length <= searchText.length
      && this.terminal_.getRowNode(nextRow).getAttribute('line-overflow')) {
      nextText = nextText + this.terminal_.getRowText(nextRow);
      rowsThatNeedUpdate.push(nextRow);
      nextRow = nextRow + 1;
    }
    if (nextRow != rowCount && nextText.length <= searchText.length) {
      nextText = nextText + this.terminal_.getRowText(nextRow);
      rowsThatNeedUpdate.push(nextRow);
      nextRow = nextRow + 1;
    }
  }

  /**
   * Combine all text and retain information about
   * starting and ending index of row to be searched.
   */
  let rowText = this.terminal_.getRowText(row).toLowerCase();
  let index;
  let startIndex = 0;
  const rowLength = rowText.length;
  const startRowIndex = prevText.length;
  const endRowIndex = startRowIndex + rowLength - 1;
  rowText = prevText + rowText + nextText;

  index = rowText.indexOf(searchText, startIndex);

  // Search has to be started from index just before startRowIndex.
  while (index + searchText.length < startRowIndex && index != -1) {
    startIndex = index + searchText.length;
    index = rowText.indexOf(searchText, startIndex);
  }

  const rowResult = [];
  const findRow = this.terminal_.getDocument().createElement('find-row');
  let overflowWrapper = null;
  // Find matching text.
  while (index <= endRowIndex && index != -1) {
    let left = index - startRowIndex;
    let width = searchText.length;
    let overflow = false;

    // Handle overflow of wrapper.
    if (index < startRowIndex) {
      left = 0;
      width = searchText.length - (startRowIndex - index);
    }
    width = Math.min(width, rowLength - left);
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
    } else {
      overflowWrapper = wrapper;
    }
    findRow.append(wrapper);
    startIndex = index + searchText.length;
    index = rowText.indexOf(searchText, startIndex);
  }

  this.results_.set(row, {findRow, rowResult, overflowWrapper});
  return rowsThatNeedUpdate;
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
  if (event.ctrlKey && event.key == 'f') {
    event.preventDefault();
  }
  if (event.key == 'Enter') {
    this.onNext_();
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
  this.updateRowResult_(cursorRow, true, true);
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
 * Redraws the results of findbar on visible find result screen.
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
 * Update row result. Redraw the results of the row if within visible
 * find result screen. Also position of selected result is updated.
 *
 * @param {number} row
 * @param {boolean=} updateRequiredRows
 * Update rows that may change if this particular row changes.
 * @param {boolean=} updateCounter Update Counter.
 */
hterm.FindBar.prototype.updateRowResult_ =
    function(row, updateRequiredRows, updateCounter) {
  const prevRowResult = this.results_.get(row);
  const rowsThatNeedUpdate = this.findRowResult_(row);
  const updatedRowResult = this.results_.get(row);

  const topRowIndex = this.scrollPort_.getTopRowIndex();
  const bottomRowIndex = this.scrollPort_.getBottomRowIndex(topRowIndex);
  const findRow = this.fetchRowNode_(row);

  // Draws row only if within visible screen.
  if (row >= topRowIndex && row <= bottomRowIndex) {
    this.visibleRows_[row - topRowIndex].replaceWith(findRow);
    this.visibleRows_[row - topRowIndex] = findRow;
  }

  // Update the total count of result.
  if (prevRowResult) {
    this.resultCount_ -= prevRowResult.rowResult.length;
  }
  this.resultCount_ += updatedRowResult.rowResult.length;

  // Update on first result.
  if (!this.gotFirstResult_ && this.resultCount_) {
    this.startCounterAtRow_(row);
  }

  // Reset counter when all results are deleted.
  if (this.gotFirstResult_ && !this.resultCount_) {
    this.resetCounter_();
    return;
  }

  if (this.resultCount_) {
    // Update the position of selected result keeping the row and index same.
    if (this.selectedRow_ > row) {
      if (prevRowResult) {
        this.selectedResult_ -= prevRowResult.rowResult.length;
      }
      this.selectedResult_ += updatedRowResult.rowResult.length;
    }

    /**
     * Update row, index and position of selected result when
     * the row of selected result is modified.
     */
    if (this.selectedRow_ == row) {
      // Set same row if possible.
      if (updatedRowResult.rowResult.length) {
        const newIndex = Math.min(this.selectedIndex_,
            updatedRowResult.rowResult.length - 1);
        this.selectedResult_ -= (this.selectedIndex_ - newIndex);
        this.selectedIndex_ = newIndex;
      }
      else {
        /**
         * Choose direction to search for new rows. If no results are
         * present above choose down direction else choose up direction.
         */
        this.selectedResult_ -= (this.selectedIndex_ + 1);
        let add;
        if (this.selectedResult_ == 0) {
          this.selectedResult_ = 1;
          add = 1;
        }
        else {
          add = -1;
        }
        this.selectedRow_ += add;
        let selectedRow = this.results_.get(this.selectedRow_);
        while (!selectedRow.rowResult.length) {
          this.selectedRow_ += add;
          selectedRow = this.results_.get(this.selectedRow_);
        }
        if (add == -1) {
          this.selectedIndex_ = selectedRow.rowResult.length - 1;
        }
        else {
          this.selectedIndex_ = 0;
        }
      }
    }
  }

  if (updateRequiredRows) {
    rowsThatNeedUpdate.forEach((row) => {
      this.updateRowResult_(row, false, false);
    });
  }
  if (updateCounter) {
    this.syncCounter_();
  }
};

/**
 * Fetch find-row.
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

/**
 * Synchronize the counter.
 * The sync will happen asynchronously, soon after the call stack winds down.
 * Multiple calls will be coalesced into a single sync.
 */
hterm.FindBar.prototype.scheduleSyncCounter_ = function() {
  if (this.timeouts_.syncCounter) {
    return;
  }
  this.timeouts_.syncCounter = setTimeout(() => {
    this.syncCounter_();
    delete this.timeouts_.syncCounter;
  });
};

/**
 * Synchronize the counter for findbar and enable/disable the buttons.
 */
hterm.FindBar.prototype.syncCounter_ = function() {
  let row = this.results_.get(this.selectedRow_);
  let scrollRequired = false;

  // Some events want to change position of selected result.
  if (this.changeSelectedResult_) {
    // Make sure position of selected results stay within limits.
    let newSelectedResult = this.selectedResult_ + this.changeSelectedResult_;
    newSelectedResult = Math.min(Math.max(newSelectedResult, 1),
        this.resultCount_);

    this.changeSelectedResult_ = newSelectedResult - this.selectedResult_;
    this.selectedResult_ = newSelectedResult;

    // Move forward within the row if not possible go to next row.
    if (this.changeSelectedResult_ > 0) {
      while (row.rowResult.length <= this.selectedIndex_
            + this.changeSelectedResult_) {
        this.changeSelectedResult_ -=
            (row.rowResult.length - this.selectedIndex_);
        this.selectedRow_++;
        row = this.results_.get(this.selectedRow_);
        this.selectedIndex_ = 0;
      }
      this.selectedIndex_ += this.changeSelectedResult_;
      this.changeSelectedResult_ = 0;
    }
    // Move backward within the row if not possible go to previous row.
    if (this.changeSelectedResult_ < 0) {
      while (this.selectedIndex_ + this.changeSelectedResult_ < 0) {
        this.changeSelectedResult_ += (this.selectedIndex_ + 1);
        this.selectedRow_--;
        row = this.results_.get(this.selectedRow_);
        this.selectedIndex_ = row.rowResult.length - 1;
      }
      this.selectedIndex_ += this.changeSelectedResult_;
      this.changeSelectedResult_ = 0;
    }
    scrollRequired = true;
  }
  // Enable/disable buttons.
  if (this.selectedResult_ > 1 && !this.upArrowEnabled_) {
    this.upArrowEnabled_ = true;
    this.upArrow_.classList.add('enabled');
  }
  if (this.selectedResult_ <= 1 && this.upArrowEnabled_) {
    this.upArrowEnabled_ = false;
    this.upArrow_.classList.remove('enabled');
  }
  if (this.selectedResult_ != this.resultCount_ && !this.downArrowEnabled_) {
    this.downArrowEnabled_ = true;
    this.downArrow_.classList.add('enabled');
  }
  if (this.selectedResult_ == this.resultCount_ && this.downArrowEnabled_) {
    this.downArrowEnabled_ = false;
    this.downArrow_.classList.remove('enabled');
  }

  // Remove selected result.
  this.wrapperSelected_.forEach((wrapper) => {
    wrapper.classList.remove('selected');
  });
  this.wrapperSelected_ = [];

  this.selectedEndRow_ = this.selectedRow_;

  // Find new instance of result.
  if (this.resultCount_) {
    /**
     * If the selected instance is wrapped into multiple rows,
     * we move down the row to select corresponding wrappers.
     */
    if (row.rowResult[this.selectedIndex_].overflow) {
      this.selectedEndRow_++;
      let selectedResult = this.results_.get(this.selectedEndRow_);
      while (!selectedResult.overflowWrapper
          && !selectedResult.rowResult.length) {
        this.wrapperSelected_.push(selectedResult.overflowWrapper);
        this.selectedEndRow_++;
        selectedResult = this.results_.get(this.selectedEndRow_);
      }
      this.wrapperSelected_.push(selectedResult.overflowWrapper);
      this.wrapperSelected_.push(row.rowResult[this.selectedIndex_].wrapper);
    }
    else {
      this.wrapperSelected_.push(row.rowResult[this.selectedIndex_].wrapper);
    }
  }

  // Update the counter.
  this.counter_.textContent = `${this.selectedResult_} / ${this.resultCount_}`;

  // New instance of result is selected.
  this.wrapperSelected_.forEach((wrapper) => {
    wrapper.classList.add('selected');
  });

  if (scrollRequired) {
    this.scrollToResult_();
  }
};

/**
 * Next instance of result is selected if available.
 */
hterm.FindBar.prototype.onNext_ = function() {
  if (!this.downArrowEnabled_) {
    return;
  }
  this.changeSelectedResult_ += 1;
  this.scheduleSyncCounter_();
};

/**
 * Previous instance of result is selected if available.
 */
hterm.FindBar.prototype.onPrevious_ = function() {
  if (!this.upArrowEnabled_) {
    return;
  }
  this.changeSelectedResult_ -= 1;
  this.scheduleSyncCounter_();
};

/**
 * Resets the counter.
 */
hterm.FindBar.prototype.resetCounter_ = function() {
  this.selectedRow_ = 0;
  this.selectedEndRow_ = 0;
  this.selectedIndex_ = 0;
  this.selectedResult_ = 0;
  this.resultCount_ = 0;
  this.gotFirstResult_ = false;

  this.counter_.textContent = `0 / 0`;

  // Remove selected result.
  this.wrapperSelected_.forEach((wrapper) => {
    wrapper.classList.remove('selected');
  });
  this.wrapperSelected_ = [];
};

/**
 * Starts the counter at particular row.
 *
 * @param {number} row
 */
hterm.FindBar.prototype.startCounterAtRow_ = function(row) {
  this.gotFirstResult_ = true;
  this.selectedRow_ = row;
  this.selectedIndex_ = 0;
  this.selectedResult_ = 1;

  // Scroll to first instance of result.
  this.scrollToResult_();
};

/**
 * Scroll the terminal up/down depending upon the row of selected result.
 */
hterm.FindBar.prototype.scrollToResult_ = function() {
  const topRowIndex = this.scrollPort_.getTopRowIndex();
  const bottomRowIndex = this.scrollPort_.getBottomRowIndex(topRowIndex);

  if (this.selectedEndRow_ > bottomRowIndex) {
    this.scrollPort_.scrollRowToBottom(this.selectedEndRow_ + 1);
  }
  if (this.selectedRow_ < topRowIndex) {
    this.scrollPort_.scrollRowToTop(Math.max(this.selectedRow_ - 5, 0));
  }
};
