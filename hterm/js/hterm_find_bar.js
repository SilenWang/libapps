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
   *  @private {!hterm.Terminal}
   *  @const
   */
  this.terminal_ = terminal;

  /**
   *  @private {!hterm.ScrollPort}
   *  @const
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
   * The Array that stores all the results of find bar.
   * The index of array will act like row number.
   *
   * @private {!Array<!Array<!hterm.FindBar.Result>>}
   */
  this.results_ = [];

  // Timeouts of findbar that need to be clear.
  this.timeout_ = {};

  /** @private {string} */
  this.inputText_ = '';

  /** @private {?Element} */
  this.resultArea_ = null;

  /** @private {boolean} */
  this.isDisplay = false;

  // Keep track of subscribers.
  this.subscribers_ = {};
};

/** @typedef {{index: number, wrapper: !Element}} */
hterm.FindBar.Result;

/**
 * @param {!Document} document
 * Add find bar to the terminal.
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

  this.resultArea_ = document.createElement('div');
  this.resultArea_.id = 'hterm:find-result-area';
  document.body.appendChild(this.resultArea_);

  this.terminal_.setCssVar('find-result-color', 'rgb(102, 204, 255, 0.5)');
};

/**
 * Display find bar.
 */
hterm.FindBar.prototype.display = function() {
  if (!this.underTest) {
    // TODO(crbug.com/209178): To be implemented.
    return;
  }
  const el = (e) => /** @type {!EventListener} */ (e.bind(this));
  this.subscribers_.scroll = el(this.onScroll_);
  this.scrollPort_.subscribe('scroll', this.subscribers_.scroll);
  this.findBar_.classList.add('enabled');
  this.findBar_.removeAttribute('aria-hidden');
  this.input_.focus();
  this.isDisplay = true;
};

/**
 * Close find bar.
 */
hterm.FindBar.prototype.close = function() {
  this.removeResults_();
  this.findBar_.classList.remove('enabled');
  this.findBar_.setAttribute('aria-hidden', 'true');
  this.terminal_.focus();
  this.scrollPort_.unsubscribe('scroll', this.subscribers_.scroll);
  this.isDisplay = false;
};

/**
 * Find all the matching strings in terminal and push
 * them into the array row-wise.
 */
hterm.FindBar.prototype.syncResults_ = function() {
  this.removeResults_();

  let searchText = this.inputText_;
  if (searchText == '') {
    return;
  }
  const rowNumber = this.terminal_.getRowCount();
  // Case-insensitive search.
  searchText = searchText.toLowerCase();

  for (let row = 0; row < rowNumber; row++) {
    const rowText = this.terminal_.getRowText(row).toLowerCase();
    let index;
    let startIndex = 0;
    const rowResult = [];
    while ((index = rowText.indexOf(searchText, startIndex)) != -1) {
      const wrapper = this.terminal_.getDocument().createElement('div');
      wrapper.style.cssText = `
        box-sizing: border-box;
        background-color: var(--hterm-find-result-color);
        height: var(--hterm-charsize-height);
        left: calc(var(--hterm-screen-padding-size) + 
              var(--hterm-charsize-width) * ${index});
        opacity: 1;
        position: absolute;
        width: calc(var(--hterm-charsize-width) * ${searchText.length});`;

      rowResult.push({index, wrapper});
      startIndex = index + searchText.length;
    }
    // Push results row-wise.
    this.results_.push(rowResult);
  }
  this.scheduleSyncRedrawResults_();
};

/**
 * Clear all the search results.
 */
hterm.FindBar.prototype.removeResults_ = function() {
  this.resultArea_.textContent = '';
  this.results_ = [];
};

/**
 * @param {!Event} event The event triggered on input in find bar.
 */
hterm.FindBar.prototype.onInput_ = function(event) {
  this.inputText_ = event.target.value;
  this.scheduleSyncResults_();
  event.preventDefault();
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
 * Synchronize the search results in terminal.
 *
 * The sync will happen asynchronously, soon after the call stack winds down.
 * Multiple calls will be coalesced into a single sync.
 */
hterm.FindBar.prototype.scheduleSyncResults_ = function() {
  if (this.timeout_.results) {
    return;
  }
  this.timeout_.results = setTimeout(() => {
    this.syncResults_();
    delete this.timeout_.results;
  });
};

/**
 * Event triggered during text input in terminal.
 */
hterm.FindBar.prototype.onTerminalTextInput = function() {
  if (!this.isDisplay) {
    return;
  }
  this.scheduleSyncResults_();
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
  if (this.timeout_.redrawResults) {
    return;
  }
  this.timeout_.redrawResults = setTimeout(() => {
    this.syncRedrawResults_();
    delete this.timeout_.redrawResults;
  });
};

/**
 * Redraw and highlight all the search results present on the screen.
 */
hterm.FindBar.prototype.syncRedrawResults_ = function() {
  // No input text means empty result array.
  if (this.inputText_ == '') {
    return;
  }
  this.resultArea_.textContent = '';
  const topRowIndex = this.scrollPort_.getTopRowIndex();
  const bottomRowIndex = this.scrollPort_.getBottomRowIndex(topRowIndex);
  for (let row = topRowIndex; row <= bottomRowIndex; row++) {
    this.results_[row].forEach((result) => {
      result.wrapper.style.top =
          `calc(var(--hterm-screen-padding-size) + ` +
           `var(--hterm-charsize-height) * ${row - topRowIndex})`;
      this.resultArea_.appendChild(result.wrapper);
    });
  }
};
