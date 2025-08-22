// Copyright 2022 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-port-forward-dialog.
 *
 * @suppress {moduleLoad}
 */

import {LitElement, css, html} from './lit.js';
import {hterm} from '../../hterm/index.js';
import './terminal_button.js';
import './terminal_dialog.js';

export class TerminalPortForwardDialog extends LitElement {
  /** @override */
  static get properties() {
    return {
      sshConnection: {type: Object},
      remotePort: {type: String},
      localPort: {type: String},
    };
  }

  /** @override */
  static get styles() {
    return css`
      :host {
        display: block;
      }
      .dialog-content {
        padding: 20px;
      }
      .input-group {
        margin-bottom: 15px;
      }
      label {
        display: block;
        margin-bottom: 5px;
        font-weight: 500;
      }
      input {
        width: 100%;
        padding: 8px;
        border: 1px solid rgba(var(--foreground-color-rgb), 0.3);
        border-radius: 4px;
        box-sizing: border-box;
      }
      .buttons {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
      }
    `;
  }

  constructor() {
    super();
    this.sshConnection = null;
    this.remotePort = '';
    this.localPort = '';
  }

  /** @override */
  render() {
    return html`
      <terminal-dialog>
        <div slot="title">Port Forwarding</div>
        <div slot="body" class="dialog-content">
          <div class="input-group">
            <label>Remote Port</label>
            <input type="number" .value=${this.remotePort} 
                   @input=${(e) => this.remotePort = e.target.value}
                   placeholder="8080">
          </div>
          <div class="input-group">
            <label>Local Port</label>
            <input type="number" .value=${this.localPort} 
                   @input=${(e) => this.localPort = e.target.value}
                   placeholder="8080">
          </div>
          <div class="buttons">
            <terminal-button @click=${this.onCancel}>
              Cancel
            </terminal-button>
            <terminal-button @click=${this.onForward} primary>
              Forward
            </terminal-button>
          </div>
        </div>
      </terminal-dialog>
    `;
  }

  show(sshConnection) {
    this.sshConnection = sshConnection;
    this.remotePort = '';
    this.localPort = '';
    this.shadowRoot.querySelector('terminal-dialog').show();
  }

  onCancel() {
    this.shadowRoot.querySelector('terminal-dialog').close();
  }

  async onForward() {
    if (this.sshConnection && this.remotePort && this.localPort) {
      try {
        // Check if the API is available
        if (chrome.terminalPrivate && chrome.terminalPrivate.portForward) {
          const result = await new Promise((resolve) => {
            chrome.terminalPrivate.portForward(
                this.sshConnection.id,
                parseInt(this.remotePort),
                parseInt(this.localPort),
                resolve
            );
          });
          
          if (result && result.success) {
            console.log('Port forwarding established');
          } else {
            console.error('Port forwarding failed:', result ? result.error : 'Unknown error');
          }
        } else {
          // Fallback for development or if the API isn't available
          console.log(`Would forward remote port ${this.remotePort} to local port ${this.localPort}`);
        }
      } catch (error) {
        console.error('Error setting up port forwarding:', error);
      }
      
      // Close the dialog
      this.shadowRoot.querySelector('terminal-dialog').close();
    }
  }
}

customElements.define('terminal-port-forward-dialog', TerminalPortForwardDialog);
