// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports Polymer elements for exposing sub pages.
 */
import {polymer} from './nassh_deps.rollup.js';

export class TerminalSettingsCategoryElement extends polymer.PolymerElement {
  static get is() { return 'terminal-settings-category'; }

  static get template() {
    return polymer.html`
        <style>
          #title {
            cursor: pointer;
          }
        </style>
        <div id="title">
          <slot name="title"></slot>
        </div>
    `;
  }
};

export class TerminalSettingsCategorySelectorElement extends polymer.PolymerElement {
  static get is() { return 'terminal-settings-category-selector'; }

  static get template() {
    return polymer.html`
        <slot on-click="clicked_"></slot>
    `;
  }

  connectedCallback() {
    super.connectedCallback();
    this.activate_(this.firstElementChild);
  }

  clicked_(event) {
    this.querySelectorAll('[active]')
        .forEach(section => this.deactivate_(section));
    let section = event.target;
    while (section.parentElement !== this) {
      section = section.parentElement;
    }
    this.activate_(section);
  }

  activate_(element) {
    element.setAttribute('active', '');
    const id = element.getAttribute('for');
    document.getElementById(id).setAttribute('active-category', '');
  }

  deactivate_(element) {
    element.removeAttribute('active')
    const id = element.getAttribute('for');
    document.getElementById(id).removeAttribute('active-category');
  }
};
