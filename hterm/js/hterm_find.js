// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Find Bar handling.
 */

/**
 * Manage the Find Bar usually shown when Ctrl+Shift+F keys pressed together
 *
 * @constructor
 */
hterm.FindBar = function() {

  /** @private {?Document} Stores find bar div */
  this.document_ = null;

  /** @private {?Element} Find bar element */
  this.findBar_ = null;

  /** @private {?Element} Input element of find bar */
  this.input_ = null;

};

/**
 * Add find bar to the specified document.
 *
 * @param {!Document} document The document where the terminal resides.
 */

hterm.FindBar.prototype.decorateFindBar = function(document){
  // Added CSS for Find Bar and added as style tag in document head
  const style = document.createElement('style');
  style.id = 'hterm:findbar-css';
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

  #hterm\\:find-bar {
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

  #hterm\\:find-bar.enabled {
    top : 0px;
  }

  #hterm\\:find-bar > input {
    border: 0;
    margin: 8px 0;
    outline: none;
    width: 200px;
  }

  #vertical-separator {
    align-self: stretch;
    border-left: 1px solid var(--google-grey-400);
    margin-left: 10px;
  }

  #hterm\\:find-bar > .button {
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

  #hterm\\:find-bar > .button.enabled:hover {
    background-color: var(--google-grey-200);
  }

  #hterm\\:find-bar > .button.enabled:active {
    background-color: var(--google-grey-400);
    transition: background-color 0s;
  }

  #hterm\\:find-bar > .button.enabled > svg {
    fill: var(--google-grey-800);
  }

  #hterm\\:find-bar > div > svg {
    width: 16px;
    height: 16px;
    fill: var(--google-grey-400);
  }`;

  document.head.appendChild(style);


  // Created find bar
  this.findBar_ = document.createElement('div');
  this.findBar_.id = 'hterm:find-bar';
  this.findBar_.className = 'disabled';

  this.findBar_.innerHTML = `
    <input type="text" aria-label="find">
    <div id="vertical-separator" tabindex="-1"></div>
    <div class="button" role="button" aria-label="previous">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <path d="M17.29 15.71L12 10.41l-5.29 5.3-1.42-1.42L12 7.59l6.71 6.7z"/>
      <path fill="none" d="M0 0h24v24H0V0z"/></svg>
    </div>
    <div class="button" role="button" aria-label="next">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <path d="M12 16.41l-6.71-6.7 1.42-1.42 5.29 5.3 5.29-5.3 1.42 1.42z"/>
      <path fill="none" d="M0 0h24v24H0V0z"/></svg>
    </div>
    <div class="button enabled" role="button" aria-label="close find bar">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 
                19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/>
      <path fill="none" d="M0 0h24v24H0V0z"/></svg>
    </div> `;

  this.input_ = this.findBar_.querySelector('input');

  // Adding event listeners to the elements.
  const el = (f) => /** @type {!EventListener} */ (f);
  this.input_.addEventListener('input', el(this.onInput.bind(this)));
  this.input_.addEventListener('keydown', el(this.onKeyDown.bind(this)));
  this.input_.addEventListener('keypress', el(this.onKeyPressed.bind(this)));
  this.input_.addEventListener('textInput', el(this.onInputText.bind(this)));
  this.findBar_.querySelector(`div[aria-label="close find bar"]`)
               .addEventListener('click', el(this.onCloseClick.bind(this)));

  document.body.appendChild(this.findBar_);
  this.document_ = document;
};

/**
 * Display find bar.
 */
hterm.FindBar.prototype.displayFindBar = function(){
  this.findBar_.className = 'enabled';
  this.input_.focus();
};

/**
 * Close find bar by renaming class as disabled
 * and shifting focus to x-screen.
 */
hterm.FindBar.prototype.closeFindBar = function(){
  this.findBar_.className = 'disabled';
  this.document_.body.querySelector('x-screen').focus();
};
/**
 * @param {!Event} event The event triggering input in find bar.
 */
hterm.FindBar.prototype.onInput = function(event){
  // Code to be fired when input starts
  event.preventDefault();
};

/**
 * @param {!Event} event The event triggered on key press in find bar.
 */
hterm.FindBar.prototype.onKeyPressed = function(event){
  // Prevents further propagation of the current event to terminal div.
  event.stopPropagation();
};

/**
 * @param {!Event} event The event triggered on text input in find bar.
 */
hterm.FindBar.prototype.onInputText = function(event){
  // Prevents further propagation of the current event to terminal div.
  event.stopPropagation();
};

/**
 * @param {!Event} event The event triggered on keydown in find bar.
 */
hterm.FindBar.prototype.onKeyDown = function(event){
  // When ESC key pressed close find bar
  if (event.keyCode == 27){
    this.closeFindBar();
  }
  // Prevents further propagation of the current event to terminal div.
  event.stopPropagation();
};

/**
 * @param {!Event} event The event triggering closing of findbar
 * by clicking cross.
 */
hterm.FindBar.prototype.onCloseClick = function(event) {
  this.closeFindBar();
  // Prevents further propagation of the current event to terminal div.
  event.stopPropagation();
};
