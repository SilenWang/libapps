// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports elements for exposing sub pages.
 *
 * @suppress {moduleLoad}
 */
import {css, LitElement, html} from './lit_element.js';

export class TerminalSettingsCategorySelectorElement extends LitElement {
  static get is() { return 'terminal-settings-category-selector'; }

  /** @override */
  static get styles() {
    return css`
      ::slotted(div) {
        border: 1px solid rgba(0, 0, 0, 0);
        border-radius: 0 16px 16px 0;
        cursor: pointer;
        font-size: 13px;
        font-weight: 500;
        line-height: 32px;
        margin: 8px 0;
        outline: none;
        padding: 0 24px 0 32px;
        user-select: none;
      }

      ::slotted(div:hover) {
        background-color: rgb(240, 240, 240);
      }

      ::slotted(div[active]) {
        background-color: var(--active-bg);
        color: rgb(26, 115, 232);
      }

      :host(.show-focus-outline) ::slotted(div:focus) {
        border-color: rgb(26, 115, 232);
      }
    `;
  }

  constructor() {
    super();

    /** @type {?Element} */
    this.activeElement_ = null;

    /*
     * When we receive a focus event (e.g. cause by pressing `tab`), we normally
     * want to make sure the focus outline is shown. But if the focused element
     * also becomes the active at the same time, we don't want the outline, in
     * which case we can set this variable to false to turn it off temporarily
     * (see `onFocusIn()`).
     */
    this.hideOutlineOnNextFocus_ = false;
  }

  /** @override */
  render() {
    return html`<slot></slot>`;
  }

  /** @override */
  firstUpdated(changedProperties) {
    super.firstUpdated(changedProperties);

    for (const option of this.children) {
      option.addEventListener('mousedown', () => {
        // We are going to recieve a focus event afterwards.
        this.hideOutlineOnNextFocus_ = true;
        this.activate_(option);
      });
      option.addEventListener('keydown', (e) => {
        if (e.code == 'Enter' || e.code == 'Space') {
          // No focus event following, so set the outline directly here.
          this.setShowFocusOutline_(false);
          this.activate_(option);
        }
      });
      option.setAttribute('tabindex', 0);  // Make option focusable.
      option.setAttribute('role', 'link');
    }
    if (this.firstElementChild) {
      this.activate_(this.firstElementChild);
    }

    this.addEventListener('focusin', this.onFocusIn_);
  }

  /**
   * @param {!Event} event
   * @private
   */
  onFocusIn_(event) {
    this.setShowFocusOutline_(!this.hideOutlineOnNextFocus_);
    this.hideOutlineOnNextFocus_ = false;
  }

  /**
   * @param {boolean} show
   * @private
   */
  setShowFocusOutline_(show) {
    if (show) {
      this.classList.add('show-focus-outline');
    } else {
      this.classList.remove('show-focus-outline');
    }
  }

  /** @param {!Element} element */
  activate_(element) {
    if (this.activeElement_) {
      this.activeElement_.removeAttribute('active');
    }
    this.activeElement_ = element;
    element.setAttribute('active', '');
    this.dispatchEvent(new CustomEvent('category-change', {
      detail: {
        category: element.getAttribute('data-name'),
      },
    }));
  }
}

customElements.define(TerminalSettingsCategorySelectorElement.is,
    TerminalSettingsCategorySelectorElement);
