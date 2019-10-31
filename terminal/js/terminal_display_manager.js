// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-display-manager.
 *
 * lit-element has not been used for this element, due to its programmatic
 * rendering.
 *
 * @suppress {moduleLoad}
 */

export class TerminalDisplayManagerElement extends HTMLElement {
  static get is() { return 'terminal-display-manager'; }

  constructor() {
    super();
    this.attachShadow({mode: 'open'});
  }

  /** @override */
  connectedCallback() {
    const display = document.createElement('div');
    display.classList.add('display');
    this.shadowRoot.appendChild(display);

    this.dispatchEvent(new CustomEvent('display-ready', {detail: {display}}));
  }
}
