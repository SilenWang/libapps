// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Find Bar handling.
 */

/**
 * Manage the Find Bar usually shown when Ctrl+Shift+F keys pressed together.
 *
 * @constructor
 */
hterm.FindBar = function() {
  /** @private {?Document}  */
  this.document_ = null;

  /** @private {?Element} Find bar element. */
  this.findBar_ = null;

  /** @private {?Element} Input element of find bar. */
  this.input_ = null;
};

/**
 * Add find bar to the specified document.
 *
 * @param {!Document} document The document where the terminal resides.
 */

hterm.FindBar.prototype.decorate = function(document) {
  const style = document.createElement('style');
  style.textContent = `
    :root {
      --google-grey-200-rgb: 232, 234, 237;  /* #e8eaed */
      --google-grey-200: rgb(var(--google-grey-200-rgb));
      --google-grey-400-rgb: 189, 193, 198;  /* #bdc1c6 */
      --google-grey-400: rgb(var(--google-grey-400-rgb));
      --google-grey-600-rgb: 128, 134, 139;  /* #80868b */
      --google-grey-600: rgb(var(--google-grey-600-rgb));
      --google-grey-800-rgb: 60, 64, 67;  /* #3c4043 */
      --google-grey-800: rgb(var(--google-grey-800-rgb));
    }

    #find-bar {
      align-items: center;
      border: 1px solid var(--google-grey-600);
      border-radius: 2px;
      box-shadow: 0 2px 2px 1px rgba(var(--google-grey-600-rgb), .1);
      background: white;
      display: flex;
      padding: 5px 15px;
      position : fixed;
      right : 16px;
      top : -47px;
      transition: top 0.3s linear;
      z-index : 1;
    }

    #find-bar.enabled {
      top : 0;
    }

    #find-bar > input {
      border: 0;
      margin: 8px 0;
      outline: none;
      width: 200px;
    }

    #find-bar-vertical-separator {
      align-self: stretch;
      border-left: 1px solid var(--google-grey-400);
      margin-left: 10px;
    }

    #find-bar > .button {
      align-items: center;
      border-radius: 50%;
      display: flex;
      height: 24px;
      justify-content: center;
      margin-left: 8px;
      cursor : var(--hterm-mouse-cursor-pointer);
      transition: background-color 0.3s linear;
      width: 24px;
    }

    #find-bar > .button.enabled:hover {
      background-color: var(--google-grey-200);
    }

    #find-bar > .button.enabled:active {
      background-color: var(--google-grey-400);
      transition: background-color 0s;
    }

    #find-bar > .button.enabled > svg {
      fill: var(--google-grey-800);
    }

    #find-bar > div > svg {
      width: 16px;
      height: 16px;
      fill: var(--google-grey-400);
    }`;

  document.head.appendChild(style);


  // Created find bar.
  this.findBar_ = document.createElement('div');
  this.findBar_.id = 'find-bar';
  this.findBar_.setAttribute('aria-hidden', 'true');

  const crossImage = lib.resource.getData('hterm/images/cross');
  const upArrowImage = lib.resource.getData('hterm/images/up_arrow');
  const downArrowImage = lib.resource.getData('hterm/images/down_arrow');

  this.findBar_.innerHTML = `
    <input type="text" aria-label="find">
    <div id="find-bar-vertical-separator" tabindex="-1"></div>
    <div class="button" role="button"
         aria-label="previous">${upArrowImage}</div>
    <div class="button" role="button" aria-label="next">${downArrowImage}</div>
    <div class="button enabled" role="button"
         aria-label=${hterm.msg('BUTTON_CLOSE', [], 'Close')}
         id="find-bar-close">${crossImage}</div>`;

  this.input_ = this.findBar_.querySelector('input');

  document.body.appendChild(this.findBar_);

  // Adding event listeners to the elements.
  const el = (f) => /** @type {!EventListener} */ (f);
  this.input_.addEventListener('input', el(this.onInput.bind(this)));
  this.input_.addEventListener('keydown', el(this.onKeyDown.bind(this)));
  this.input_.addEventListener('keypress', el(this.onKeyPressed.bind(this)));
  this.input_.addEventListener('textInput', el(this.onInputText.bind(this)));
  document.getElementById(`find-bar-close`)
          .addEventListener('click', el(this.close.bind(this)));

  this.document_ = document;
};

/**
 * Display find bar.
 */
hterm.FindBar.prototype.display = function() {
  this.findBar_.classList.add('enabled');
  this.findBar_.removeAttribute('aria-hidden');
  this.input_.focus();
};

/**
 * Close find bar.
 */
hterm.FindBar.prototype.close = function() {
  this.findBar_.classList.remove('enabled');
  this.findBar_.setAttribute('aria-hidden', 'true');
  this.document_.body.querySelector('x-screen').focus();
};
/**
 * @param {!Event} event The event triggering input in find bar.
 */
hterm.FindBar.prototype.onInput = function(event) {
   // TODO(crbug.com/209178): To be implemented.
  event.preventDefault();
};

/**
 * @param {!Event} event The event triggered on key press in find bar.
 */
hterm.FindBar.prototype.onKeyPressed = function(event) {
   // TODO(crbug.com/209178): To be implemented.
  event.stopPropagation();
};

/**
 * @param {!Event} event The event triggered on text input in find bar.
 */
hterm.FindBar.prototype.onInputText = function(event) {
  // TODO(crbug.com/209178): To be implemented.
  event.stopPropagation();
};

/**
 * @param {!Event} event The event triggered on keydown in find bar.
 */
hterm.FindBar.prototype.onKeyDown = function(event) {
  // When ESC key pressed close find bar
  if (event.keyCode == 27) {
    this.close();
  }
  // TODO(crbug.com/209178): To be implemented.
  event.stopPropagation();
};
