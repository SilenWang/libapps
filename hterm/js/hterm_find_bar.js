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

  /** @private {!hterm.ScrollPort}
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
  this.underTest = true;

  /**
   * The Array that stores all the findings.
   * The index of array acts row index.
   *
   * @private {!Array<!hterm.FindBar.finding>}
   */
  this.findings_ = [];

  // Timeouts of findbar that need to be clear.
  this.timeoutFindBar = null;
};

/** @typedef {{row: number, index: number, wrapper: !Element}} */
hterm.FindBar.finding;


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
  this.input_.addEventListener('focus', el(this.onFocus_));
  this.closeButton_.addEventListener('click', el(this.close));

  document.body.appendChild(this.findBar_);

  this.terminal_.setCssVar('findings-color', 'rgb(102, 204, 255, 0.5)');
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
};

/**
 * Close find bar.
 */
hterm.FindBar.prototype.close = function() {
  this.removeFinds();
  this.findBar_.classList.remove('enabled');
  this.findBar_.setAttribute('aria-hidden', 'true');
  this.terminal_.focus();
};

/**
 * Finds the matching strings in terminal and
 * append wrapper span in respective x-rows.
 *
 * @param {string} searchText
 */
hterm.FindBar.prototype.findText = function(searchText) {
  if (searchText == '') {
    return;
  }
  const rowNumber = this.terminal_.getRowCount();
  // Case-insensitive search.
  searchText = searchText.toLowerCase();
  let gotTop = false;

  for (let row = 0; row < rowNumber; row++) {
    const rowText = this.terminal_.getRowText(row).toLowerCase();
    let index;
    let startIndex = 0;
    while ((index = rowText.indexOf(searchText, startIndex)) != -1) {
      if (!gotTop) {
        // Scroll up to first match keeping it at 5th position.
        this.scrollPort_.scrollRowToTop(Math.max(0, row - 5));
        gotTop = true;
      }

      const wrapper = this.terminal_.getDocument().createElement('div');
      wrapper.style.cssText = `
        box-sizing: border-box;
        background-color: var(--hterm-findings-color);
        height: var(--hterm-charsize-height);
        left: calc(var(--hterm-charsize-width) * ${index});
        opacity: 1;
        position: absolute;
        width: calc(var(--hterm-charsize-width) * ${searchText.length})`;

      // Append to x-row.
      this.terminal_.getRowNode(row).prepend(wrapper);
      this.findings_.push({row, index, wrapper});
      startIndex = index + searchText.length;
    }
  }
};

/**
 * @return {void}
 */
hterm.FindBar.prototype.removeFinds = function() {
  this.findings_.forEach((finding) => {
    finding.wrapper.remove();
  });
  this.findings_ = [];
};

/**
 * @param {!Event} event The event triggered on input in find bar.
 */
hterm.FindBar.prototype.onInput_ = function(event) {
  this.syncFindings_(event.target.value);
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
 * @param {!Event} event The event triggered on focus change in find bar.
 */
hterm.FindBar.prototype.onFocus_ = function(event) {
  this.syncFindings_(event.target.value);
  event.stopPropagation();
};


/**
 * Synchronizes the findings in terminal.
 *
 * @param {string} searchText
 */
hterm.FindBar.prototype.syncFindings_ = function(searchText) {
  if (this.timeoutFindBar) {
    return;
  }
  this.timeoutFindBar = setTimeout(() => {
    this.removeFinds();
    this.findText(searchText);
    delete this.timeoutFindBar;
  });
};
