// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-settings-dropdown.
 *
 * @suppress {moduleLoad}
 */
import {css, html} from './lit_element.js';
import {TerminalSettingsElement} from './terminal_settings_element.js';

const PASSED_THROUGH_DROPDOWN = Symbol("PASSED_THROUGH_DROPDOWN");

export class TerminalSettingsDropdownElement extends TerminalSettingsElement {
  static get is() { return 'terminal-settings-dropdown'; }

  /** @override */
  static get properties() {
    return {
      preference: {
        type: String,
      },
      expanded: {
        type: Boolean,
      },
      options_: {
        type: Array,
      },
      uiValue_: {
        type: String,
      },
    };
  }

  static get styles() {
    return css`
        #container {
          background-color: rgb(241, 243, 244);
          border-radius: 6px;
          cursor: pointer;
          padding: 1px 23px 1px 9px;
          position: relative;
          user-select: none;
          min-width: 134px;
        }

        #container:after {
          content: "⯆";
          position: absolute;
          right: 9px;
          top: 50%;
          transform: translateY(-50%);
        }

        #container[aria-expanded]:after {
          content: "⯅";
        }

        #options {
          background-color: white;
          border-radius: 6px;
          border: 1px solid lightgrey;
          box-sizing: border-box;
          display: none;
          left: 0;
          list-style: none;
          margin: 0;
          min-width: 100%;
          padding: 0;
          position: absolute;
          top: 100%;
          z-index: 1;
        }

        #container[aria-expanded] > #options {
          display: initial;
        }

        .option {
          cursor: pointer;
          padding: 1px 9px;
        }

        .option[aria-selected="true"] {
          background-color: rgb(213, 229, 255);
        }

        .option:hover {
          background-color: lightgrey;
        }
    `;
  }

  constructor() {
    super();
    this.boundOnDocumentClick_ = this.onDocumentClick_.bind(this);
    /** @type {string} */
    this.description;
    this.expanded = false;
    /** @private {!Array<string>} */
    this.options_;

    if (!this.hasAttribute('tabindex')) {
      this.setAttribute('tabindex', 0);
    }

    this.addEventListener('blur', (event) => this.onBlur_(event));
    this.addEventListener('click', (event) => this.onClick_(event));
    this.addEventListener('keydown', (event) => this.onKeyDown_(event));
  }

  /** @override */
  render() {
    const renderOption = (option, index) => html`
        <li class="option" roll="option" tab-index="-1" value=${option}
            option-index=${index} aria-selected=${this.uiValue_ === option}
            @click=${this.onUiChanged_}>
          ${option}
        </ul>
    `;

    return html`
        <div id="container" @role="button" ?aria-expanded="${this.expanded}" >
          ${this.uiValue_}
          <ul id="options">
            ${this.options_.map(renderOption)}
          </ul>
        </div>
    `;
  }

  /** @override */
  connectedCallback() {
    super.connectedCallback();

    this.options_ =
        window.PreferenceManager.defaultPreferences[this.preference].type;

    document.addEventListener('click', this.boundOnDocumentClick_);
  }

  /** @override */
  disconnectedCallback() {
    super.disconnectedCallback();

    document.addEventListener('click', this.boundOnDocumentClick_);
  }

  selectNth_(index) {
    const element = this.shadowRoot
        .querySelector(`.option[option-index="${index}"]`);
    if (element) {
      super.uiChanged_(element.getAttribute('value'));
      return true;
    } else {
      return false;
    }
  }

  selectFirst_() {
    return this.selectNth_(0);
  }

  selectLast_() {
    return this.selectNth_(this.shadowRoot
        .querySelectorAll(`.option`).length - 1);
  }

  selectPrevious_() {
    return this.selectNth_(+this.shadowRoot
        .querySelector(`.option[value="${this.uiValue_}"]`)
        .getAttribute('option-index') - 1);
  }

  selectNext_() {
    return this.selectNth_(+this.shadowRoot
        .querySelector(`.option[value="${this.uiValue_}"]`)
        .getAttribute('option-index') + 1);
  }

  /** @param {!Event} event */
  onDocumentClick_(event) {
    if (!event[PASSED_THROUGH_DROPDOWN]) {
      this.expanded = false;
    }
  }

  /** @param {!Event} event */
  onBlur_(event) {
    this.expanded = false;
  }

  /** @param {!Event} event */
  onClick_(event) {
    this.expanded ^= true;
    event[PASSED_THROUGH_DROPDOWN] = true;
  }

  /** @param {!Event} event */
  onKeyDown_(event) {
    let preventDefault = false;
    switch (event.which) {
      case 13: // Enter.
        this.expanded ^= true;
        break;
      case 27: // Backspace.
        this.expanded = false;
        break;
      case 32: // Space.
        this.expanded = true;
        break;
      case 33: // Page Up.
      case 36: // Home.
        preventDefault = this.selectFirst_();
        break;
      case 34: // Page Down.
      case 35: // End.
        preventDefault = this.selectLast_();
        break;
      case 37: // Left Arrow.
      case 38: // Up Arrow.
        preventDefault = this.selectPrevious_();
        break;
      case 39: // Right Arrow.
      case 40: // Down Arrow.
        preventDefault = this.selectNext_();
        break;
    }
    if (preventDefault) {
      event.preventDefault();
    }
  }

  /** @param {!Event} event */
  onUiChanged_(event) {
    super.uiChanged_(event.target.getAttribute('value'));
  }
}
