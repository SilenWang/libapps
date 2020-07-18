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
   * Stores current search results mapping row number to row results.
   * Also works as cache for find-rows.
   *
   * @private {!Object<number, !hterm.FindBar.RowResult>}
   */
  this.results_ = {};

  /**
   * Timeout ID of pending find batch to run.
   * Null indicates no search in progress.
   *
   * @private {?number}
   */
  this.pendingFind_ = null;

  /**
   * Timeout ID of pending redraw.
   * Null indicates no redraw is scheduled.
   *
   * @private {?number}
   */
  this.pendingRedraw_ = null;

  /**
   * Timeout ID of pending counter process.
   * Null indicates no counter in progress.
   *
   * @private {?number}
   */
  this.pendingCounter_ = null;

  /**
   * Lower case of find input field.
   *
   * @private {string}
   */
  this.searchText_ = '';

  /** @private {number} */
  this.batchRow_ = 0;

  /** @private {number} */
  this.batchNum_ = 0;

  /**
   * Callbacks to run after the specified batch. Used for testing.
   *
   * @private {!Object<number, function()>}
   * @const
   */
  this.batchCallbacksForTest_ = {};

  /** @type {number} */
  this.batchSize = 50;

  /**
   * Findbar is visible or not.
   *
   * @type {boolean}
   */
  this.isVisible = false;

  /**
   * Keep track of visible rows.
   *
   * @private {!Array<!Element>}
   */
  this.visibleRows_ = [];

  /**
   * Listens for scroll events and redraws results.
   *
   * @private {function()}
   * @const
   */
  this.onScroll_ = this.scheduleRedraw_.bind(this);

  /**
   * Keep track of row of selected result.
   *
   * @private {number}
   */
  this.selectedRow_ = 0;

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

  /** @private {?Element} */
  this.wrapperSelected_ = null;
};

/** @typedef {{findRow: ?Element, rowResult: !Array<!hterm.FindBar.Result>}} */
hterm.FindBar.RowResult;

/** @typedef {{index: number, wrapper: ?Element}} */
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
};

/**
 * Display find bar.
 */
hterm.FindBar.prototype.display = function() {
  if (!this.underTest) {
    // TODO(crbug.com/209178): To be implemented.
    return;
  }

  this.scrollPort_.subscribe('scroll', this.onScroll_);

  this.findBar_.classList.add('enabled');
  this.findBar_.removeAttribute('aria-hidden');
  this.input_.focus();

  this.terminal_.getDocument().body.appendChild(this.resultScreen_);
  this.isVisible = true;

  // Start searching for stored text in findbar.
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
  this.isVisible = false;

  this.stopSearch();
  this.results_ = {};
};

/**
 * Clears any pending find batch.
 */
hterm.FindBar.prototype.stopSearch = function() {
  if (this.pendingFind_ !== null) {
    clearTimeout(this.pendingFind_);
    this.pendingFind_ = null;
  }
  this.runBatchCallbackForTest_(0);
};

/**
 * Enable batch-wise searching when search text changes.
 */
hterm.FindBar.prototype.syncResults_ = function() {
  this.batchRow_ = 0;
  this.batchNum_ = 0;
  this.results_ = {};
  this.resetCounters_();
  this.redraw_();

  // No input means no result. Just redraw the results.
  if (this.searchText_ == '') {
    return;
  }

  const rowCount = this.terminal_.getRowCount();
  const runNextBatch = () => {
    const batchEnd = Math.min(this.batchRow_ + this.batchSize, rowCount);
    while (this.batchRow_ < batchEnd) {
      this.findInRow_(this.batchRow_++);
    }
    this.syncCounter_();
    if (this.batchRow_ < rowCount) {
      this.pendingFind_ = setTimeout(runNextBatch);
    } else {
      this.stopSearch();
    }
    this.runBatchCallbackForTest_(++this.batchNum_);
  };
  runNextBatch();
};

/**
 * Find the results for a particular row and set them in result map.
 * TODO(crbug.com/209178): Add support for overflowed rows.
 *
 * @param {number} row
 * @param {boolean=} updateRequired True if row have to be updated.
 */
hterm.FindBar.prototype.findInRow_ = function(row, updateRequired) {
  if (this.searchText_ == '') {
    return;
  }
  const prevResult = this.results_[row];

  const rowText = this.terminal_.getRowText(row).toLowerCase();
  const rowResult = [];

  let i;
  let startIndex = 0;
  // Find and create highlight for matching texts.
  while ((i = rowText.indexOf(this.searchText_, startIndex)) != -1) {
    rowResult.push({index: i, wrapper: null});
    startIndex = i + this.searchText_.length;
  }
  if (rowResult.length && (!this.results_[row] || updateRequired)) {
    this.results_[row] = {findRow: null, rowResult};
    if (this.gotFirstResult_ == false) {
      this.startCounterAtRow_(row);
    }
  }
  if (!rowResult.length && updateRequired) {
    delete this.results_[row];
  }
  // Update Counters.
  let diff = rowResult.length;
  if (prevResult) {
    diff -= prevResult.rowResult.length;
  }

  this.resultCount_ += diff;
  if (row < this.selectedRow_) {
    this.selectedResult_ += diff;
  }
};

/**
 * @param {!Event} event The event triggered on input in find bar.
 */
hterm.FindBar.prototype.onInput_ = function(event) {
  this.searchText_ = event.target.value.toLowerCase();

  // If a batch is already pending, reset it.
  clearTimeout(this.pendingFind_);
  this.pendingFind_ = setTimeout(() => this.syncResults_());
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
  if (event.key == 'Enter') {
    this.onNext_();
  }
  // Stop Ctrl+F inside hterm find input opening browser find.
  if (event.ctrlKey && event.key == 'f') {
    event.preventDefault();
  }
  // TODO(crbug.com/209178): To be implemented.
  event.stopPropagation();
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

/**
 * Set the background color to highlight the selected find result.
 *
 * @param {string=} color The color to set.  If not defined, we reset to the
 *     saved user preference.
 */
hterm.FindBar.prototype.setFindResultSelectedColor = function(color) {
  if (color === undefined) {
    color = this.terminal_.getPrefs().getString('find-result-selected-color');
  }

  this.terminal_.setCssVar('find-result-selected-color', color);
};

/**
 * Register a callback to be run after the specified batch (1-based).
 * Use batchNum 0 to set a callback to be run when search stops.
 * Used for testing.
 *
 * @param {number} batchNum
 * @param {function()} callback
 */
hterm.FindBar.prototype.setBatchCallbackForTest = function(batchNum, callback) {
  this.batchCallbacksForTest_[batchNum] = callback;
};

/**
 * Redraws the results of findbar on find result screen.
 */
hterm.FindBar.prototype.redraw_ = function() {
  const topRowIndex = this.scrollPort_.getTopRowIndex();
  const bottomRowIndex = this.scrollPort_.getBottomRowIndex(topRowIndex);

  // Clear the find result screen.
  this.visibleRows_.forEach((row) => {
    row.remove();
  });
  this.visibleRows_ = [];

  for (let row = topRowIndex; row <= bottomRowIndex; row++) {
    const newRow = this.fetchRowNode_(row);
    this.resultScreen_.appendChild(newRow);
    this.visibleRows_.push(newRow);
  }

  this.setSelectedResultHighlight_();
};

/**
 * Fetch find row element. If find-row is not available in results, it creates
 * a new one and store it in results.
 *
 * @param {number} row
 * @return {!Element}
 */
hterm.FindBar.prototype.fetchRowNode_ = function(row) {
  // Process row if batch hasn't yet got to it.
  if (row > this.batchRow_) {
    this.findInRow_(row);
  }
  const result = this.results_[row];
  if (result && result.findRow) {
    return result.findRow;
  }

  // Create a new find-row.
  const findRow = this.terminal_.getDocument().createElement('find-row');
  if (!result) {
    return findRow;
  }
  result.rowResult.forEach((result) => {
    const wrapper = this.terminal_.getDocument().createElement('div');
    wrapper.classList.add('wrapper');
    wrapper.style.left = `calc(var(--hterm-charsize-width) * ${result.index})`;
    wrapper.style.width =
       `calc(var(--hterm-charsize-width) * ${this.searchText_.length})`;
    result.wrapper = wrapper;
    findRow.appendChild(wrapper);
  });
  return result.findRow = findRow;
};

/**
 * Synchronize redrawing of search results present on the screen.
 *
 * The sync will happen asynchronously, soon after the call stack winds down.
 * Multiple calls will be coalesced into a single sync.
 */
hterm.FindBar.prototype.scheduleRedraw_ = function() {
  if (this.pendingRedraw_) {
    return;
  }
  this.pendingRedraw_ = setTimeout(() => {
    this.redraw_();
    delete this.pendingRedraw_;
  });
};

/**
 * Runs the specified batch callback if it exists and removes it.
 *
 * @param {number} batchNum
 * @private
 */
hterm.FindBar.prototype.runBatchCallbackForTest_ = function(batchNum) {
  const callback = this.batchCallbacksForTest_[batchNum];
  if (callback) {
    callback();
    delete this.batchCallbacksForTest_[batchNum];
  }
};

/**
 * Synchronize the counter.
 * The sync will happen asynchronously, soon after the call stack winds down.
 * Multiple calls will be coalesced into a single sync.
 */
hterm.FindBar.prototype.scheduleSyncCounter_ = function() {
  if (this.pendingCounter_) {
    return;
  }
  this.pendingCounter_ = setTimeout(() => {
    this.syncCounter_();
    delete this.pendingCounter_;
  });
};

/**
 * Synchronize the counter for findbar and enable/disable the buttons.
 */
hterm.FindBar.prototype.syncCounter_ = function() {
  if (!this.resultCount_) {
    this.resetCounters_();
    return;
  }
  // Some events want to change position of selected result.
  if (this.changeSelectedResult_) {
    // Handle case when '?' is displayed and user makes a choice.
    if (this.results_[this.selectedRow_] === undefined) {
      const rowIndexes = Object.keys(this.results_);
      if (this.selectedResult_ == 1) {
        this.selectedRow_ = parseInt(rowIndexes[0], 10);
        this.selectedIndex_ = 0;
        this.changeSelectedResult_ -= 1;
      } else {
        let selectRow;
        rowIndexes.forEach((rowNum) => {
          const rowNumInt = parseInt(rowNum, 10);
          if (rowNumInt < this.selectedRow_) {
            selectRow = rowNumInt;
          }
        });
        this.selectedRow_ = selectRow;
        this.selectedIndex_ =
            this.results_[this.selectedRow_].rowResult.length - 1;
        this.selectedResult_ -= 1;
        this.changeSelectedResult_ += 1;
      }
    }
    // Make sure position of selected results stay within limits.
    let newSelectedResult = this.selectedResult_ + this.changeSelectedResult_;
    newSelectedResult = Math.min(Math.max(newSelectedResult, 1),
        this.resultCount_);

    this.changeSelectedResult_ = newSelectedResult - this.selectedResult_;
    this.selectedResult_ = newSelectedResult;

    const rowIndexes = Object.keys(this.results_);
    let rowNum = rowIndexes.indexOf(this.selectedRow_.toString());
    this.selectedIndex_ += this.changeSelectedResult_;
    this.changeSelectedResult_ = 0;

    // Move forward within the row if not possible go to next row.
    while (this.selectedIndex_
        >= this.results_[parseInt(rowIndexes[rowNum], 10)].rowResult.length) {
      this.selectedIndex_ -=
          this.results_[parseInt(rowIndexes[rowNum++], 10)].rowResult.length;
    }
    // Move backward within the row if not possible go to previous row.
    while (this.selectedIndex_ < 0) {
      this.selectedIndex_ +=
          this.results_[parseInt(rowIndexes[--rowNum], 10)].rowResult.length;
    }
    this.selectedRow_ = parseInt(rowIndexes[rowNum], 10);
    this.scrollToResult_();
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

  // Handles the case when no results are present on the selected row.
  // This occur due to changes in text in terminal.
  // It displays '?' asking user if they would like to select next/previous row.
  if (this.resultCount_ && this.results_[this.selectedRow_] === undefined) {
    this.counter_.textContent = `?/${this.resultCount_}`;
    return;
  }
  // Handles the case when index go out of range.
  // This occur due to changes in text in terminal.
  if (this.results_[this.selectedRow_].rowResult.length <=
        this.selectedIndex_) {
    const newIndex = Math.min(this.results_[this.selectedRow_]
        .rowResult.length - 1, this.selectedIndex_);
    this.selectedResult_ -= (this.selectedIndex_ - newIndex);
    this.selectedIndex_ = newIndex;
  }

  // Update the counter.
  this.counter_.textContent = `${this.selectedResult_}/${this.resultCount_}`;
  this.setSelectedResultHighlight_();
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
hterm.FindBar.prototype.resetCounters_ = function() {
  this.selectedRow_ = 0;
  this.selectedIndex_ = 0;
  this.selectedResult_ = 0;
  this.resultCount_ = 0;
  this.gotFirstResult_ = false;
  this.counter_.textContent = `0/0`;
  this.setSelectedResultHighlight_();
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
  this.scrollToResult_();
};

/**
 * Scroll the terminal up/down depending upon the row of selected result.
 */
hterm.FindBar.prototype.scrollToResult_ = function() {
  const topRowIndex = this.scrollPort_.getTopRowIndex();
  const bottomRowIndex = this.scrollPort_.getBottomRowIndex(topRowIndex);

  if (this.selectedRow_ < topRowIndex || this.selectedRow_ > bottomRowIndex) {
    this.scrollPort_.scrollRowToMiddle(this.selectedRow_);
   }
};

 /**
  * Sets CSS to highlight selected result.
  */
 hterm.FindBar.prototype.setSelectedResultHighlight_ = function() {
  // Remove selected result.
  if (this.wrapperSelected_) {
    this.wrapperSelected_.classList.remove('selected');
    this.wrapperSelected_ = null;
  }

  // Select new instance of result.
  if (this.resultCount_ && this.results_[this.selectedRow_]
      && this.results_[this.selectedRow_].rowResult.length
      > this.selectedIndex_) {
    this.wrapperSelected_ = this.results_[this.selectedRow_]
        .rowResult[this.selectedIndex_].wrapper;
    if (this.wrapperSelected_) {
      this.wrapperSelected_.classList.add('selected');
    }
  }
};

/**
 * Notify the changes on terminal.
 *
 * @param {number} row
 */
hterm.FindBar.prototype.notifyChange = function(row) {
  if (!this.isVisible) {
    return;
  }
  this.findInRow_(row, true);
  this.redraw_();
  this.syncCounter_();
};
