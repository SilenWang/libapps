// Copyright 2020 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-button.
 *
 * @suppress {moduleLoad}
 */

import {LitElement, css, html} from './lit.js';

export class TerminalButtonElement extends LitElement {
  /** @override */
  static get properties() {
    return {
      disabled: {
        type: Boolean,
      },
    };
  }

  /** @override */
  static get styles() {
    // The styling follows chrome's <cr-button>
    return css`
        :host {
          --button-focus-shadow-color: var(--cros-text-highlight-color);
        }

        button {
          background-color: var(--cros-bg-color);
          border: 1px solid var(--cros-button-stroke-color-secondary);
          border-radius: 4px;
          color: var(--cros-button-label-color-secondary);
          cursor: pointer;
          font-family: var(--cros-body-1-font-family);
          font-weight: 500;
          min-width: 5.14em;
          outline: none;
          padding: 7px 15px;
        }

        button:focus-visible {
          box-shadow: 0 0 0 2px var(--cros-color-prominent);
        }

        button:hover {
          background-color: var(--cros-button-background-color-secondary-hover);
        }

        :host(.action) > button {
          background-color: var(--cros-button-background-color-primary);
          color: var(--cros-button-label-color-primary);
        }

        :host(.action) > button:hover {
          background-color:
            rgba(var(--cros-button-background-color-primary-rgb), .9);
        }

        :host(.cancel) {
          margin-inline-end: 8px;
        }

        :host([disabled]) > button {
          border-color: var(--cros-button-stroke-color-secondary-disabled);
          color: var(--cros-button-label-color-secondary-disabled);
          cursor: auto;
          pointer-events: none;
        }

        :host(.action[disabled]) > button {
          background-color:
            var(--cros-button-background-color-primary-disabled);
          border-color: transparent;
        }
    `;
  }

  /** @override */
  static get shadowRootOptions() {
    return {
      ...super.shadowRootOptions,
      delegatesFocus: true,
    };
  }

  constructor() {
    super();
    this.disabled = false;
  }

  /** @override */
  render() {
    return html`<button><slot></slot></button>`;
  }

  /** @override */
  updated() {
    this.setAttribute('aria-disabled', `${this.disabled}`);
  }
}

customElements.define('terminal-button', TerminalButtonElement);
