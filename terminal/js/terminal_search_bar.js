// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-settings-app.
 *
 * @suppress {moduleLoad}
 */
import {css, html, LitElement} from './lit_element.js';


export class TerminalSearchBar extends LitElement {
  static get styles() {
    return css`
        #root {
          background: white;
        }
    `;
  }
  render() {
    return html`
        <div id="root">
          <span>Enter to serach</span>
          <input type="text" @keyup=${this.onKeyUp}>
        </div>
    `
  }

  onKeyUp(event) {
    if (event.keyCode === 13) {
      event.preventDefault();
      //console.log("haha: ", this.shadowRoot.querySelector('input').value);
      const searchTerm = this.shadowRoot.querySelector('input').value;
      // This is hacky.
      window.term_.addons.searchAddon.findPrevious(searchTerm);
    }
  }
};

customElements.define('terminal-search-bar', TerminalSearchBar);
