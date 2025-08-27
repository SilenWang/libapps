// Copyright 2022 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-port-forward-dialog.
 *
 * @suppress {moduleLoad}
 */

import {LitElement, createRef, css, html, ref} from './lit.js';
import {hterm} from '../../hterm/index.js';
import './terminal_button.js';
import './terminal_dialog.js';
import './terminal_textfield.js';
import './terminal_label.js';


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

    this.dialogRef_ = createRef();
    this.okRef_ = createRef();
  }

  /** @override */
  render() {
    return html`
      <terminal-dialog ${ref(this.dialogRef_)}>
        <div slot="title">Port Forwarding</div>
        <terminal-textfield
          label="Remote Port"
          placeholder="Input Remote Port"
          title="Input Remote Port"
          value="${this.remotePort}"
          @change="${(e) => this.remotePort = e.target.value}"
          @input="${(e) => this.remotePort = e.target.value}">
        </terminal-textfield>
        <terminal-textfield
          label="Local Port"
          placeholder="Input Local Port"
          title="Input Local Port"
          value="${this.localPort}"
          @change="${(e) => this.localPort = e.target.value}"
          @input="${(e) => this.localPort = e.target.value}">
        </terminal-textfield>
        <div slot="buttons">
          <terminal-button class="cancel"
            @click="${(e) => this.dialogRef_.value.cancel()}">
            Cancel
          </terminal-button>
          <terminal-button class="action" ${ref(this.okRef_)} 
              @click="${this.onForward}">
            Forward
          </terminal-button>
        </div>
      </terminal-dialog>
    `;
  }

  show(sshConnection) {

    // 按钮的文本，还没有启用
    const msg = hterm.messageManager.get.bind(hterm.messageManager);
    this.acceptText = msg('OK_BUTTON_LABEL');
    this.cancelText = msg('CANCEL_BUTTON_LABEL');

    // 实现功能需要的变量
    this.sshConnection = sshConnection;
    this.remotePort = '';
    this.localPort = '';
    this.shadowRoot.querySelector('terminal-dialog').show();
  }

  async onForward() {
    console.log('onForward');
    console.log(this.sshConnection);
    console.log('Remote port:', this.remotePort);
    console.log('Local port:', this.localPort);
    
    // Use remote port for local port if local port is not provided
    const localPort = this.localPort || this.remotePort;
    
    if (this.sshConnection && this.remotePort) {
      try {
        // Check if the API is available
        if (chrome.terminalPrivate && chrome.terminalPrivate.portForward) {
          const result = await new Promise((resolve) => {
            chrome.terminalPrivate.portForward(
                this.sshConnection.id,
                parseInt(this.remotePort),
                parseInt(localPort),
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
          console.log(`Would forward remote port ${this.remotePort} to local port ${localPort}`);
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
