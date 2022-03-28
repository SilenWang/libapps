//TODO: also license
/**
 * @fileoverview Description of this file.
 */

import {css, html, LitElement} from './lit.js';

// TODO: doc about the "focused".
export class TerminalLabelElement extends LitElement {
  /** @override */
  static get styles() {
    return css`
:host > div {
  color: #5F6368;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: .4px;
  line-height: 16px;
  margin-bottom: 8px;
}

:host([focused]) > div {
  color: var(--google-blue-600);
}
    `;
  }

  /** @override */
  render() {
    return html`
      <div><slot></slot></div>
    `;
  }
}

customElements.define('terminal-label', TerminalLabelElement);
