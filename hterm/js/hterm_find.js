// Copyright 2018 The Chromium OS Authors. All rights reserved.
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
  // The document that contains find bar.
  this.document_ = null;
  // The generated find bar (i.e. HTML elements).
  this.findbar_ = null;
  // The input element of find bar.
  this.input_ = null;
  // tells whether find bar is displayed or not.
  this.displayStatus_ = false;
};

/**
 * Creates Find bar element using document and return the find bar element.
 *
 * @param {!Document} document The document where the terminal resides.
 */

hterm.FindBar.prototype.setFindBar = function(document){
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

  // Created input element of find bar
  this.input_ = document.createElement('input');
  this.input_.type = 'text';
  this.input_.setAttribute('aria-label', 'find');

  const el = (f) => /** @type {!EventListener} */ (f);
  this.input_.addEventListener('input', el(this.onInput.bind(this)));
  this.input_.addEventListener('keydown', el(this.onKeyDown.bind(this)));
  this.input_.addEventListener('keypress', el(this.onKeyPressed.bind(this)));
  this.input_.addEventListener('textInput', el(this.onInputText.bind(this)));


  // Created other inner elements of find bar
  const verticalSeperator = document.createElement('div');
  verticalSeperator.id = 'vertical-separator';
  verticalSeperator.setAttribute('tabindex', '-1');


  const xmlns = 'http://www.w3.org/2000/svg';

  const svgUpArrowParentDiv = document.createElement('div');
  svgUpArrowParentDiv.className = 'button';
  svgUpArrowParentDiv.setAttribute('role', 'button');
  svgUpArrowParentDiv.setAttribute('aria-label', 'previous');

  const svgUpArrow = document.createElementNS(xmlns, 'svg');
  svgUpArrow.setAttribute('xmlns', xmlns);
  svgUpArrow.setAttribute('viewBox', '0 0 24 24');

  const svgUpArrowPathTag1 = document.createElementNS(xmlns, 'path');
  svgUpArrowPathTag1.setAttribute('d', `M17.29 15.71L12 10.41l-5.29 
                                        5.3-1.42-1.42L12 7.59l6.71 6.7z`);

  const svgUpArrowPathTag2 = document.createElementNS(xmlns, 'path');
  svgUpArrowPathTag2.setAttribute('d', 'M0 0h24v24H0V0z');
  svgUpArrowPathTag2.setAttribute('fill', 'none');

  svgUpArrow.appendChild(svgUpArrowPathTag1);
  svgUpArrow.appendChild(svgUpArrowPathTag2);
  svgUpArrowParentDiv.appendChild(svgUpArrow);

  const svgDownArrowParentDiv = document.createElement('div');
  svgDownArrowParentDiv.className = 'button';
  svgDownArrowParentDiv.setAttribute('role', 'button');
  svgDownArrowParentDiv.setAttribute('aria-label', 'next');

  const svgDownArrow = document.createElementNS(xmlns, 'svg');
  svgDownArrow.setAttribute('xmlns', xmlns);
  svgDownArrow.setAttribute('viewBox', '0 0 24 24');

  const svgDownArrowPathTag1 = document.createElementNS(xmlns, 'path');
  svgDownArrowPathTag1.setAttribute('d', `M12 16.41l-6.71-6.7 1.42-1.42 5.29 5.3
                                          5.29-5.3 1.42 1.42z`);

  const svgDownArrowPathTag2 = document.createElementNS(xmlns, 'path');
  svgDownArrowPathTag2.setAttribute('d', 'M0 0h24v24H0V0z');
  svgDownArrowPathTag2.setAttribute('fill', 'none');

  svgDownArrow.appendChild(svgDownArrowPathTag1);
  svgDownArrow.appendChild(svgDownArrowPathTag2);
  svgDownArrowParentDiv.appendChild(svgDownArrow);

  const svgCrossParentDiv = document.createElement('div');
  svgCrossParentDiv.className = 'button enabled';
  svgCrossParentDiv.setAttribute('role', 'button');
  svgCrossParentDiv.setAttribute('aria-label', 'close find bar');

  const svgCross = document.createElementNS(xmlns, 'svg');
  svgCross.setAttribute('xmlns', xmlns);
  svgCross.setAttribute('viewBox', '0 0 24 24');

  const svgCrossPathTag1 = document.createElementNS(xmlns, 'path');
  svgCrossPathTag1.setAttribute('d', `M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41
                                      10.59 12 5 17.59 6.41 19 12 13.41 17.59
                                      19 19 17.59 13.41 12 19 6.41z`);

  const svgCrossPathTag2 = document.createElementNS(xmlns, 'path');
  svgCrossPathTag2.setAttribute('d', 'M0 0h24v24H0V0z');
  svgCrossPathTag2.setAttribute('fill', 'none');

  svgCrossParentDiv.addEventListener('click', el(this.onCloseClick.bind(this)));

  svgCross.appendChild(svgCrossPathTag1);
  svgCross.appendChild(svgCrossPathTag2);
  svgCrossParentDiv.appendChild(svgCross);

  this.findBar_.appendChild(this.input_);
  this.findBar_.appendChild(verticalSeperator);
  this.findBar_.appendChild(svgUpArrowParentDiv);
  this.findBar_.appendChild(svgDownArrowParentDiv);
  this.findBar_.appendChild(svgCrossParentDiv);

  document.body.appendChild(this.findBar_);
  this.document_ = document;
};

/**
 * Display find bar by renaming class as enabled
 * and shifting focus to find bar.
 */
hterm.FindBar.prototype.displayFindBar = function(){
  this.findBar_.className = 'enabled';
  this.input_.focus();
  this.displayStatus_ = true;
};

/**
 * Close find bar by renaming class as disabled
 * and shifting focus to x-screen.
 */
hterm.FindBar.prototype.closeFindBar = function(){
  this.findBar_.className = 'disabled';
  this.document_.body.querySelector('x-screen').focus();
  this.displayStatus_ = false;
};
/**
 * @param {!Event} event The event triggering input in find bar.
 */
hterm.FindBar.prototype.onInput = function(event){
  // Code to be fired when input starts here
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
hterm.FindBar.prototype.onCloseClick = function(event){
  this.closeFindBar();
  // Prevents further propagation of the current event to terminal div.
  event.stopPropagation();
};
